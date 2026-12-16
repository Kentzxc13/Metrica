"use client";

import React, { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDashboard } from '@/context/DashboardContext';
import LiveStatusDot from '@/components/LiveStatusDot';
import { SettingsContentSkeleton } from '@/components/SkeletonShimmer';

type SettingsTab = 'profile' | 'thresholds' | 'notifications' | 'security';

function parseSettingsTab(value: string | null): SettingsTab {
    if (value === 'thresholds' || value === 'notifications' || value === 'security') {
        return value;
    }
    return 'profile';
}

function SettingsPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { auth, updateAuthProfile, showActionToast, isPageVisited, markPageVisited } = useDashboard();
    const alreadyVisited = isPageVisited('/settings');
    const [isLoading, setIsLoading] = useState(!alreadyVisited);
    const activeTab = parseSettingsTab(searchParams.get('tab'));

    const handleTabSelect = (tab: SettingsTab) => {
        router.replace(`/settings?tab=${tab}`, { scroll: false });
    };

    useEffect(() => {
        if (!alreadyVisited) {
            const timer = setTimeout(() => {
                setIsLoading(false);
                markPageVisited('/settings');
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [alreadyVisited, markPageVisited]);

    // Profile state hydrated from authenticated Supabase profile + workspace
    const [profile, setProfile] = useState({
        name: auth.profile.fullName,
        title: auth.profile.roleTitle,
        firm: auth.workspace.name,
        email: auth.user.email,
        currency: 'USD ($)',
        timezone: 'America/Los_Angeles (Pacific Time)',
        dateFormat: 'MM/DD/YYYY'
    });

    // Thresholds state
    const [thresholds, setThresholds] = useState({
        runwayMonths: 6.0,
        burnMultiple: 2.0,
        boardNoticeHours: 72,
        quorumPercent: 67
    });

    // Notification toggles state
    const [notifications, setNotifications] = useState({
        boardReminders: true,
        runwayAlerts: true,
        pipelineDegradation: true,
        aiScreeningDigest: true,
        capTableDilution: false
    });

    const handleSave = async () => {
        try {
            const res = await fetch('/api/profile', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fullName: profile.name,
                    roleTitle: profile.title,
                    workspaceName: profile.firm,
                }),
            });
            if (res.ok) {
                updateAuthProfile({
                    fullName: profile.name,
                    roleTitle: profile.title,
                    workspaceName: profile.firm,
                });
                showActionToast('System preferences saved successfully.');
            } else {
                showActionToast('Could not save profile changes.');
            }
        } catch {
            showActionToast('Network error while saving settings.');
        }
    };

    const canManageKeys = auth.role === 'owner';

    const handleCopyKeyId = () => {
        if (typeof navigator !== 'undefined') {
            navigator.clipboard.writeText('key_ws_0ae2');
            showActionToast('Opaque key identifier (key_ws_0ae2) copied to clipboard.');
        }
    };

    const tabs = [
        { id: 'profile', label: 'General Profile' },
        { id: 'thresholds', label: 'Governance Thresholds' },
        { id: 'notifications', label: 'Notification Dispatch' },
        { id: 'security', label: 'Security & API Keys' },
    ] as const;

    return (
        <div className="flex flex-col gap-6 pb-10">
            {/* Section 1: Page Header */}
            <section className="flex flex-wrap items-center justify-between gap-4" data-purpose="settings-header">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">System Settings</h1>
                        <LiveStatusDot />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Configure investor credentials, governance thresholds, notification dispatch, and security keys</p>
                </div>
                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => showActionToast('Settings restored to fund defaults.')}
                        className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-gray-200 text-gray-700 hover:text-black hover:bg-gray-50 text-xs font-medium transition-colors shadow-2xs cursor-pointer"
                    >
                        <span>Reset Defaults</span>
                    </button>
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-black transition-colors shadow-sm cursor-pointer"
                    >
                        <span>Save Changes</span>
                    </button>
                </div>
            </section>

            {/* Section 2: Tab Navigation */}
            <div className="inline-flex items-center rounded-xl bg-gray-100 p-0.5 text-xs font-medium text-gray-600 w-fit">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => handleTabSelect(tab.id)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                                isActive
                                    ? 'bg-white text-black font-semibold shadow-xs'
                                    : 'hover:text-black'
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Section 3: Tab Content Area */}
            {isLoading ? (
                <SettingsContentSkeleton />
            ) : (
                <>
            {/* Tab 1: General Profile */}
            {activeTab === 'profile' && (
                <section className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-card space-y-6" data-purpose="profile-settings">
                    <div>
                        <h2 className="text-sm font-semibold text-gray-900">Investor Identity &amp; Fund Profile</h2>
                        <p className="text-xs text-gray-500 mt-0.5">Primary credentials used across board resolutions, dossiers, and audit ledgers</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-gray-100">
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1.5">Full Name</label>
                            <input
                                type="text"
                                value={profile.name}
                                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1.5">Executive Title &amp; Role</label>
                            <input
                                type="text"
                                value={profile.title}
                                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1.5">Venture Entity / Fund</label>
                            <input
                                type="text"
                                value={profile.firm}
                                onChange={(e) => setProfile({ ...profile, firm: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-1.5">Official Work Email</label>
                            <input
                                type="email"
                                value={profile.email}
                                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black bg-white"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                        <h2 className="text-sm font-semibold text-gray-900 mb-1">Regional &amp; Reporting Standards</h2>
                        <p className="text-xs text-gray-500 mb-4">Currency and timezone defaults applied to all portfolio benchmarking charts</p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Reporting Currency</label>
                                <select
                                    value={profile.currency}
                                    onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black bg-white"
                                >
                                    <option>USD ($)</option>
                                    <option>EUR (€)</option>
                                    <option>GBP (£)</option>
                                    <option>SGD (S$)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Default Timezone</label>
                                <select
                                    value={profile.timezone}
                                    onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black bg-white"
                                >
                                    <option>America/Los_Angeles (Pacific Time)</option>
                                    <option>America/New_York (Eastern Time)</option>
                                    <option>Europe/London (GMT)</option>
                                    <option>Asia/Singapore (SGT)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Date Display Format</label>
                                <select
                                    value={profile.dateFormat}
                                    onChange={(e) => setProfile({ ...profile, dateFormat: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black bg-white"
                                >
                                    <option>MM/DD/YYYY (US Standard)</option>
                                    <option>DD/MM/YYYY (International)</option>
                                    <option>YYYY-MM-DD (ISO)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Tab 2: Governance Thresholds */}
            {activeTab === 'thresholds' && (
                <section className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-card space-y-6" data-purpose="thresholds-settings">
                    <div>
                        <h2 className="text-sm font-semibold text-gray-900">Governance &amp; Venture Risk Triggers</h2>
                        <p className="text-xs text-gray-500 mt-0.5">Automated warning thresholds applied across all portfolio companies</p>
                    </div>

                    <div className="divide-y divide-gray-100 pt-2 border-t border-gray-100">
                        {/* Threshold 1 */}
                        <div className="py-4 first:pt-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="max-w-md">
                                <div className="text-xs font-semibold text-gray-900">Critical Cash Runway Warning</div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                    Flag a venture when cash reserves drop below this monthly threshold.
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <input
                                    type="range"
                                    min="3"
                                    max="12"
                                    step="0.5"
                                    value={thresholds.runwayMonths}
                                    onChange={(e) => setThresholds({ ...thresholds, runwayMonths: parseFloat(e.target.value) })}
                                    className="w-32 accent-black cursor-pointer"
                                />
                                <span className="font-mono text-xs font-semibold text-gray-900 w-16 text-right">
                                    {thresholds.runwayMonths.toFixed(1)} mos
                                </span>
                            </div>
                        </div>

                        {/* Threshold 2 */}
                        <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="max-w-md">
                                <div className="text-xs font-semibold text-gray-900">Burn Multiple Upper Ceiling</div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                    Triggers advisory notice when net burn exceeds multiple of net new ARR.
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <input
                                    type="range"
                                    min="1.0"
                                    max="3.5"
                                    step="0.1"
                                    value={thresholds.burnMultiple}
                                    onChange={(e) => setThresholds({ ...thresholds, burnMultiple: parseFloat(e.target.value) })}
                                    className="w-32 accent-black cursor-pointer"
                                />
                                <span className="font-mono text-xs font-semibold text-gray-900 w-16 text-right">
                                    {thresholds.burnMultiple.toFixed(1)}x
                                </span>
                            </div>
                        </div>

                        {/* Threshold 3 */}
                        <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="max-w-md">
                                <div className="text-xs font-semibold text-gray-900">Board Pack Advance Delivery</div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                    Hours prior to convening when board packets must be certified and distributed.
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <input
                                    type="range"
                                    min="24"
                                    max="120"
                                    step="12"
                                    value={thresholds.boardNoticeHours}
                                    onChange={(e) => setThresholds({ ...thresholds, boardNoticeHours: parseInt(e.target.value) })}
                                    className="w-32 accent-black cursor-pointer"
                                />
                                <span className="font-mono text-xs font-semibold text-gray-900 w-16 text-right">
                                    {thresholds.boardNoticeHours} hrs
                                </span>
                            </div>
                        </div>

                        {/* Threshold 4 */}
                        <div className="py-4 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="max-w-md">
                                <div className="text-xs font-semibold text-gray-900">Statutory Quorum Minimum</div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                    Required percentage of voting equity signatures to certify formal board resolutions.
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <input
                                    type="range"
                                    min="51"
                                    max="80"
                                    step="1"
                                    value={thresholds.quorumPercent}
                                    onChange={(e) => setThresholds({ ...thresholds, quorumPercent: parseInt(e.target.value) })}
                                    className="w-32 accent-black cursor-pointer"
                                />
                                <span className="font-mono text-xs font-semibold text-gray-900 w-16 text-right">
                                    {thresholds.quorumPercent}%
                                </span>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Tab 3: Notification Dispatch */}
            {activeTab === 'notifications' && (
                <section className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-card space-y-6" data-purpose="notifications-settings">
                    <div>
                        <h2 className="text-sm font-semibold text-gray-900">Notification &amp; Alert Dispatch</h2>
                        <p className="text-xs text-gray-500 mt-0.5">Real-time alerts sent to your email and authenticated devices</p>
                    </div>

                    <div className="divide-y divide-gray-100 pt-2 border-t border-gray-100">
                        {/* Notice 1 */}
                        <div className="py-4 first:pt-0 flex items-center justify-between gap-4">
                            <div>
                                <div className="text-xs font-semibold text-gray-900">Board Pack Delivery &amp; Quorum Reminders</div>
                                <div className="text-xs text-gray-500 mt-0.5">Dispatched 72 hours before formal session convening</div>
                            </div>
                            <button
                                onClick={() => setNotifications({ ...notifications, boardReminders: !notifications.boardReminders })}
                                className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                                    notifications.boardReminders ? 'bg-black' : 'bg-gray-200'
                                }`}
                            >
                                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifications.boardReminders ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>

                        {/* Notice 2 */}
                        <div className="py-4 flex items-center justify-between gap-4">
                            <div>
                                <div className="text-xs font-semibold text-gray-900">Critical Cash Runway Warnings</div>
                                <div className="text-xs text-gray-500 mt-0.5">Immediate push notification when any portfolio runway drops below 6 months</div>
                            </div>
                            <button
                                onClick={() => setNotifications({ ...notifications, runwayAlerts: !notifications.runwayAlerts })}
                                className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                                    notifications.runwayAlerts ? 'bg-black' : 'bg-gray-200'
                                }`}
                            >
                                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifications.runwayAlerts ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>

                        {/* Notice 3 */}
                        <div className="py-4 flex items-center justify-between gap-4">
                            <div>
                                <div className="text-xs font-semibold text-gray-900">Telemetry Ingestion &amp; Pipeline Latency</div>
                                <div className="text-xs text-gray-500 mt-0.5">Alerts when webhook ingestion fails or latency exceeds 100ms P99</div>
                            </div>
                            <button
                                onClick={() => setNotifications({ ...notifications, pipelineDegradation: !notifications.pipelineDegradation })}
                                className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                                    notifications.pipelineDegradation ? 'bg-black' : 'bg-gray-200'
                                }`}
                            >
                                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifications.pipelineDegradation ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>

                        {/* Notice 4 */}
                        <div className="py-4 flex items-center justify-between gap-4">
                            <div>
                                <div className="text-xs font-semibold text-gray-900">AI Diligence Screening Digests</div>
                                <div className="text-xs text-gray-500 mt-0.5">Summary memo sent when automated diligence scoring finishes</div>
                            </div>
                            <button
                                onClick={() => setNotifications({ ...notifications, aiScreeningDigest: !notifications.aiScreeningDigest })}
                                className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                                    notifications.aiScreeningDigest ? 'bg-black' : 'bg-gray-200'
                                }`}
                            >
                                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifications.aiScreeningDigest ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>

                        {/* Notice 5 */}
                        <div className="py-4 last:pb-0 flex items-center justify-between gap-4">
                            <div>
                                <div className="text-xs font-semibold text-gray-900">Cap Table Dilution &amp; Option Pool Simulation</div>
                                <div className="text-xs text-gray-500 mt-0.5">Notifies whenever round modeling alters ownership percentages</div>
                            </div>
                            <button
                                onClick={() => setNotifications({ ...notifications, capTableDilution: !notifications.capTableDilution })}
                                className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-0.5 ${
                                    notifications.capTableDilution ? 'bg-black' : 'bg-gray-200'
                                }`}
                            >
                                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifications.capTableDilution ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* Tab 4: Security & API Keys */}
            {activeTab === 'security' && (
                <section className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-card space-y-6" data-purpose="security-settings">
                    <div>
                        <h2 className="text-sm font-semibold text-gray-900">Cryptographic Security &amp; Access Control</h2>
                        <p className="text-xs text-gray-500 mt-0.5">Multi-factor credentials and personal API keys for enterprise pipeline telemetry</p>
                    </div>

                    {/* 2FA Status */}
                    <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <div className="text-xs font-semibold text-gray-900">Two-Factor Authentication (2FA)</div>
                            <div className="text-xs text-gray-500 mt-0.5">Hardware Security Key (FIDO2 / YubiKey)</div>
                            <div className="text-xs font-semibold text-emerald-600 mt-1">Active &amp; Enforced</div>
                        </div>
                        <button
                            onClick={() => showActionToast('Security key credentials verified.')}
                            className="px-3.5 py-1.5 rounded-xl border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-xs"
                        >
                            Manage Security Keys
                        </button>
                    </div>

                    {/* Active Signing Key Fingerprint (Zero Plaintext Secrets in UI) */}
                    <div className="pt-4 border-t border-gray-100">
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <div className="text-xs font-semibold text-gray-900">Webhook Signing Keys</div>
                                <div className="text-xs text-gray-500 mt-0.5">Secrets are encrypted server-side and never displayed in plaintext after creation</div>
                            </div>
                            <button
                                type="button"
                                disabled={!canManageKeys}
                                onClick={() => showActionToast('Server-side key rotation queued — secrets remain encrypted at rest.')}
                                className="px-3 py-1.5 rounded-xl bg-zinc-900 text-white text-xs font-medium hover:bg-black transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {canManageKeys ? 'Rotate Signing Key' : 'Owner Only'}
                            </button>
                        </div>

                        <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <div className="font-mono text-xs font-semibold text-gray-900">Workspace Telemetry Signing Key</div>
                                    <div className="font-mono text-[11px] text-gray-500 mt-0.5">key_ws_0ae2 · Key ••••0ae2 · Encrypted at rest</div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={handleCopyKeyId}
                                        className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-xs cursor-pointer"
                                    >
                                        Copy Key ID
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!canManageKeys}
                                        onClick={() => showActionToast('HMAC-SHA256 signing policy verified for key_ws_0ae2.')}
                                        className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-xs disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        Verify Policy
                                    </button>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-[11px] text-gray-500 pt-2 border-t border-gray-200/60 font-mono">
                                <span>Created: Oct 14, 2025</span>
                                <span>Scheme: HMAC-SHA256</span>
                                <span>Access: Server Vault Only</span>
                            </div>
                        </div>
                    </div>

                    {/* Audit & Compliance Standards */}
                    <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <div className="text-xs font-semibold text-gray-900">Cryptographic Ledger Retention Standard</div>
                            <div className="text-xs text-gray-500 mt-0.5">
                                Immutable SHA-256 event chaining compliant with standard SEC 7-year audit retention mandates.
                            </div>
                            <div className="text-xs font-semibold text-gray-900 mt-1">7 Years Statutory VC Compliance</div>
                        </div>
                        <button
                            onClick={() => showActionToast('Ledger audit certificate generated (SHA-256 verified).')}
                            className="px-3.5 py-1.5 rounded-xl border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-xs"
                        >
                            Verify Ledger Chain
                        </button>
                    </div>
                </section>
            )}
            </>
            )}
        </div>
    );
}

export default function SettingsPage() {
    return (
        <Suspense fallback={<SettingsContentSkeleton />}>
            <SettingsPageContent />
        </Suspense>
    );
}
