"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import { StartupProspect } from '@/types/screening';
import { StartupMemoModal } from '@/components/modals/StartupMemoModal';
import { AddProspectModal } from '@/components/modals/AddProspectModal';
import { CompanyAvatar } from '@/components/brand/CompanyAvatar';
import { SkeletonBone } from '@/components/SkeletonShimmer';
import { LiveStatusDot } from '@/components/LiveStatusDot';

export default function AiScreeningPage() {
    const {
        globalSearchQuery,
        setGlobalSearchQuery,
        showActionToast,
        bookmarkedStartupIds,
        toggleBookmarkStartup,
        screeningProspectsCache,
        setScreeningProspectsCache,
    } = useDashboard();

    const [startups, setStartups] = useState<StartupProspect[]>(
        () => screeningProspectsCache ?? []
    );
    const [isLoadingStartups, setIsLoadingStartups] = useState<boolean>(
        () => screeningProspectsCache === null
    );
    const [isAddProspectModalOpen, setIsAddProspectModalOpen] = useState<boolean>(false);
    const [screeningSectorFilter, setScreeningSectorFilter] = useState<string>('All Sectors');
    const [isSectorDropdownOpen, setIsSectorDropdownOpen] = useState<boolean>(false);
    const [selectedStartupMemo, setSelectedStartupMemo] = useState<StartupProspect | null>(null);

    useEffect(() => {
        let isMounted = true;
        const shouldShowSkeleton = screeningProspectsCache === null;

        const loadLiveProspects = async () => {
            const startedAt = Date.now();
            try {
                if (shouldShowSkeleton) setIsLoadingStartups(true);
                const res = await fetch('/api/evaluate', { cache: 'no-store' });
                if (res.ok) {
                    const data = await res.json();
                    const prospects: StartupProspect[] = Array.isArray(data.prospects)
                        ? data.prospects
                        : [];

                    if (shouldShowSkeleton) {
                        const elapsed = Date.now() - startedAt;
                        if (elapsed < 300) {
                            await new Promise((r) => setTimeout(r, 300 - elapsed));
                        }
                    }

                    if (isMounted) {
                        setStartups(prospects);
                        setScreeningProspectsCache(prospects);
                    }
                }
            } catch (err) {
                console.warn('Failed to load live prospects:', err);
            } finally {
                if (isMounted) setIsLoadingStartups(false);
            }
        };
        loadLiveProspects();
        return () => { isMounted = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Dynamic sectors derived straight from startup dataset
    const dynamicSectors = useMemo(() => {
        const unique = Array.from(new Set(startups.map(s => s.sector)));
        return ['All Sectors', ...unique];
    }, [startups]);

    const getSectorCount = (sector: string) => {
        if (sector === 'All Sectors') return startups.length;
        return startups.filter(s => s.sector === sector).length;
    };

    // Filter startups for AI Investment Screening (driven by Global Search & Sector Filter)
    const filteredStartups = startups.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(globalSearchQuery.toLowerCase()) ||
                              s.description.toLowerCase().includes(globalSearchQuery.toLowerCase()) ||
                              s.sector.toLowerCase().includes(globalSearchQuery.toLowerCase());
        const matchesSector = screeningSectorFilter === 'All Sectors' || s.sector === screeningSectorFilter;
        return matchesSearch && matchesSector;
    });

    return (
        <>
            {/* BEGIN: Header & Dynamic Controls */}
            <section className="flex flex-wrap items-center justify-between gap-4" data-purpose="header-greeting-controls">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center">
                        <span>AI Investment Screening</span>
                        <LiveStatusDot isLoading={isLoadingStartups} size={9} />
                    </h1>
                    <p className="text-xs text-gray-400 mt-0.5">Curated SaaS deal flow &amp; algorithmic diligence</p>
                </div>

                <div className="flex items-center gap-2.5">
                    {/* Dynamic Sector Filter Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setIsSectorDropdownOpen(!isSectorDropdownOpen)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-700 hover:text-black hover:bg-gray-50 shadow-2xs transition-colors cursor-pointer">
                            <span>{screeningSectorFilter} ({getSectorCount(screeningSectorFilter)})</span>
                            <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                            </svg>
                        </button>
                        {isSectorDropdownOpen && (
                            <div className="absolute top-full right-0 mt-1 z-30 bg-white border border-gray-200 rounded-xl shadow-floating p-1 min-w-[170px] animate-in fade-in zoom-in-95">
                                {dynamicSectors.map((sec) => (
                                    <button
                                        key={sec}
                                        onClick={() => {
                                            setScreeningSectorFilter(sec);
                                            setIsSectorDropdownOpen(false);
                                        }}
                                        className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg transition-colors ${
                                            screeningSectorFilter === sec ? 'bg-gray-100 font-semibold text-black' : 'text-gray-600 hover:bg-gray-50'
                                        }`}>
                                        <span>{sec}</span>
                                        <span className="text-[11px] text-gray-400 font-mono">({getSectorCount(sec)})</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Add Prospect Button (TC-04 & TC-05) */}
                    <button
                        onClick={() => setIsAddProspectModalOpen(true)}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-black transition-colors shadow-sm cursor-pointer"
                    >
                        <span className="text-sm font-bold leading-none">+</span>
                        <span>Add Prospect</span>
                    </button>
                </div>
            </section>

            {/* Grid of Deal Screening Rectangle Cards */}
            {isLoadingStartups && filteredStartups.length === 0 ? (
                <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Array.from({ length: 4 }).map((_, idx) => (
                        <div
                            key={`prospect-skel-${idx}`}
                            className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-card flex flex-col justify-between space-y-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <SkeletonBone width={40} height={40} borderRadius={12} />
                                    <div className="space-y-1.5">
                                        <div className="flex items-center gap-2">
                                            <SkeletonBone width={120} height={15} borderRadius={3} />
                                            <SkeletonBone width={70} height={18} borderRadius={4} />
                                        </div>
                                        <SkeletonBone width={80} height={11} borderRadius={2} />
                                    </div>
                                </div>
                                <SkeletonBone width={90} height={22} borderRadius={8} />
                            </div>

                            <div className="space-y-1.5 pt-1">
                                <SkeletonBone width="100%" height={12} borderRadius={3} />
                                <SkeletonBone width="80%" height={12} borderRadius={3} />
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border border-gray-100 rounded-xl bg-gray-50/70 p-2.5">
                                {Array.from({ length: 4 }).map((__, cIdx) => (
                                    <div key={cIdx} className="space-y-1">
                                        <SkeletonBone width={30} height={9} borderRadius={2} />
                                        <SkeletonBone width={50} height={14} borderRadius={3} />
                                    </div>
                                ))}
                            </div>

                            <div className="pt-2 flex items-center justify-between border-t border-gray-100">
                                <SkeletonBone width={110} height={12} borderRadius={3} />
                                <SkeletonBone width={85} height={28} borderRadius={8} />
                            </div>
                        </div>
                    ))}
                </section>
            ) : (

                <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredStartups.map((startup) => {
                        const isBookmarked = bookmarkedStartupIds.includes(startup.id);
                        const churnNum = parseFloat(startup.churnRate.replace(/[^0-9.]/g, '')) || 0;
                        const isHighChurn = startup.isChurnWarning || churnNum > 10;

                        return (
                            <div
                                key={startup.id}
                                className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-card flex flex-col justify-between hover:shadow-floating transition-shadow">
                            <div>
                                {/* Header: Monogram, Name, Sector & Verification Badge */}
                                <div className="flex flex-wrap items-start justify-between gap-2.5">
                                    <div className="flex items-center gap-3">
                                        <CompanyAvatar
                                            name={startup.name}
                                            initial={startup.initial}
                                            websiteDomain={startup.websiteDomain}
                                            logoUrl={startup.logoUrl}
                                            logoTone={startup.logoTone}
                                            size="lg"
                                        />
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h3 className="text-sm font-bold text-gray-900 tracking-tight">{startup.name}</h3>
                                                <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-md">
                                                    {startup.stage}
                                                </span>
                                                {startup.aiTier && (
                                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                                        startup.aiTier === 'Outperforming'
                                                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200/70'
                                                            : startup.aiTier === 'At Risk'
                                                            ? 'bg-rose-100 text-rose-800 border border-rose-200/70'
                                                            : 'bg-blue-100 text-blue-800 border border-blue-200/70'
                                                    }`}>
                                                        {startup.aiTier}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-[11px] font-medium text-gray-400">{startup.sector}</span>
                                        </div>
                                    </div>

                                    {/* Verification Badge */}
                                    <div className="flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-lg bg-gray-50 border border-gray-100 text-gray-700 flex-shrink-0">
                                        {startup.verification.type === 'Stripe Verified' ? (
                                            <>
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                <span className="text-gray-800 font-medium">Stripe Verified</span>
                                            </>
                                        ) : startup.verification.type === 'SEC 10-Q' ? (
                                            <>
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                                                <span className="text-gray-800 font-medium">SEC Filing</span>
                                            </>
                                        ) : (
                                            <>
                                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                                <span className="text-gray-700 font-medium">{startup.verification.type}</span>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Short Description */}
                                <p className="mt-3 text-xs text-gray-600 leading-relaxed">
                                    {startup.description}
                                </p>

                                {/* Financial Details Strip (TC-06 Data Visibility) */}
                                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-2 border border-gray-100 rounded-xl bg-gray-50/70 p-2.5">
                                    <div title={`ARR: ${startup.arr}`}>
                                        <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider block">ARR</span>
                                        <span className="font-mono font-bold text-gray-900 text-xs block mt-0.5">{startup.arr}</span>
                                    </div>
                                    <div title={`YoY Growth: ${startup.yoyGrowth}`}>
                                        <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider block">YoY Growth</span>
                                        <span className="font-mono font-bold text-emerald-600 text-xs block mt-0.5">{startup.yoyGrowth}</span>
                                    </div>
                                    <div title={`Churn Rate: ${startup.churnRate}`}>
                                        <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider block">Churn</span>
                                        <span className={`font-mono font-bold text-xs block mt-0.5 ${isHighChurn ? 'text-rose-600' : 'text-gray-900'}`}>
                                            {startup.churnRate}
                                        </span>
                                    </div>
                                    <div title={`Valuation: ${startup.valuation}`}>
                                        <span className="text-[10px] uppercase font-semibold text-gray-400 tracking-wider block">Valuation</span>
                                        <span className="font-mono font-bold text-gray-900 text-xs block mt-0.5">{startup.valuation}</span>
                                    </div>
                                </div>

                                {/* High Churn Warning Alert (TC-05) */}
                                {isHighChurn && (
                                    <div className="mt-2.5 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] flex items-center gap-2 animate-in fade-in">
                                        <span className="text-sm">⚠️</span>
                                        <div className="leading-tight">
                                            <span className="font-bold">High churn rate exceeds safe threshold (10%)</span>
                                        </div>
                                    </div>
                                )}

                                {/* AI Screening Diligence Memo Box */}
                                <div className="mt-3.5 bg-gray-50 border border-gray-100/90 rounded-xl p-3">
                                    <div className="flex items-center gap-1.5 mb-1.5">
                                        <svg className="w-3.5 h-3.5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path d="M13 10V3L4 14h7v7l9-11h-7z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                        </svg>
                                        <span className="text-[10px] uppercase font-semibold tracking-wider text-gray-500">AI Screening Memo</span>
                                        <span className="ml-auto text-[10px] text-gray-400 font-mono">{startup.verification.detail}</span>
                                    </div>
                                    <p className="text-xs text-gray-700 leading-relaxed italic">
                                        &ldquo;{startup.thesis}&rdquo;
                                    </p>
                                </div>
                            </div>

                            {/* Card Footer */}
                            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                                <button
                                    onClick={() => toggleBookmarkStartup(startup.id)}
                                    className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-xl transition-colors ${
                                        isBookmarked
                                            ? 'bg-black text-white'
                                            : 'text-gray-600 hover:text-black hover:bg-gray-100'
                                    }`}>
                                    <svg className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"></path>
                                    </svg>
                                    <span>{isBookmarked ? 'Saved' : 'Save Deal'}</span>
                                </button>

                                <button
                                    onClick={() => setSelectedStartupMemo(startup)}
                                    className="flex items-center gap-1 text-xs font-semibold text-gray-900 hover:text-gray-600 transition-colors">
                                    <span>View Full Memo</span>
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    );
                })}

                {filteredStartups.length === 0 && (
                    <div className="bg-white rounded-2xl p-12 border border-gray-200/80 text-center col-span-full">
                        <p className="text-sm font-semibold text-gray-900">No startups found</p>
                        <p className="text-xs text-gray-400 mt-1">Try adjusting your search query or choosing another sector filter.</p>
                        <button
                            onClick={() => {
                                setGlobalSearchQuery('');
                                setScreeningSectorFilter('All Sectors');
                            }}
                            className="mt-3 px-3.5 py-1.5 text-xs font-medium bg-white border border-gray-200 text-gray-700 hover:text-black hover:bg-gray-50 rounded-xl shadow-2xs transition-colors cursor-pointer">
                            Reset Filters
                        </button>
                    </div>
                )}
            </section>
            )}

            {/* Diligence Memo Modal */}
            <StartupMemoModal
                startup={selectedStartupMemo}
                onClose={() => setSelectedStartupMemo(null)}
                isBookmarked={selectedStartupMemo ? bookmarkedStartupIds.includes(selectedStartupMemo.id) : false}
                onToggleBookmark={toggleBookmarkStartup}
                onShowToast={showActionToast}
            />

            {/* Add Prospect Modal (TC-04 & TC-05) */}
            <AddProspectModal
                isOpen={isAddProspectModalOpen}
                onClose={() => setIsAddProspectModalOpen(false)}
                onProspectAdded={(newProspect) => {
                    const updated = [newProspect, ...startups];
                    setStartups(updated);
                    setScreeningProspectsCache(updated);
                }}
                onShowToast={showActionToast}
            />
        </>
    );
}
