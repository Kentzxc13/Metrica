"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useDashboard } from '@/context/DashboardContext';
import { UserAvatar } from '@/components/brand/UserAvatar';
import { CompanyAvatar } from '@/components/brand/CompanyAvatar';
import { signoutAction } from '@/lib/auth/actions';

interface TopBarProps {
    onOpenMobileNav?: () => void;
}

export function TopBar({ onOpenMobileNav }: TopBarProps = {}) {
    const pathname = usePathname();
    const router = useRouter();
    const {
        auth,
        currentCompany,
        setSelectedCompanyId,
        clearClientCaches,
        openWelcomeGuide,
        globalSearchQuery,
        setGlobalSearchQuery,
        showActionToast,
        alerts,
        unreadAlertsCount,
        markAllAlertsRead,
        dismissAlert,
        messages,
        unreadMessagesCount,
        markAllMessagesRead,
        markMessageRead
    } = useDashboard();

    const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
    const [isMessagesOpen, setIsMessagesOpen] = useState<boolean>(false);
    const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const notificationsRef = useRef<HTMLDivElement>(null);
    const messagesRef = useRef<HTMLDivElement>(null);
    const accountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            } else if (e.key === 'Escape') {
                setIsNotificationsOpen(false);
                setIsMessagesOpen(false);
                setIsAccountOpen(false);
            }
        };

        const handleClickOutside = (e: MouseEvent) => {
            if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
                setIsNotificationsOpen(false);
            }
            if (messagesRef.current && !messagesRef.current.contains(e.target as Node)) {
                setIsMessagesOpen(false);
            }
            if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
                setIsAccountOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const getPageTitle = () => {
        if (pathname.startsWith('/comparison')) return 'Company Comparison';
        if (pathname.startsWith('/ai-screening')) return 'AI Investment Screening';
        if (pathname.startsWith('/ledger') || pathname.startsWith('/transactions')) return 'Event Ledger';
        if (pathname.startsWith('/captable')) return 'Cap Table & Ownership';
        if (pathname.startsWith('/governance')) return 'Board Governance & Cadence';
        if (pathname.startsWith('/integrations')) return 'Data Pipelines & APIs';
        if (pathname.startsWith('/settings')) return 'System Settings';
        if (pathname.startsWith('/help')) return 'Help & Test Guide';
        return currentCompany ? currentCompany.name : auth.workspace.name;
    };

    const getSearchPlaceholder = () => {
        if (pathname.startsWith('/comparison')) return 'Search companies...';
        if (pathname.startsWith('/ai-screening')) return 'Search startups or sectors...';
        if (pathname.startsWith('/ledger') || pathname.startsWith('/transactions')) return 'Search telemetry, customers, IDs...';
        if (pathname.startsWith('/captable')) return 'Search ventures, shares, rounds...';
        if (pathname.startsWith('/governance')) return 'Search board meetings, updates...';
        if (pathname.startsWith('/integrations')) return 'Search APIs, webhooks, pipelines...';
        return 'Search across Metrica...';
    };

    return (
        <header className="flex flex-col gap-2.5 py-1 md:flex-row md:items-center md:justify-between" data-purpose="top-navigation-bar">
            {/* Top Row on Mobile / Left Side on Desktop: Drawer Trigger + Breadcrumb + Right Actions */}
            <div className="flex min-w-0 items-center justify-between gap-2 md:flex-1">
                <div className="flex min-w-0 items-center gap-2">
                    {/* Mobile & Tablet Navigation Drawer Button */}
                    <button
                        type="button"
                        onClick={onOpenMobileNav}
                        aria-label="Open navigation menu"
                        className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 shadow-2xs transition-colors hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900 lg:hidden"
                    >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>

                    {/* Breadcrumb */}
                    <nav className="flex min-w-0 items-center space-x-1.5 text-xs font-medium text-gray-400">
                        <Link
                            href="/dashboard"
                            className="hidden shrink-0 text-gray-500 transition-colors hover:text-gray-800 sm:inline">
                            Dashboard
                        </Link>
                        <svg className="hidden h-3.5 w-3.5 shrink-0 text-gray-400 sm:block" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                            <path clipRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" fillRule="evenodd"></path>
                        </svg>
                        <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-gray-900">
                            {pathname === '/dashboard' && currentCompany && (
                                <CompanyAvatar
                                    name={currentCompany.name}
                                    initial={currentCompany.initial}
                                    websiteDomain={currentCompany.websiteDomain}
                                    logoUrl={currentCompany.logoUrl}
                                    logoTone={currentCompany.logoTone}
                                    size="xs"
                                />
                            )}
                            <span className="truncate">{getPageTitle()}</span>
                        </span>
                    </nav>
                </div>

                {/* Right Header Actions (Desktop Search + Action Icons) */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    {/* Global Search Input — Inline on md+, Full-Width Second Row below on Mobile */}
                    <div className="relative hidden md:block md:w-56 lg:w-64 xl:w-80">
                        <input
                            ref={searchInputRef}
                            value={globalSearchQuery}
                            onChange={(e) => setGlobalSearchQuery(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 bg-white py-1.5 pl-8 pr-16 text-xs text-gray-700 placeholder-gray-400 shadow-sm transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-black"
                            placeholder={getSearchPlaceholder()}
                            type="text"
                        />
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
                            <svg className="h-3.5 w-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                        </div>
                        <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-2">
                            {globalSearchQuery && (
                                <button
                                    onClick={() => setGlobalSearchQuery('')}
                                    className="rounded p-0.5 text-gray-400 transition-colors hover:text-gray-600"
                                    title="Clear search">
                                    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                </button>
                            )}
                            <span className="pointer-events-none hidden rounded border border-gray-200 bg-gray-50 px-1 py-0.5 font-mono text-[10px] text-gray-400 lg:inline">⌘ K</span>
                        </div>
                    </div>

                {/* Notification Bell with Floating Popover */}
                <div ref={notificationsRef} className="relative">
                    <button
                        onClick={() => {
                            const nextOpen = !isNotificationsOpen;
                            setIsNotificationsOpen(nextOpen);
                            setIsMessagesOpen(false);
                            setIsAccountOpen(false);
                            if (nextOpen && unreadAlertsCount > 0) {
                                markAllAlertsRead(true);
                            }
                        }}
                        className={`relative w-8 h-8 rounded-xl border flex items-center justify-center transition-all shadow-2xs cursor-pointer active:scale-95 ${
                            isNotificationsOpen
                                ? 'bg-gray-100 text-gray-900 border-gray-300 shadow-inner'
                                : 'bg-white border-gray-200 text-gray-500 hover:text-gray-900 hover:border-gray-300'
                        }`}
                        title="System & Risk Notifications">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"></path>
                        </svg>
                        {unreadAlertsCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white animate-in zoom-in-50 duration-150 transition-transform">
                                {unreadAlertsCount}
                            </span>
                        )}
                    </button>

                    {/* Floating Notifications Popover */}
                    {isNotificationsOpen && (
                        <div className="fixed inset-x-3.5 top-16 z-50 rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-floating animate-in fade-in zoom-in-95 duration-150 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
                            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-gray-900 text-sm">Notifications</h3>
                                    {unreadAlertsCount > 0 ? (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600">
                                            {unreadAlertsCount} new
                                        </span>
                                    ) : (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                            All caught up
                                        </span>
                                    )}
                                </div>
                                {unreadAlertsCount > 0 && (
                                    <button
                                        onClick={() => markAllAlertsRead(false)}
                                        className="text-[11px] font-medium text-gray-400 hover:text-gray-700 transition-colors cursor-pointer">
                                        Mark all read
                                    </button>
                                )}
                            </div>

                            {/* Alerts List */}
                            <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto mt-1 -mx-2 px-2 custom-scrollbar">
                                {alerts.length === 0 ? (
                                    <p className="py-6 text-center text-xs text-gray-500">
                                        No risk alerts for this workspace yet.
                                    </p>
                                ) : alerts.map((alert) => (
                                    <div
                                        key={alert.id}
                                        onClick={() => {
                                            dismissAlert(alert.id);
                                            if (alert.actionNav) {
                                                if (alert.actionCompanyId) {
                                                    setSelectedCompanyId(alert.actionCompanyId);
                                                }
                                                const targetPath = alert.actionNav === 'dashboard' ? '/dashboard' : `/${alert.actionNav}`;
                                                router.push(targetPath);
                                            }
                                            setIsNotificationsOpen(false);
                                        }}
                                        className={`py-3 px-2.5 rounded-xl transition-colors cursor-pointer flex gap-3 hover:bg-gray-50/80 ${
                                            !alert.isRead ? 'bg-rose-50/30' : ''
                                        }`}>
                                        {/* Alert Icon */}
                                        <div className="flex-shrink-0 mt-0.5">
                                            {alert.type === 'risk' ? (
                                                <div className="w-7 h-7 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                                    </svg>
                                                </div>
                                            ) : alert.type === 'error' ? (
                                                <div className="w-7 h-7 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                                    </svg>
                                                </div>
                                            ) : (
                                                <div className="w-7 h-7 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                                    </svg>
                                                </div>
                                            )}
                                        </div>

                                        {/* Alert Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-1">
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                    {!alert.isRead && (
                                                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"></span>
                                                    )}
                                                    <span className="font-semibold text-xs text-gray-900 truncate">{alert.title}</span>
                                                </div>
                                                <span className="text-[10px] text-gray-400 whitespace-nowrap shrink-0">{alert.time}</span>
                                            </div>
                                            <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{alert.message}</p>
                                            <div className="flex items-center justify-between mt-1.5">
                                                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${
                                                    alert.type === 'risk'
                                                        ? 'bg-rose-100/70 text-rose-700'
                                                        : alert.type === 'error'
                                                        ? 'bg-amber-100/70 text-amber-700'
                                                        : 'bg-emerald-100/70 text-emerald-700'
                                                }`}>
                                                    {alert.tag}
                                                </span>
                                                <span className="text-[10px] text-gray-400 font-medium hover:underline">
                                                    Take action →
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Footer */}
                            <div className="pt-3 border-t border-gray-100 mt-2 flex items-center justify-between text-xs">
                                <Link
                                    href="/ledger"
                                    onClick={() => setIsNotificationsOpen(false)}
                                    className="text-gray-500 hover:text-black font-semibold text-[11px] transition-colors">
                                    View Event Ledger Stream →
                                </Link>
                                <button
                                    onClick={() => setIsNotificationsOpen(false)}
                                    className="text-gray-400 hover:text-gray-600 text-[11px] cursor-pointer">
                                    Close
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Message/Inbox Button with Floating Popover */}
                <div ref={messagesRef} className="relative">
                    <button
                        onClick={() => {
                            const nextOpen = !isMessagesOpen;
                            setIsMessagesOpen(nextOpen);
                            setIsNotificationsOpen(false);
                            setIsAccountOpen(false);
                            if (nextOpen && unreadMessagesCount > 0) {
                                markAllMessagesRead(true);
                            }
                        }}
                        className={`relative w-8 h-8 rounded-xl border flex items-center justify-center transition-all shadow-2xs cursor-pointer active:scale-95 ${
                            isMessagesOpen
                                ? 'bg-gray-100 text-gray-900 border-gray-300 shadow-inner'
                                : 'bg-white border-gray-200 text-gray-500 hover:text-gray-900 hover:border-gray-300'
                        }`}
                        title="Team & Investor Messages">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"></path>
                        </svg>
                        {unreadMessagesCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white animate-in zoom-in-50 duration-150 transition-transform">
                                {unreadMessagesCount}
                            </span>
                        )}
                    </button>

                    {/* Floating Messages Popover */}
                    {isMessagesOpen && (
                        <div className="fixed inset-x-3.5 top-16 z-50 rounded-2xl border border-gray-200 bg-white p-4 text-left shadow-floating animate-in fade-in zoom-in-95 duration-150 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
                            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-gray-900 text-sm">Inbox</h3>
                                    {unreadMessagesCount > 0 ? (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-800">
                                            {unreadMessagesCount} unread
                                        </span>
                                    ) : (
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200/60 flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                            All caught up
                                        </span>
                                    )}
                                </div>
                                {unreadMessagesCount > 0 && (
                                    <button
                                        onClick={() => markAllMessagesRead(false)}
                                        className="text-[11px] font-medium text-gray-400 hover:text-gray-700 transition-colors cursor-pointer">
                                        Mark all read
                                    </button>
                                )}
                            </div>

                            {/* Messages List */}
                            <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto mt-1 -mx-2 px-2 custom-scrollbar">
                                {messages.length === 0 ? (
                                    <p className="py-6 text-center text-xs text-gray-500">
                                        No workspace messages yet.
                                    </p>
                                ) : messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        onClick={() => {
                                            markMessageRead(msg.id);
                                            showActionToast(`Viewing message from ${msg.sender}: "${msg.subject}"`);
                                            setIsMessagesOpen(false);
                                        }}
                                        className="py-3 px-2.5 rounded-xl transition-colors cursor-pointer flex gap-3 hover:bg-gray-50/80">
                                        {/* Initials Avatar */}
                                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center shadow-2xs">
                                            {msg.initials}
                                        </div>

                                        {/* Message Content */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-1">
                                                <div className="flex items-center gap-1.5 truncate">
                                                    <span className="font-semibold text-xs text-gray-900 truncate">{msg.sender}</span>
                                                    <span className="text-[10px] text-gray-400">({msg.role})</span>
                                                </div>
                                                <span className="text-[10px] text-gray-400 whitespace-nowrap">{msg.time}</span>
                                            </div>
                                            <div className="font-semibold text-[11px] text-gray-800 mt-0.5 truncate">{msg.subject}</div>
                                            <p className="text-[11px] text-gray-500 mt-0.5 leading-snug line-clamp-2">{msg.preview}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Footer */}
                            <div className="pt-3 border-t border-gray-100 mt-2 flex items-center justify-between text-xs">
                                <button
                                    onClick={() => {
                                        showActionToast('Compose direct message modal initialized.');
                                        setIsMessagesOpen(false);
                                    }}
                                    className="text-gray-900 hover:text-black font-semibold text-[11px] transition-colors cursor-pointer">
                                    + New Direct Message
                                </button>
                                <button
                                    onClick={() => setIsMessagesOpen(false)}
                                    className="text-gray-400 hover:text-gray-600 text-[11px] cursor-pointer">
                                    Close
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Personal Account Menu (Top-Right Profile Dropdown) */}
                <div ref={accountRef} className="relative" data-purpose="personal-account-menu">
                    <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={isAccountOpen}
                        onClick={() => {
                            setIsAccountOpen((prev) => !prev);
                            setIsNotificationsOpen(false);
                            setIsMessagesOpen(false);
                        }}
                        className={`flex cursor-pointer items-center rounded-full transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] ${
                            isAccountOpen
                                ? 'ring-2 ring-gray-900/15'
                                : 'hover:ring-2 hover:ring-gray-200'
                        }`}
                        title={`${auth.profile.fullName} — Account & Preferences`}
                    >
                        <UserAvatar
                            seed={auth.profile.avatarSeed}
                            fullName={auth.profile.fullName}
                            avatarUrl={auth.profile.avatarUrl}
                            size="md"
                        />
                    </button>

                    {isAccountOpen && (
                        <div
                            role="menu"
                            aria-label="Personal account menu"
                            className="absolute right-0 top-full z-50 mt-2 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white text-left shadow-floating animate-in fade-in zoom-in-95 duration-150"
                        >
                            {/* Identity Header */}
                            <div className="border-b border-[#F4F4F5] bg-[#FAFAFA]/80 px-3.5 py-3">
                                <div className="flex items-center gap-3">
                                    <UserAvatar
                                        seed={auth.profile.avatarSeed}
                                        fullName={auth.profile.fullName}
                                        avatarUrl={auth.profile.avatarUrl}
                                        size="lg"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                            <p className="truncate text-[13px] font-semibold text-[#09090B] leading-tight">
                                                {auth.profile.fullName}
                                            </p>
                                            <span className="shrink-0 rounded-md border border-zinc-200/80 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium capitalize text-zinc-700">
                                                {auth.role}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 truncate text-[11px] text-[#52525B] leading-tight">
                                            {auth.profile.roleTitle}
                                        </p>
                                        <p className="mt-0.5 truncate font-mono text-[10.5px] text-[#71717A] leading-tight">
                                            {auth.user.email}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Group 1: Account & Security */}
                            <div className="p-1.5">
                                <div className="px-2.5 pt-1 pb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                    Account
                                </div>

                                <Link
                                    href="/settings?tab=profile"
                                    role="menuitem"
                                    onClick={() => setIsAccountOpen(false)}
                                    className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
                                >
                                    <svg className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
                                    </svg>
                                    <span className="flex-1 truncate">Profile &amp; Preferences</span>
                                </Link>

                                <Link
                                    href="/settings?tab=notifications"
                                    role="menuitem"
                                    onClick={() => setIsAccountOpen(false)}
                                    className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
                                >
                                    <svg className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
                                    </svg>
                                    <span className="flex-1 truncate">Notification Dispatch</span>
                                    {unreadAlertsCount > 0 && (
                                        <span className="rounded-full bg-rose-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-600">
                                            {unreadAlertsCount}
                                        </span>
                                    )}
                                </Link>

                                <Link
                                    href="/settings?tab=security"
                                    role="menuitem"
                                    onClick={() => setIsAccountOpen(false)}
                                    className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
                                >
                                    <svg className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
                                    </svg>
                                    <span className="flex-1 truncate">Security &amp; API Keys</span>
                                    <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-700 border border-emerald-200/60">
                                        2FA
                                    </span>
                                </Link>
                            </div>

                            <div className="mx-2 border-t border-[#F4F4F5]" />

                            {/* Group 2: Quick Utilities & Support */}
                            <div className="p-1.5">
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                        setIsAccountOpen(false);
                                        searchInputRef.current?.focus();
                                    }}
                                    className="group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
                                >
                                    <svg className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
                                    </svg>
                                    <span className="flex-1 truncate">Quick Search</span>
                                    <kbd className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-mono text-[10px] text-gray-500">
                                        ⌘K
                                    </kbd>
                                </button>

                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                        setIsAccountOpen(false);
                                        openWelcomeGuide();
                                    }}
                                    className="group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
                                >
                                    <svg className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
                                    </svg>
                                    <span className="flex-1 truncate">Workspace Walkthrough</span>
                                </button>

                                <Link
                                    href="/help"
                                    role="menuitem"
                                    onClick={() => setIsAccountOpen(false)}
                                    className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
                                >
                                    <svg className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
                                    </svg>
                                    <span className="flex-1 truncate">Help &amp; Test Guide</span>
                                </Link>
                            </div>

                            {/* Footer: Sign Out */}
                            <div className="border-t border-[#F4F4F5] bg-[#FAFAFA]/50 p-1.5">
                                <form
                                    action={signoutAction}
                                    onSubmit={() => {
                                        clearClientCaches();
                                    }}
                                >
                                    <button
                                        type="submit"
                                        role="menuitem"
                                        className="group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#E11D48] transition-colors hover:bg-[#FFF1F2]"
                                    >
                                        <svg className="h-4 w-4 shrink-0 text-[#E11D48]/80 transition-colors group-hover:text-[#E11D48]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
                                        </svg>
                                        <span>Sign out</span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            </div>

            {/* Mobile Full-Width Search Input (visible < md) */}
            <div className="relative w-full md:hidden">
                <input
                    value={globalSearchQuery}
                    onChange={(e) => setGlobalSearchQuery(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-8 pr-9 text-xs text-gray-700 placeholder-gray-400 shadow-2xs transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-black"
                    placeholder={getSearchPlaceholder()}
                    type="text"
                />
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
                    <svg className="h-3.5 w-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                    </svg>
                </div>
                {globalSearchQuery && (
                    <button
                        type="button"
                        onClick={() => setGlobalSearchQuery('')}
                        className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-gray-400 hover:text-gray-600"
                        title="Clear search"
                    >
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                        </svg>
                    </button>
                )}
            </div>
        </header>
    );
}
