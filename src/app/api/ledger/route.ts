import { NextResponse } from 'next/server';
import { requireWorkspaceContext } from '@/lib/auth/context';
import {
    extractEventTypeFromPayload,
    isCancellationEventType,
    isSubscriptionCreatedEventType,
    isSubscriptionUpdatedEventType,
} from '@/lib/metrics-rollup';

function formatStatus(status: string | null, eventType?: string) {
    if (eventType && isCancellationEventType(eventType)) {
        return 'Delivered 200 OK';
    }
    if (eventType && eventType.toLowerCase().includes('refund')) {
        return 'Refunded';
    }
    switch (status?.toUpperCase()) {
        case 'PROCESSED':
            return 'Delivered 200 OK';

        case 'FAILED':
            return 'Failed 402';

        case 'REFUNDED':
            return 'Refunded';

        case 'DUPLICATED':
            return 'Duplicated';

        case 'PENDING':
            return 'Pending Retry';

        default:
            return 'Pending Retry';
    }
}

function getCategory(status: string | null, eventType?: string) {
    if (eventType) {
        if (isCancellationEventType(eventType)) return 'Churn & Cancellation';
        if (isSubscriptionCreatedEventType(eventType)) return 'New Subscription';
        if (isSubscriptionUpdatedEventType(eventType)) return 'Subscription Update';
        if (eventType.toLowerCase().includes('fail')) return 'Failed Billing';
        if (eventType.toLowerCase().includes('refund')) return 'Refund & Dispute';
        if (eventType.toLowerCase().includes('payment') || eventType.toLowerCase().includes('charge') || eventType.toLowerCase().includes('invoice')) {
            return 'Payment Received';
        }
    }
    switch (status?.toUpperCase()) {
        case 'FAILED':
            return 'Failed Billing';

        case 'REFUNDED':
            return 'Churn & Cancellation';

        case 'PROCESSED':
            return 'Payment Received';

        default:
            return 'Audit & Security';
    }
}

function formatRelativeTime(timestamp: string) {
    const eventTime = new Date(timestamp).getTime();
    const now = Date.now();

    const diffSeconds = Math.max(0, Math.floor((now - eventTime) / 1000));

    if (diffSeconds < 60) {
        return `${diffSeconds}s ago`;
    }

    const diffMinutes = Math.floor(diffSeconds / 60);

    if (diffMinutes < 60) {
        return `${diffMinutes}m ago`;
    }

    const diffHours = Math.floor(diffMinutes / 60);

    if (diffHours < 24) {
        return `${diffHours}h ago`;
    }

    const diffDays = Math.floor(diffHours / 24);

    return `${diffDays}d ago`;
}

function formatAmount(amount: number, currency: string | null) {
    const value = Number(amount || 0);
    const formatted = value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    return `${currency || 'PHP'} ${formatted}`;
}

export async function GET(request: Request) {
    try {
        const auth = await requireWorkspaceContext();
        if (auth.errorResponse) return auth.errorResponse;
        const db = auth.supabase;

        const { searchParams } = new URL(request.url);

        const companyId = searchParams.get('company_id');
        const limitParam = Number(searchParams.get('limit') || '100');

        const limit = Math.min(
            Math.max(Number.isFinite(limitParam) ? limitParam : 100, 1),
            500
        );

        let query = db
            .from('payments')
            .select(`
                id,
                payment_id,
                company_id,
                amount,
                currency,
                payment_timestamp,
                received_at,
                status,
                customer,
                product,
                raw_payload,
                verification_hash,
                companies (
                    id,
                    name
                )
            `)
            .order('payment_timestamp', { ascending: false })
            .limit(limit);

        if (companyId) {
            if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(companyId)) {
                return NextResponse.json(
                    { error: 'Invalid company_id format' },
                    { status: 400 }
                );
            }
            query = query.eq('company_id', companyId);
        }

        const { data, error } = await query;

        if (error) {
            console.error('Ledger query error:', error);

            return NextResponse.json(
                {
                    error: 'Failed to load ledger events',
                },
                { status: 500 }
            );
        }

        const events = (data || []).map((payment: any) => {
            const amount = Number(payment.amount || 0);
            const currency = payment.currency || 'PHP';

            const status = payment.status || 'PENDING';
            const rawPayload = (payment.raw_payload && typeof payment.raw_payload === 'object')
                ? (payment.raw_payload as Record<string, unknown>)
                : null;
            const eventName = extractEventTypeFromPayload(rawPayload, status);
            const isCancellation = isCancellationEventType(eventName);
            const isFailed =
                status.toUpperCase() === 'FAILED' ||
                status.toUpperCase() === 'REFUNDED' ||
                isCancellation;

            const companyName =
                payment.companies?.name || 'Unknown Company';

            const timestamp =
                payment.payment_timestamp ||
                payment.received_at ||
                payment.created_at ||
                new Date().toISOString();

            return {
                id: payment.id,
                code: `#${payment.payment_id}`,
                timestamp,
                relativeTime: formatRelativeTime(timestamp),
                name: eventName,
                category: getCategory(status, eventName),
                customer: payment.customer || 'Unknown Customer',
                company: companyName,

                mrrDelta: isFailed
                    ? `-${formatAmount(amount, currency)}/mo`
                    : `+${formatAmount(amount, currency)}/mo`,

                isPositive: !isFailed && status.toUpperCase() === 'PROCESSED',
                isNegative: isFailed,

                gateway: rawPayload?.object === 'event' ? 'Stripe Webhook' : 'Supabase Payment API',
                status: formatStatus(status, eventName),

                payload: {
                    invoiceId: payment.payment_id,
                    customerIp: 'N/A',
                    geo: 'N/A',

                    signature:
                        payment.verification_hash ||
                        'No verification hash',
                },

                verificationHash: payment.verification_hash || null,

                paymentTimestamp: payment.payment_timestamp,
                receivedAt: payment.received_at,
            };
        });

        return NextResponse.json({
            success: true,
            count: events.length,
            events,
        });
    } catch (error) {
        console.error('Ledger API error:', error);

        return NextResponse.json(
            {
                error: 'Internal server error',
            },
            { status: 500 }
        );
    }
}