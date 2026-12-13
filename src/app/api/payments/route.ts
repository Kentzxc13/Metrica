import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { requireWorkspaceContext } from '@/lib/auth/context';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// In-memory set of processed payment/event IDs for idempotency enforcement (fallback when Supabase is offline or testing)
const inMemoryProcessedIds = new Set<string>();

const inMemoryTransactionsList: any[] = [];

interface PaymentRequest {
    payment_id: string;
    company_id: string;
    amount: number;
    currency?: string;
    payment_timestamp: string;
    status?: string;
    customer?: string;
    product?: string;
    is_duplicate?: boolean;
    raw_payload?: Record<string, unknown>;
}

function isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function normalizeCompanyKey(value: string): string {
    return value
        .toLowerCase()
        .replace(/^c[-_]/, '')
        .replace(/[^a-z0-9]/g, '')
        .replace(/(inc|platform|gateway|saas|tool)$/g, '');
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

export async function GET(request: NextRequest) {
    try {
        const auth = await requireWorkspaceContext();
        if (auth.errorResponse) return auth.errorResponse;
        const { supabase, ctx } = auth;

        const { searchParams } = new URL(request.url);
        const companyIdParam = searchParams.get('company_id');

        if (supabase) {
            let query = supabase
                .from('payments')
                .select('id, payment_id, company_id, amount, currency, payment_timestamp, status, customer, product, verification_hash')
                .order('payment_timestamp', { ascending: false });

            let resolvedCompany: { id: string; name: string; type?: string; initial?: string } | null = null;

            if (companyIdParam) {
                let targetCompanyUuid = companyIdParam;

                if (!isUuid(companyIdParam)) {
                    const { data: companies } = await supabase
                        .from('companies')
                        .select('id, name, type, initial')
                        .eq('workspace_id', ctx.workspace.id);

                    if (companies) {
                        const requestedKey = normalizeCompanyKey(companyIdParam);
                        const matched = companies.find(
                            (c: { id: string; name: string }) => normalizeCompanyKey(c.name) === requestedKey
                        );
                        if (matched) {
                            targetCompanyUuid = matched.id;
                            resolvedCompany = matched;
                        } else {
                            return NextResponse.json({ success: true, count: 0, transactions: [], company: null });
                        }
                    }
                } else {
                    const { data: comp } = await supabase
                        .from('companies')
                        .select('id, name, type, initial')
                        .eq('id', targetCompanyUuid)
                        .eq('workspace_id', ctx.workspace.id)
                        .maybeSingle();
                    if (!comp) {
                        return NextResponse.json({ success: true, count: 0, transactions: [], company: null });
                    }
                    resolvedCompany = comp;
                }

                query = query.eq('company_id', targetCompanyUuid);
            } else {
                query = query.limit(25);
            }

            const { data, error } = await query;

            if (!error && data) {
                const formatted = data.map((item: any) => {
                    const code = item.payment_id?.startsWith('#') ? item.payment_id : `#${item.payment_id}`;
                    let status: 'Success' | 'Pending' | 'Refunded' | 'Duplicated' = 'Success';
                    const s = String(item.status || '').toUpperCase();
                    if (s.includes('DUP')) status = 'Duplicated';
                    else if (s.includes('PEND')) status = 'Pending';
                    else if (s.includes('REFUND') || s.includes('FAIL')) status = 'Refunded';

                    const rawDate = item.payment_timestamp ? new Date(item.payment_timestamp) : new Date();
                    const timestamp = !isNaN(rawDate.getTime())
                        ? rawDate.toLocaleTimeString('en-GB', { hour12: false })
                        : '12:00:00';

                    return {
                        id: item.id || item.payment_id,
                        code,
                        customer: item.customer || 'Unknown Customer',
                        product: item.product || 'Standard SaaS License',
                        status,
                        totalRevenue: `$${Number(item.amount || 0).toLocaleString()}`,
                        amount: Number(item.amount || 0),
                        timestamp,
                        payment_timestamp: item.payment_timestamp,
                        relativeTime: 'Recent',
                        verification_hash: item.verification_hash,
                        raw_payload: item.raw_payload || {},
                    };
                });

                return NextResponse.json(
                    {
                        success: true,
                        source: 'supabase',
                        company: resolvedCompany,
                        events: (data ?? []).map((p: any) => ({ ...p, event_type: 'PAYMENT' })),
                        transactions: formatted,
                        count: formatted.length,
                    },
                    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
                );
            }
        }

        return NextResponse.json(
            {
                success: true,
                source: 'supabase',
                events: [],
                transactions: [],
                count: 0,
            },
            { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
        );
    } catch {
        return NextResponse.json(
            {
                success: false,
                error: 'Failed to load payments',
                events: [],
                transactions: [],
                count: 0,
            },
            { status: 500, headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const auth = await requireWorkspaceContext({ requireWrite: true });
        if (auth.errorResponse) return auth.errorResponse;
        const { supabase, ctx } = auth;

        const body = (await request.json()) as PaymentRequest;

        if (!body.payment_id || typeof body.payment_id !== 'string') {
            return NextResponse.json(
                { success: false, error: 'payment_id is required' },
                { status: 400 }
            );
        }

        const normalizedPaymentId = body.payment_id.replace(/^#/, '').trim();
        const scopedIdempotencyKey = `${ctx.workspace.id}:${normalizedPaymentId}`;

        // Idempotency Engine check (TC-01): prevent exact duplicate event ID / code processing
        if (inMemoryProcessedIds.has(scopedIdempotencyKey)) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Duplicate Event ID detected: #${normalizedPaymentId} has already been processed (Idempotency Key conflict). Duplicate rejected to prevent inaccurate metrics.`,
                    payment_id: body.payment_id,
                    is_duplicate: true,
                },
                { status: 409 }
            );
        }

        if (!body.company_id || typeof body.company_id !== 'string') {
            return NextResponse.json(
                { success: false, error: 'company_id is required' },
                { status: 400 }
            );
        }

        if (
            typeof body.amount !== 'number' ||
            !Number.isFinite(body.amount) ||
            body.amount <= 0
        ) {
            return NextResponse.json(
                { success: false, error: 'amount must be a positive number' },
                { status: 400 }
            );
        }

        if (
            !body.payment_timestamp ||
            typeof body.payment_timestamp !== 'string' ||
            Number.isNaN(Date.parse(body.payment_timestamp))
        ) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'payment_timestamp must be a valid timestamp',
                },
                { status: 400 }
            );
        }

        let companyUuid = body.company_id;
        const code = body.payment_id.startsWith('#') ? body.payment_id : `#${body.payment_id}`;
        const paymentStatus = (body.status ?? 'PROCESSED').toUpperCase();
        const currency = body.currency ?? 'USD';

        let statusNormalized: 'Success' | 'Pending' | 'Refunded' | 'Duplicated' = 'Success';
        if (paymentStatus.includes('DUP') || body.is_duplicate) {
            statusNormalized = 'Duplicated';
        } else if (paymentStatus.includes('PEND')) {
            statusNormalized = 'Pending';
        } else if (paymentStatus.includes('REFUND') || paymentStatus.includes('FAIL')) {
            statusNormalized = 'Refunded';
        }

        if (supabase) {
            try {
                if (!isUuid(body.company_id)) {
                    const { data: companies, error: companyLookupError } =
                        await supabase
                            .from('companies')
                            .select('id, name')
                            .eq('workspace_id', ctx.workspace.id);

                    if (!companyLookupError && companies) {
                        const requestedKey = normalizeCompanyKey(body.company_id);
                        const matchedCompany = companies.find(
                            (company: { id: string; name: string }) =>
                                normalizeCompanyKey(company.name) === requestedKey
                        );
                        if (!matchedCompany) {
                            return NextResponse.json(
                                { success: false, error: 'Company not found in workspace' },
                                { status: 404 }
                            );
                        }
                        companyUuid = matchedCompany.id;
                    }
                } else {
                    const { data: ownedCompany } = await supabase
                        .from('companies')
                        .select('id')
                        .eq('id', body.company_id)
                        .eq('workspace_id', ctx.workspace.id)
                        .maybeSingle();
                    if (!ownedCompany) {
                        return NextResponse.json(
                            { success: false, error: 'Company not found in workspace' },
                            { status: 404 }
                        );
                    }
                    companyUuid = ownedCompany.id;
                }

                // 2b. Generate SHA-256 verification hash
                const verificationHash = createVerificationHash({
                    payment_id: body.payment_id,
                    company_id: companyUuid,
                    amount: body.amount,
                    currency,
                    payment_timestamp: body.payment_timestamp,
                });

                // 3. Insert payment (defensive: attempt with verification_hash, fallback without if column absent)
                const insertPayload: Record<string, unknown> = {
                    payment_id: body.payment_id,
                    company_id: companyUuid,
                    amount: body.amount,
                    currency,
                    payment_timestamp: body.payment_timestamp,
                    status: statusNormalized === 'Duplicated' ? 'DUPLICATED' : (body.status ?? 'PROCESSED'),
                    customer: body.customer ?? null,
                    product: body.product ?? null,
                    raw_payload: body.raw_payload ?? null,
                    verification_hash: verificationHash,
                };

                let { data, error } = await supabase
                    .from('payments')
                    .insert(insertPayload)
                    .select('id, payment_id, company_id, amount, currency, payment_timestamp, received_at, status, customer, product')
                    .single();

                // Fallback without verification_hash if column doesn't exist in Supabase yet
                if (error && (error.code === '42703' || error.message.includes('verification_hash'))) {
                    delete insertPayload.verification_hash;
                    const retryResult = await supabase
                        .from('payments')
                        .insert(insertPayload)
                        .select('id, payment_id, company_id, amount, currency, payment_timestamp, received_at, status, customer, product')
                        .single();
                    data = retryResult.data;
                    error = retryResult.error;
                }

                if (error) {
                    if (error.code === '23505') {
                        return NextResponse.json(
                            {
                                success: false,
                                error: `Duplicate Event ID detected: #${normalizedPaymentId} has already been processed (Idempotency Key conflict). Duplicate rejected to prevent inaccurate metrics.`,
                                payment_id: body.payment_id,
                                is_duplicate: true,
                            },
                            { status: 409 }
                        );
                    }
                    console.warn('Supabase insert warning:', error.message);
                } else if (data) {
                    inMemoryProcessedIds.add(scopedIdempotencyKey);

                    // 4. Update metric rollup & Handle TC-03 / BUG-001 Delayed status
                    if (paymentStatus === 'PROCESSED') {
                        try {
                            const paymentDate = new Date(body.payment_timestamp).toISOString().slice(0, 10);
                            const todayDate = new Date().toISOString().slice(0, 10);
                            const isBackdated = paymentDate < todayDate;
                            const rollupStatus = isBackdated ? 'Delayed' : 'Live';

                            const startOfDay = `${paymentDate}T00:00:00.000Z`;
                            const startOfNextDay = new Date(
                                new Date(startOfDay).getTime() + 24 * 60 * 60 * 1000
                            ).toISOString();

                            const { data: dayPayments } = await supabase
                                .from('payments')
                                .select('amount, customer')
                                .eq('company_id', companyUuid)
                                .eq('status', 'PROCESSED')
                                .gte('payment_timestamp', startOfDay)
                                .lt('payment_timestamp', startOfNextDay);

                            const revenue = (dayPayments ?? []).reduce(
                                (total: number, payment: { amount: number }) => total + Number(payment.amount),
                                0
                            );
                            const paymentCount = dayPayments?.length ?? 0;
                            const uniqueCustomers = new Set(
                                (dayPayments ?? [])
                                    .map((payment: { customer: string | null }) => payment.customer)
                                    .filter((c): c is string => Boolean(c))
                            );
                            const customerCount = uniqueCustomers.size;

                            const { data: existingRollup } = await supabase
                                .from('metric_rollups')
                                .select('id, status')
                                .eq('company_id', companyUuid)
                                .eq('metric_date', paymentDate)
                                .order('created_at', { ascending: false })
                                .limit(1)
                                .maybeSingle();

                            if (existingRollup) {
                                await supabase
                                    .from('metric_rollups')
                                    .update({
                                        revenue,
                                        payment_count: paymentCount,
                                        customer_count: customerCount,
                                        status: rollupStatus,
                                        updated_at: new Date().toISOString(),
                                    })
                                    .eq('id', existingRollup.id);
                            } else {
                                await supabase
                                    .from('metric_rollups')
                                    .insert({
                                        company_id: companyUuid,
                                        metric_date: paymentDate,
                                        revenue,
                                        payment_count: paymentCount,
                                        customer_count: customerCount,
                                        churn_count: 0,
                                        status: rollupStatus,
                                    });
                            }
                        } catch (rollupErr) {
                            console.warn('Metric rollup update error:', rollupErr);
                        }
                    }

                    const formattedSavedTx = {
                        id: data.id || data.payment_id,
                        code,
                        customer: data.customer || body.customer || 'New Customer',
                        product: data.product || body.product || 'Standard SaaS License',
                        status: statusNormalized,
                        totalRevenue: `$${Number(body.amount).toLocaleString()}`,
                        timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false }),
                        relativeTime: 'Just now',
                        verification_hash: verificationHash,
                    };
                    inMemoryProcessedIds.add(scopedIdempotencyKey);

                    return NextResponse.json(
                        {
                            success: true,
                            payment: data,
                            transaction: formattedSavedTx,
                            verification_hash: verificationHash,
                        },
                        { status: 201 }
                    );
                }
            } catch (dbErr) {
                console.error('Supabase payment insert failed:', dbErr);
                return NextResponse.json(
                    { success: false, error: 'Failed to record payment event.' },
                    { status: 500 }
                );
            }
        }

        return NextResponse.json(
            { success: false, error: 'Unable to record payment for the specified company.' },
            { status: 403 }
        );
    } catch (err) {
        return NextResponse.json(
            {
                success: false,
                error: err instanceof Error ? err.message : 'Invalid request',
            },
            { status: 400 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const auth = await requireWorkspaceContext({ requireWrite: true });
        if (auth.errorResponse) return auth.errorResponse;
        const { supabase, ctx } = auth;

        const { searchParams } = new URL(request.url);
        let id = searchParams.get('id') || searchParams.get('payment_id');

        if (!id) {
            const body = await request.json().catch(() => null);
            id = body?.id || body?.payment_id;
        }

        if (!id || typeof id !== 'string') {
            return NextResponse.json(
                { success: false, error: 'id or payment_id is required' },
                { status: 400 }
            );
        }

        const normalizedId = id.replace(/^#/, '').trim();

        // 1. Delete via RLS-enforced SSR client and verify an owned row was actually removed
        if (supabase) {
            const deleteResult = isUuid(normalizedId)
                ? await supabase
                    .from('payments')
                    .delete()
                    .eq('id', normalizedId)
                    .select('id')
                : await supabase
                    .from('payments')
                    .delete()
                    .in('payment_id', [normalizedId, `#${normalizedId}`])
                    .select('id');

            if (deleteResult.error) {
                console.error('Supabase payment delete failed:', deleteResult.error.code);
                return NextResponse.json(
                    { success: false, error: 'Failed to delete payment event' },
                    { status: 500 }
                );
            }

            if (!deleteResult.data || deleteResult.data.length === 0) {
                return NextResponse.json(
                    { success: false, error: 'Payment event not found' },
                    { status: 404 }
                );
            }
        }

        // 2. Remove from workspace-scoped idempotency set
        inMemoryProcessedIds.delete(`${ctx.workspace.id}:${normalizedId}`);
        inMemoryProcessedIds.delete(`${ctx.workspace.id}:evt_${normalizedId}`);

        const index = inMemoryTransactionsList.findIndex(
            (t) =>
                t.id === normalizedId ||
                t.code?.toLowerCase() === `#${normalizedId.toLowerCase()}` ||
                t.code?.toLowerCase() === normalizedId.toLowerCase()
        );
        if (index !== -1) {
            inMemoryTransactionsList.splice(index, 1);
        }

        return NextResponse.json({
            success: true,
            message: `Event/Payment #${normalizedId} deleted successfully`,
            deleted_id: normalizedId,
        });
    } catch (err) {
        console.error('[Payments] Request error:', err);
        return NextResponse.json(
            {
                success: false,
                error: 'Invalid request payload',
            },
            { status: 400 }
        );
    }
}
