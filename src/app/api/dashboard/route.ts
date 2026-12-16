import { NextRequest, NextResponse } from 'next/server';
import { requireWorkspaceContext } from '@/lib/auth/context';
import {
    aggregateCompanyRollups,
    reconstructSubscriptionTimelines,
    type MetricRollupRow,
} from '@/lib/metrics-rollup';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface CompanyRecord {
    id: string;
    name: string;
    type: string;
    initial: string;
}

interface MetricRollup {
    id: string;
    company_id: string;
    metric_date: string;
    revenue: number;
    payment_count: number;
    customer_count: number;
    churn_count: number;
    status: string;
    created_at: string;
    updated_at: string;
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

function calculateGrowth(current: number, previous: number): number {
    if (previous === 0) {
        return current === 0 ? 0 : 100;
    }
    return Number((((current - previous) / previous) * 100).toFixed(2));
}

export async function GET(request: NextRequest) {
    try {
        const auth = await requireWorkspaceContext();
        if (auth.errorResponse) return auth.errorResponse;
        const { supabase, ctx } = auth;

        const { searchParams } = new URL(request.url);
        const companyId = searchParams.get('company_id');

        if (!companyId || typeof companyId !== 'string') {
            return NextResponse.json(
                { success: false, error: 'company_id is required' },
                { status: 400 }
            );
        }

        let company: CompanyRecord | null = null;

        if (supabase) {
            try {
                if (isUuid(companyId)) {
                    const { data } = await supabase
                        .from('companies')
                        .select('id, name, type, initial')
                        .eq('id', companyId)
                        .eq('workspace_id', ctx.workspace.id)
                        .maybeSingle();

                    if (data) company = data as CompanyRecord;
                } else {
                    const { data: companies } = await supabase
                        .from('companies')
                        .select('id, name, type, initial')
                        .eq('workspace_id', ctx.workspace.id);

                    if (companies) {
                        const reqKey = normalizeCompanyKey(companyId);
                        company = (companies as CompanyRecord[]).find(
                            (c) => normalizeCompanyKey(c.name) === reqKey
                        ) ?? null;
                    }
                }

                if (company) {
                    const [{ data: rollups }, { data: subPayments }] = await Promise.all([
                        supabase
                            .from('metric_rollups')
                            .select('id, company_id, metric_date, revenue, payment_count, customer_count, churn_count, status, created_at, updated_at')
                            .eq('company_id', company.id)
                            .order('metric_date', { ascending: false })
                            .limit(120),
                        supabase
                            .from('payments')
                            .select('payment_id, payment_timestamp, status, raw_payload')
                            .eq('company_id', company.id)
                            .order('payment_timestamp', { ascending: false })
                            .limit(100),
                    ]);

                    const history = (rollups ?? []) as MetricRollup[];
                    const aggregated = aggregateCompanyRollups(history as MetricRollupRow[]);
                    const subscriptions = reconstructSubscriptionTimelines(
                        ((subPayments ?? []) as Array<{
                            payment_id: string;
                            payment_timestamp: string;
                            status?: string | null;
                            raw_payload?: Record<string, unknown> | null;
                        }>)
                    );

                    if (aggregated) {
                        return NextResponse.json(
                            {
                                success: true,
                                company: {
                                    id: company.id,
                                    name: company.name,
                                    type: company.type,
                                    initial: company.initial,
                                },
                                summary: {
                                    metricDate: aggregated.metricDate,
                                    monthKey: aggregated.monthKey,
                                    revenue: aggregated.revenue,
                                    paymentCount: aggregated.paymentCount,
                                    customerCount: aggregated.customerCount,
                                    churnCount: aggregated.churnCount,
                                    churnRate: aggregated.churnRate,
                                    status: aggregated.status,
                                    hasDelayedRollups: aggregated.hasDelayedRollups,
                                    delayedDates: aggregated.delayedDates,
                                    revenueGrowth: aggregated.revenueGrowth,
                                    paymentGrowth: aggregated.paymentGrowth,
                                    customerGrowth: aggregated.customerGrowth,
                                    churnGrowth: aggregated.churnGrowth,
                                    conversionRate: aggregated.conversionRate,
                                    conversionGrowth: aggregated.conversionGrowth,
                                },
                                monthlyHistory: aggregated.monthlyHistory,
                                subscriptions,
                                history: history.map((rollup) => ({
                                    metricDate: rollup.metric_date,
                                    revenue: Number(rollup.revenue),
                                    paymentCount: rollup.payment_count,
                                    customerCount: rollup.customer_count,
                                    churnCount: rollup.churn_count,
                                    status: rollup.status,
                                })),
                            },
                            { status: 200 }
                        );
                    }
                    return NextResponse.json(
                        {
                            success: true,
                            company: {
                                id: company.id,
                                name: company.name,
                                type: company.type,
                                initial: company.initial,
                            },
                            summary: {
                                metricDate: new Date().toISOString().slice(0, 10),
                                monthKey: new Date().toISOString().slice(0, 7),
                                revenue: 0,
                                paymentCount: 0,
                                customerCount: 0,
                                churnCount: 0,
                                churnRate: '—',
                                status: 'Idle',
                                hasDelayedRollups: false,
                                delayedDates: [],
                                revenueGrowth: 0,
                                paymentGrowth: 0,
                                customerGrowth: 0,
                                churnGrowth: 0,
                                conversionRate: '0.0%',
                                conversionGrowth: 0,
                            },
                            monthlyHistory: [],
                            subscriptions,
                            history: [],
                        },
                        { status: 200 }
                    );
                }
            } catch (dbErr) {
                console.error('Dashboard API Supabase query error:', dbErr);
                return NextResponse.json(
                    { success: false, error: 'Failed to load dashboard telemetry' },
                    { status: 500 }
                );
            }
        }

        return NextResponse.json(
            { success: false, error: 'Company not found in workspace' },
            { status: 404 }
        );
    } catch {
        return NextResponse.json(
            { success: false, error: 'Unable to load dashboard metrics' },
            { status: 500 }
        );
    }
}
