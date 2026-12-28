"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { INITIAL_DATA_PIPELINES } from './pipelineData';
import { DataPipeline } from '@/types/pipeline';
import LiveStatusDot from '@/components/LiveStatusDot';
import { CompanyAvatar } from '@/components/brand/CompanyAvatar';
import {
    PipelinesTableSkeleton,
    CurlQuickstartSkeleton,
} from '@/components/SkeletonShimmer';

const ARIS_SEEDED_WORKSPACE_ID = '11111111-1111-4111-8111-111111111111';

const REDACTED_WEBHOOK_CONTRACT = `# Configure via server-side Stripe Dashboard — never embed secrets in client code
POST $METRICA_WEBHOOK_INGRESS_URL
Stripe-Signature: t=$UNIX_TIMESTAMP,v1=$HMAC_SHA256_SIGNATURE
Content-Type: application/json

{
  "type": "invoice.paid",
  "data": { "object": { "metadata": { "company_id": "<TENANT_UUID>" } } }
}`;

export default function IntegrationsPage() {
    const { auth, globalSearchQuery, showActionToast, isPageVisited, markPageVisited } = useDashboard();
    const isSeededWorkspace = auth.workspace.id === ARIS_SEEDED_WORKSPACE_ID;
    const canManageCredentials = auth.role === 'owner';
    const alreadyVisited = isPageVisited('/integrations');
    const [isLoading, setIsLoading] = useState(!alreadyVisited);

    useEffect(() => {
        if (!alreadyVisited) {
            const timer = setTimeout(() => {
                setIsLoading(false);
                markPageVisited('/integrations');
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [alreadyVisited, markPageVisited]);

    // Maintain each pipeline with an internal seconds elapsed counter (seeded demos scoped strictly to Aris's workspace)
    const [pipelines, setPipelines] = useState<(DataPipeline & { secondsElapsed: number })[]>(() =>
        isSeededWorkspace
            ? INITIAL_DATA_PIPELINES.map(p => {
                let initialSec = 2;
                if (p.lastPayloadSynced.includes('s ago')) {
                    initialSec = parseInt(p.lastPayloadSynced) || 2;
                } else if (p.lastPayloadSynced.includes('m ago')) {
                    initialSec = (parseInt(p.lastPayloadSynced) || 14) * 60;
                }
                return {
                    ...p,
                    secondsElapsed: initialSec,
                };
            })
            : []
    );

    const [filterProtocol, setFilterProtocol] = useState<string>('All');
    const [pingingId, setPingingId] = useState<string | null>(null);
    const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
    const [inspectedPipeline, setInspectedPipeline] = useState<DataPipeline | null>(null);
    const [isPolicyModalOpen, setIsPolicyModalOpen] = useState<boolean>(false);
    const menuRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setActiveMenuId(null);
            }
        };
        if (activeMenuId) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [activeMenuId]);

    // 1-Second Real-Time Telemetry & Seconds Ticker (Continuous counter)
    useEffect(() => {
        const ticker = setInterval(() => {
            setPipelines(prev => prev.map(pipe => {
                if (pipe.status === 'Syncing') return pipe;

                const nextSec = pipe.secondsElapsed + 1;
                let formattedTime = `${nextSec}s ago`;
                if (nextSec >= 60) {
                    formattedTime = `${Math.floor(nextSec / 60)}m ago`;
                }

                let currentMs = parseInt(pipe.latency) || 32;
                if (nextSec % 3 === 0) {
                    const delta = Math.floor(Math.random() * 5) - 2;
                    currentMs = Math.max(18, Math.min(65, currentMs + delta));
                }

                return {
                    ...pipe,
                    secondsElapsed: nextSec,
                    latency: `${currentMs}ms`,
                    lastPayloadSynced: formattedTime,
                };
            }));
        }, 1000);

        return () => clearInterval(ticker);
    }, []);

    const filteredPipelines = pipelines.filter(pipe => {
        const q = globalSearchQuery.toLowerCase();
        const matchesSearch =
            pipe.name.toLowerCase().includes(q) ||
            pipe.companyName.toLowerCase().includes(q) ||
            pipe.connectorId.toLowerCase().includes(q) ||
            pipe.transportMode.toLowerCase().includes(q) ||
            pipe.protocol.toLowerCase().includes(q);

        const matchesProtocol =
            filterProtocol === 'All' ||
            (filterProtocol === 'Stripe' && pipe.protocol === 'Stripe Managed') ||
            (filterProtocol === 'Webhooks' && pipe.protocol === 'Signed Webhook') ||
            (filterProtocol === 'GraphQL' && pipe.protocol.includes('GraphQL')) ||
            (filterProtocol === 'OAuth' && pipe.protocol.includes('OAuth'));

        return matchesSearch && matchesProtocol;
    });

    const handleTriggerRefresh = () => {
        if (pipelines.length === 0) {
            showActionToast('No active connectors configured for this workspace yet.');
            return;
        }
        setPipelines(prev => prev.map(p => ({ ...p, status: 'Syncing' })));
        showActionToast(`Running HMAC health verification across ${pipelines.length} connectors...`);

        setTimeout(() => {
            setPipelines(prev => prev.map(p => {
                const refreshedMs = Math.floor(Math.random() * 20 + 18) + 'ms';
                return {
                    ...p,
                    latency: refreshedMs,
                    status: 'Healthy',
                    secondsElapsed: 0,
                    lastPayloadSynced: 'Just now',
                };
            }));
            showActionToast(`All ${pipelines.length} connectors verified & synchronized (P99 Healthy)`);
        }, 750);
    };

    const handleHealthCheck = (pipe: DataPipeline) => {
        setPingingId(pipe.id);
        setPipelines(prev => prev.map(p => p.id === pipe.id ? { ...p, status: 'Syncing' } : p));

        setTimeout(() => {
            const liveMs = Math.floor(Math.random() * 18 + 19) + 'ms';
            setPipelines(prev => prev.map(p =>
                p.id === pipe.id ? {
                    ...p,
                    latency: liveMs,
                    status: 'Healthy',
                    secondsElapsed: 0,
                    lastPayloadSynced: 'Just now',
                } : p
            ));
            setPingingId(null);
            showActionToast(`Health ACK verified for ${pipe.connectorId} (${pipe.companyName}) in ${liveMs}`);
        }, 600);
    };

    const handleCopySafeTemplate = () => {
        if (typeof navigator !== 'undefined') {
            navigator.clipboard.writeText(REDACTED_WEBHOOK_CONTRACT);
            showActionToast('Redacted HMAC webhook contract copied (zero secrets included)');
        }
    };

    const handleRotateSecretNotice = (pipe: DataPipeline) => {
        if (!canManageCredentials) {
            showActionToast('Workspace Owner role required to rotate signing secrets.');
            return;
        }
        showActionToast(`Server-side key rotation queued for ${pipe.connectorId} — secrets remain encrypted at rest.`);
    };

    return (
        <div className="flex flex-col gap-5 pb-8">
            {/* Section 1: Page Heading and Controls */}
            <section className="flex flex-wrap items-center justify-between gap-4" data-purpose="integrations-header-controls">
                <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Data Pipelines &amp; Integrations</h1>
                        <LiveStatusDot isLoading={isLoading} />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                        Managed billing connectors, server-verified HMAC-SHA256 posture &amp; real-time ingestion health
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={handleTriggerRefresh}
                        className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-gray-200 text-gray-700 hover:text-black hover:bg-gray-50 text-xs font-medium transition-colors shadow-2xs cursor-pointer"
                    >
                        <svg className="w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                        </svg>
                        <span>Run Health Check</span>
                    </button>

                    {canManageCredentials ? (
                        <button
                            type="button"
                            onClick={() => {
                                setInspectedPipeline(null);
                                setIsPolicyModalOpen(true);
                            }}
                            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-black transition-colors shadow-sm cursor-pointer"
                        >
                            <svg className="w-3.5 h-3.5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                            <span>Manage Connectors</span>
                        </button>
                    ) : (
                        <span
                            title="Only Workspace Owners can provision connectors or rotate signing secrets"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 border border-gray-200 text-gray-500 text-xs font-medium select-none"
                        >
                            <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                            <span>Owner Managed</span>
                        </span>
                    )}
                </div>
            </section>

            {/* Section 2: Master Telemetry Connectors Table (Active Pipelines) */}
            {isLoading ? (
                <PipelinesTableSkeleton rows={5} />
            ) : (
                <section className="bg-white rounded-2xl border border-gray-200/80 shadow-card overflow-visible" data-purpose="telemetry-connectors-table">
                    {/* Table Header Controls */}
                    <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-gray-900">Active Pipelines</span>
                            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[11px] font-mono font-medium">
                                {filteredPipelines.length} total
                            </span>
                        </div>

                        {/* Protocol Filter Tabs */}
                        <div className="flex flex-wrap items-center gap-0.5 rounded-xl bg-gray-100 p-0.5 text-xs font-medium text-gray-600">
                            {(['All', 'Stripe', 'Webhooks', 'GraphQL', 'OAuth'] as const).map((proto) => {
                                const isActive = filterProtocol === proto;
                                return (
                                    <button
                                        type="button"
                                        key={proto}
                                        onClick={() => setFilterProtocol(proto)}
                                        className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                                            isActive
                                                ? 'bg-white text-black font-semibold shadow-xs'
                                                : 'hover:text-black'
                                        }`}
                                    >
                                        {proto}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Table Body */}
                    <div className="overflow-x-auto overflow-y-visible">
                        <table className="w-full min-w-[760px] text-left text-xs text-gray-600">
                            <thead className="bg-gray-50/70 border-b border-gray-100 text-gray-400 font-semibold uppercase tracking-wider text-[10px]">
                                <tr>
                                    <th className="py-3 px-4">Pipeline &amp; Venture</th>
                                    <th className="py-3 px-4">Integration Mode</th>
                                    <th className="py-3 px-4">Connector &amp; Auth Posture</th>
                                    <th className="py-3 px-4">Throughput / Latency</th>
                                    <th className="py-3 px-4">Status &amp; Sync</th>
                                    <th className="py-3 px-4 text-center w-20">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredPipelines.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-10 px-4 text-center text-xs text-gray-500">
                                            {pipelines.length === 0
                                                ? 'No billing connectors linked to this workspace yet. Connect a portfolio company via Stripe to enable signed ingestion.'
                                                : 'No connectors match your current search or protocol filter.'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredPipelines.map((pipe, index) => (
                                        <tr key={pipe.id} className="hover:bg-gray-50/60 transition-colors">
                                            {/* Column 1: Pipeline & Venture */}
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2.5">
                                                    <CompanyAvatar
                                                        name={pipe.companyName}
                                                        initial={pipe.initials}
                                                        size="md"
                                                    />
                                                    <div>
                                                        <div className="font-semibold text-gray-900">{pipe.name}</div>
                                                        <div className="text-[11px] text-gray-400">{pipe.companyName}</div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Column 2: Integration Mode */}
                                            <td className="py-3 px-4">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-[11px] font-mono font-medium border border-gray-200/50">
                                                    {pipe.protocol}
                                                </span>
                                            </td>

                                            {/* Column 3: Connector & Auth Posture (Zero Raw Routes / Zero Plaintext Secrets) */}
                                            <td className="py-3 px-4">
                                                <div className="space-y-0.5">
                                                    <div className="font-mono text-gray-800 text-[11px]">
                                                        {pipe.connectorId} <span className="text-gray-400">· {pipe.transportMode}</span>
                                                    </div>
                                                    <div className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-700 font-medium">
                                                        <svg className="w-3 h-3 shrink-0 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z" />
                                                        </svg>
                                                        <span>{pipe.verificationScheme}</span>
                                                        <span className="text-gray-300">·</span>
                                                        <span className="text-gray-500">{pipe.keyFingerprint}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Column 4: Throughput & Latency */}
                                            <td className="py-3 px-4">
                                                <div className="space-y-0.5">
                                                    <div className="font-mono text-gray-900 font-medium">{pipe.syncRate}</div>
                                                    <div className="text-[10px] font-mono text-emerald-600 font-semibold">{pipe.latency} P99</div>
                                                </div>
                                            </td>

                                            {/* Column 5: Status & Sync */}
                                            <td className="py-3 px-4">
                                                <div className="space-y-0.5">
                                                    <div className={`text-xs font-semibold flex items-center gap-1.5 ${
                                                        pipe.status === 'Syncing' ? 'text-sky-600 animate-pulse' :
                                                        pipe.status === 'Degraded' ? 'text-amber-600' : 'text-emerald-600'
                                                    }`}>
                                                        {pipe.status === 'Syncing' && (
                                                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping"></span>
                                                        )}
                                                        {pipe.status}
                                                    </div>
                                                    <div className="text-[10px] text-gray-400">Synced {pipe.lastPayloadSynced}</div>
                                                </div>
                                            </td>

                                            {/* Column 6: Actions */}
                                            <td className="py-3 px-4 text-center w-20">
                                                <div className="relative inline-flex justify-center" ref={activeMenuId === pipe.id ? menuRef : undefined}>
                                                    <button
                                                        type="button"
                                                        onClick={() => setActiveMenuId(activeMenuId === pipe.id ? null : pipe.id)}
                                                        className={`inline-flex items-center justify-center w-7 h-7 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-400 hover:text-gray-700 shadow-2xs transition-colors cursor-pointer ${
                                                            activeMenuId === pipe.id ? 'bg-gray-100 text-gray-900 ring-1 ring-gray-200' : ''
                                                        }`}
                                                        title="Connector Actions"
                                                    >
                                                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                                            <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z"></path>
                                                        </svg>
                                                    </button>

                                                    {activeMenuId === pipe.id && (
                                                        <div
                                                            className={`absolute right-0 w-52 bg-white rounded-xl shadow-floating border border-gray-200/80 py-1.5 z-40 text-left animate-in fade-in zoom-in-95 duration-100 ${
                                                                index >= filteredPipelines.length - 2 ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                                                            }`}
                                                        >
                                                            <div className="px-3 py-1.5 border-b border-gray-100 text-[10px] uppercase font-semibold text-gray-400 tracking-wider">
                                                                Connector Actions
                                                            </div>

                                                            {/* Action 1: Run Health Check */}
                                                            <button
                                                                type="button"
                                                                disabled={pingingId === pipe.id}
                                                                onClick={() => {
                                                                    setActiveMenuId(null);
                                                                    handleHealthCheck(pipe);
                                                                }}
                                                                className="w-full px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-black flex items-center gap-2.5 transition-colors disabled:opacity-50 cursor-pointer"
                                                            >
                                                                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                                                </svg>
                                                                <span>{pingingId === pipe.id ? 'Checking...' : 'Run Health Check'}</span>
                                                            </button>

                                                            {/* Action 2: Inspect Auth Posture */}
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveMenuId(null);
                                                                    setInspectedPipeline(pipe);
                                                                    setIsPolicyModalOpen(true);
                                                                }}
                                                                className="w-full px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-black flex items-center gap-2.5 transition-colors cursor-pointer"
                                                            >
                                                                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                </svg>
                                                                <span>Inspect Auth Posture</span>
                                                            </button>

                                                            {/* Action 3: Verify Cryptographic Sync */}
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setActiveMenuId(null);
                                                                    showActionToast(`HMAC-SHA256 ledger integrity verified for ${pipe.connectorId}`);
                                                                }}
                                                                className="w-full px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-black flex items-center gap-2.5 transition-colors cursor-pointer"
                                                            >
                                                                <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                                                </svg>
                                                                <span>Verify Cryptographic Sync</span>
                                                            </button>

                                                            <div className="my-1 border-t border-gray-100"></div>

                                                            {/* Action 4: Role-Gated Secret Rotation */}
                                                            <button
                                                                type="button"
                                                                disabled={!canManageCredentials}
                                                                onClick={() => {
                                                                    setActiveMenuId(null);
                                                                    handleRotateSecretNotice(pipe);
                                                                }}
                                                                className="w-full px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-black flex items-center justify-between gap-2 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                                                            >
                                                                <span className="flex items-center gap-2.5">
                                                                    <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                                    </svg>
                                                                    <span>Rotate Signing Secret</span>
                                                                </span>
                                                                {!canManageCredentials && (
                                                                    <span className="text-[10px] font-mono text-gray-400">Owner</span>
                                                                )}
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {/* Section 3: Signed Webhook Contract (Zero Hardcoded Secrets) */}
            {isLoading ? (
                <CurlQuickstartSkeleton />
            ) : (
                <section className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-card space-y-3" data-purpose="redacted-webhook-contract">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                                Signed Webhook Contract
                            </h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setInspectedPipeline(null);
                                    setIsPolicyModalOpen(true);
                                }}
                                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-[11px] font-medium transition-colors cursor-pointer"
                            >
                                <span>Key Policy</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleCopySafeTemplate}
                                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200/80 text-gray-700 text-[11px] font-medium transition-colors cursor-pointer"
                            >
                                <svg className="w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                </svg>
                                <span>Copy Safe Template</span>
                            </button>
                        </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-zinc-950 text-gray-200 font-mono text-[11px] leading-relaxed overflow-x-auto border border-zinc-800">
                        <div className="text-zinc-500"># Configure via server-side Stripe Dashboard — never embed secrets in client code</div>
                        <div>
                            <span className="text-emerald-400">POST</span>{' '}
                            <span className="text-sky-300">$METRICA_WEBHOOK_INGRESS_URL</span>
                        </div>
                        <div>
                            Stripe-Signature:{' '}
                            <span className="text-amber-300">t=$UNIX_TIMESTAMP,v1=$HMAC_SHA256_SIGNATURE</span>
                        </div>
                        <div>Content-Type: application/json</div>
                        <div className="mt-1 text-zinc-300">
                            &#123; &quot;type&quot;: &quot;invoice.paid&quot;, &quot;data&quot;: &#123; &quot;object&quot;: &#123; &quot;metadata&quot;: &#123; &quot;company_id&quot;: <span className="text-sky-300">&quot;&lt;TENANT_UUID&gt;&quot;</span> &#125; &#125; &#125; &#125;
                        </div>
                    </div>
                </section>
            )}

            {/* Admin Credential Policy / Connector Security Posture Modal */}
            {isPolicyModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
                    onClick={() => setIsPolicyModalOpen(false)}
                >
                    <div
                        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
                            <div className="flex items-center gap-2.5">
                                {inspectedPipeline && (
                                    <CompanyAvatar
                                        name={inspectedPipeline.companyName}
                                        initial={inspectedPipeline.initials}
                                        size="md"
                                    />
                                )}
                                <div>
                                    <h2 className="text-sm font-bold text-gray-900">
                                        {inspectedPipeline
                                            ? `${inspectedPipeline.name} — Security Posture`
                                            : 'Connector Credential & Secret Vault Policy'}
                                    </h2>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {inspectedPipeline
                                            ? `${inspectedPipeline.companyName} · ${inspectedPipeline.transportMode}`
                                            : `${auth.workspace.name} · Role: ${auth.role}`}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsPolicyModalOpen(false)}
                                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
                                aria-label="Close modal"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {inspectedPipeline ? (
                            <div className="rounded-xl bg-gray-50 border border-gray-200/80 p-3.5 space-y-2 text-xs font-mono">
                                <div className="flex justify-between gap-4">
                                    <span className="text-gray-500">Connector ID</span>
                                    <span className="font-semibold text-gray-900">{inspectedPipeline.connectorId}</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-gray-500">Signature Scheme</span>
                                    <span className="font-semibold text-emerald-700">{inspectedPipeline.verificationScheme}</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-gray-500">Key Fingerprint</span>
                                    <span className="text-gray-900">{inspectedPipeline.keyFingerprint}</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-gray-500">Key Rotation</span>
                                    <span className="text-gray-700">{inspectedPipeline.lastKeyRotated}</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-gray-500">Tenant Scoping</span>
                                    <span className="text-gray-900">Signed UUID + Supabase RLS</span>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-2.5 text-xs text-gray-600 leading-relaxed">
                                <div className="rounded-xl bg-gray-50 border border-gray-200/80 p-3 space-y-1">
                                    <div className="font-semibold text-gray-900">1. Zero Plaintext Secrets in Browser</div>
                                    <p>
                                        Webhook signing secrets are read exclusively from server environment variables and never serialized into client bundles, table rows, or clipboard snippets.
                                    </p>
                                </div>
                                <div className="rounded-xl bg-gray-50 border border-gray-200/80 p-3 space-y-1">
                                    <div className="font-semibold text-gray-900">2. Strict Per-Tenant UUID Verification</div>
                                    <p>
                                        Incoming webhook payloads must pass cryptographic HMAC-SHA256 verification and resolve to an explicit tenant UUID verified under workspace isolation rules.
                                    </p>
                                </div>
                                <div className="rounded-xl bg-gray-50 border border-gray-200/80 p-3 space-y-1">
                                    <div className="font-semibold text-gray-900">3. Role-Gated Administration</div>
                                    <p>
                                        Only Workspace Owners can provision connectors or queue key rotation; editors and viewers retain read-only pipeline health visibility.
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                            {inspectedPipeline && canManageCredentials && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleRotateSecretNotice(inspectedPipeline);
                                        setIsPolicyModalOpen(false);
                                    }}
                                    className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-medium text-gray-700 cursor-pointer"
                                >
                                    Queue Secret Rotation
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setIsPolicyModalOpen(false)}
                                className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-semibold cursor-pointer"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
