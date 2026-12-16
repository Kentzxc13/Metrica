import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { supabaseAdmin as supabase } from '@/lib/supabase/admin';
import {
    parseStripeEvent,
    normalizeStripeToPayment,
} from '@/lib/stripe-webhook-helpers';
import { syncMetricRollupForDate } from '@/lib/metrics-rollup';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function createVerificationHash(data: {
    payment_id: string;
    company_id: string;
    amount: number;
    currency: string;
    payment_timestamp: string;
}) {
    const payload = [
        data.payment_id,
        data.company_id,
        data.amount,
        data.currency,
        data.payment_timestamp,
    ].join('|');

    return createHash('sha256').update(payload).digest('hex');
}

export async function POST(request: NextRequest) {
    try {
        const rawBody = await request.text();
        const signature = request.headers.get('stripe-signature');
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

        if (!webhookSecret || !signature) {
            return NextResponse.json(
                { success: false, error: 'Missing webhook signature or configuration' },
                { status: 401 }
            );
        }

        // 1. Always enforce strict cryptographic Stripe HMAC signature verification
        const parseResult = parseStripeEvent(rawBody, signature, webhookSecret, true);

        if (!parseResult.event || !parseResult.verified) {
            console.error('[Stripe Webhook] Signature verification failed:', parseResult.error);
            return NextResponse.json(
                { success: false, error: 'Invalid webhook signature' },
                { status: 401 }
            );
        }

        const event = parseResult.event;

        // 2. Filter supported events (payments, invoices, charges, and subscription lifecycles)
        const supportedTypes = [
            'payment_intent.succeeded',
            'payment_intent.payment_failed',
            'payment_intent.created',
            'payment.succeeded',
            'charge.succeeded',
            'charge.failed',
            'charge.refunded',
            'invoice.paid',
            'invoice.payment_failed',
            'checkout.session.completed',
            'customer.subscription.created',
            'customer.subscription.updated',
            'customer.subscription.deleted',
            'subscription.created',
            'subscription.updated',
            'subscription.cancelled',
            'subscription.canceled',
        ];

        if (!supportedTypes.includes(event.type)) {
            return NextResponse.json({
                success: true,
                ignored: true,
                event_type: event.type,
                message: 'Event type ignored cleanly',
            });
        }

        // 3. Normalize Event to Metrica Payment Schema
        const normalized = normalizeStripeToPayment(event);
        if (!normalized) {
            return NextResponse.json(
                { success: false, error: 'Could not normalize Stripe event object' },
                { status: 400 }
            );
        }

        if (!supabase) {
            return NextResponse.json(
                { success: false, error: 'Webhook storage is not configured' },
                { status: 503 }
            );
        }

        // 4. Strictly require an explicit matching company UUID (never fall back to companies[0])
        const { searchParams } = new URL(request.url);
        const requestedCompanyId =
            searchParams.get('company_id') ||
            event?.data?.object?.metadata?.company_id ||
            null;

        if (!requestedCompanyId || !isUuid(requestedCompanyId)) {
            return NextResponse.json(
                { success: false, error: 'Valid target company_id is required' },
                { status: 400 }
            );
        }

        const { data: targetCompany } = await supabase
            .from('companies')
            .select('id')
            .eq('id', requestedCompanyId)
            .maybeSingle();

        if (!targetCompany) {
            return NextResponse.json(
                { success: false, error: 'Target company not found' },
                { status: 404 }
            );
        }

        const targetCompanyId = targetCompany.id;

        // 5. Generate SHA-256 verification hash
        const verificationHash = createVerificationHash({
            payment_id: normalized.payment_id,
            company_id: targetCompanyId,
            amount: normalized.amount,
            currency: normalized.currency,
            payment_timestamp: normalized.payment_timestamp,
        });

        // 6. Insert idempotently (payments_status_check permits PROCESSED | FAILED;
        //    exact lifecycle/refund type is preserved in raw_payload.event_type)
        const persistedStatus = normalized.status === 'FAILED' ? 'FAILED' : 'PROCESSED';
        const insertPayload: Record<string, unknown> = {
            payment_id: normalized.payment_id,
            company_id: targetCompanyId,
            amount: normalized.amount,
            currency: normalized.currency,
            payment_timestamp: normalized.payment_timestamp,
            status: persistedStatus,
            customer: normalized.customer,
            product: normalized.product,
            raw_payload: normalized.raw_payload,
            verification_hash: verificationHash,
        };

        const { error: insertErr } = await supabase
            .from('payments')
            .insert(insertPayload);

        if (insertErr) {
            if (insertErr.code === '23505') {
                return NextResponse.json({
                    success: true,
                    idempotent: true,
                    message: 'Stripe webhook event already processed',
                    verified: true,
                });
            }
            console.error('[Stripe Webhook] Supabase insert error:', insertErr.code);
            return NextResponse.json(
                { success: false, error: 'Failed to persist webhook event' },
                { status: 500 }
            );
        }

        // 7. Recalculate real-time metric_rollups for the event's actual date (works for all tenants)
        await syncMetricRollupForDate(supabase, targetCompanyId, normalized.payment_timestamp);

        return NextResponse.json({
            success: true,
            message: 'Stripe webhook processed successfully',
            event_type: event.type,
            payment_id: normalized.payment_id,
            verified: true,
        });
    } catch (err: unknown) {
        console.error('[Stripe Webhook] Server error:', err);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
