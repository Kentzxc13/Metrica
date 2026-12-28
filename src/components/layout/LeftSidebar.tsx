"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDashboard } from "@/context/DashboardContext";
import { CompanyAvatar } from "@/components/brand/CompanyAvatar";

interface LeftSidebarProps {
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function LeftSidebar({
  isMobileOpen = false,
  onCloseMobile,
}: LeftSidebarProps = {}) {
  const pathname = usePathname();
  const {
    auth,
    selectedCompanyId,
    setSelectedCompanyId,
    currentCompany,
    companies,
    isCompaniesLoading,
    openAddCompanyModal,
    showActionToast,
  } = useDashboard();

  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState<boolean>(false);
  const [isFundMenuOpen, setIsFundMenuOpen] = useState<boolean>(false);

  const switcherRef = useRef<HTMLDivElement>(null);
  const fundMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(e.target as Node)
      ) {
        setIsWorkspaceOpen(false);
      }
      if (
        fundMenuRef.current &&
        !fundMenuRef.current.contains(e.target as Node)
      ) {
        setIsFundMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsWorkspaceOpen(false);
        setIsFundMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const isNavActive = (path: string) => {
    if (path === "/dashboard") return pathname === "/dashboard";
    if (path === "/ledger")
      return (
        pathname.startsWith("/ledger") || pathname.startsWith("/transactions")
      );
    return pathname.startsWith(path);
  };

  const getLinkClass = (path: string) => {
    return `group w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
      isNavActive(path)
        ? "bg-gray-100/90 text-gray-900 font-semibold"
        : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
    }`;
  };

  const getIconClass = (path: string) => {
    return `w-4 h-4 transition-colors ${
      isNavActive(path)
        ? "text-gray-900"
        : "text-gray-400 group-hover:text-gray-900"
    }`;
  };

  const workspaceInitials = auth.workspace.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "WS";

  return (
    <>
      {/* Mobile & Tablet Drawer Backdrop */}
      {isMobileOpen && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[1px] transition-opacity lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-[100dvh] w-[280px] max-w-[85vw] flex-shrink-0 select-none flex-col justify-between border-r border-gray-200/80 bg-white p-4 transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:w-64 lg:max-w-none lg:translate-x-0 lg:shadow-none ${
          isMobileOpen
            ? "translate-x-0 shadow-2xl"
            : "-translate-x-full pointer-events-none lg:pointer-events-auto"
        }`}
        data-purpose="sidebar-navigation"
      >
      {/* Top Segment: Workspace / Portfolio Company Switcher + Mobile Close */}
      <div className="flex-shrink-0 border-b border-gray-100/70 pb-3">
        <div className="mb-2.5 flex items-center justify-between lg:hidden">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Workspace Navigation
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-900"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M6 18L18 6M6 6l12 12"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
          </button>
        </div>
        <div ref={switcherRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setIsWorkspaceOpen((prev) => !prev);
              setIsFundMenuOpen(false);
            }}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-gray-100 bg-gray-50/80 p-2 text-left transition-colors hover:bg-gray-100/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            data-purpose="workspace-switcher"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {currentCompany ? (
                <CompanyAvatar
                  name={currentCompany.name}
                  initial={currentCompany.initial}
                  websiteDomain={currentCompany.websiteDomain}
                  logoUrl={currentCompany.logoUrl}
                  logoTone={currentCompany.logoTone}
                  size="md"
                />
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#09090B] font-mono text-xs font-semibold text-white">
                  {workspaceInitials}
                </div>
              )}
              <div className="flex min-w-0 flex-col text-left">
                <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-gray-400 leading-none mb-0.5">
                  {currentCompany ? currentCompany.type : auth.workspace.name}
                </span>
                <span className="truncate text-xs font-semibold text-gray-900 leading-tight">
                  {currentCompany
                    ? currentCompany.name
                    : isCompaniesLoading
                    ? "Loading portfolio..."
                    : "No companies yet"}
                </span>
              </div>
            </div>
            <svg
              className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 ${
                isWorkspaceOpen ? "rotate-180" : ""
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M19 9l-7 7-7-7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
          </button>

          {/* Dropdown Menu */}
          {isWorkspaceOpen && (
            <div className="absolute top-full right-0 left-0 z-50 mt-2 space-y-1 rounded-xl border border-gray-200 bg-white p-1.5 shadow-floating">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                {companies.length > 0 ? "Switch Company" : auth.workspace.name}
              </div>

              {companies.length > 0 ? (
                <div className="max-h-60 space-y-0.5 overflow-y-auto">
                  {companies.map((comp) => (
                    <button
                      type="button"
                      key={comp.id}
                      onClick={() => {
                        setSelectedCompanyId(comp.id);
                        setIsWorkspaceOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2 text-left transition-colors ${
                        currentCompany?.id === comp.id ||
                        selectedCompanyId === comp.id
                          ? "bg-gray-100 font-semibold text-gray-900"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <CompanyAvatar
                        name={comp.name}
                        initial={comp.initial}
                        websiteDomain={comp.websiteDomain}
                        logoUrl={comp.logoUrl}
                        logoTone={comp.logoTone}
                        size="sm"
                      />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-xs font-medium">
                          {comp.name}
                        </span>
                        <span className="truncate text-[10px] text-gray-400 tabular-nums">
                          {comp.revenue} • Churn {comp.churnRate}
                        </span>
                      </div>
                      {comp.highChurnWarning && (
                        <span
                          className="h-2 w-2 flex-shrink-0 rounded-full bg-rose-500"
                          title="High Churn Risk"
                        />
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="px-2 py-2 text-xs text-gray-500">
                  No portfolio companies added yet.
                </p>
              )}

              <div className="border-t border-gray-100 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsWorkspaceOpen(false);
                    onCloseMobile?.();
                    openAddCompanyModal();
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left text-xs font-medium text-[#09090B] transition-colors hover:bg-gray-50"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded border border-[#E4E4E7] bg-[#FAFAFA] font-mono text-xs">
                    +
                  </span>
                  <span>Add portfolio company</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Middle Segment: Navigation Menus */}
      <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto py-3 pr-0.5 text-[13px] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <div>
          <span className="px-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </span>
          <nav className="mt-2 space-y-1">
            <Link href="/dashboard" className={getLinkClass("/dashboard")}>
              <svg
                className={getIconClass("/dashboard")}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
              <span>Dashboard</span>
            </Link>

            <Link href="/comparison" className={getLinkClass("/comparison")}>
              <svg
                className={getIconClass("/comparison")}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span>Company Comparison</span>
            </Link>

            <Link
              href="/ai-screening"
              className={getLinkClass("/ai-screening")}
            >
              <svg
                className={getIconClass("/ai-screening")}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.286L13 21l-2.286-6.857L5 12l5.714-2.286L13 3z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span>AI Investment Screening</span>
            </Link>

            <Link href="/ledger" className={getLinkClass("/ledger")}>
              <svg
                className={getIconClass("/ledger")}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span>Event Ledger</span>
            </Link>
          </nav>
        </div>

        <div className="border-t border-gray-100 pt-1" />

        <div>
          <span className="px-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Portfolio Governance
          </span>
          <nav className="mt-2 space-y-1">
            <Link href="/captable" className={getLinkClass("/captable")}>
              <svg
                className={getIconClass("/captable")}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
                <path
                  d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span>Cap Table &amp; Ownership</span>
            </Link>

            <Link href="/governance" className={getLinkClass("/governance")}>
              <svg
                className={getIconClass("/governance")}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span>Board Governance</span>
            </Link>

            <Link
              href="/integrations"
              className={getLinkClass("/integrations")}
            >
              <svg
                className={getIconClass("/integrations")}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span>Data Pipelines &amp; APIs</span>
            </Link>
          </nav>
        </div>

        <div className="border-t border-gray-100 pt-1" />

        <div>
          <span className="px-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Settings
          </span>
          <nav className="mt-2 space-y-1">
            <Link href="/help" className={getLinkClass("/help")}>
              <svg
                className={getIconClass("/help")}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span>Help &amp; Test Guide</span>
            </Link>

            <Link href="/settings" className={getLinkClass("/settings")}>
              <svg
                className={getIconClass("/settings")}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
                <path
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span>System Settings</span>
            </Link>
          </nav>
        </div>
      </div>

      {/* Bottom Fund / Workspace Hub (Separated from Top-Right Personal Account Menu) */}
      <div
        ref={fundMenuRef}
        className="relative flex-shrink-0 border-t border-gray-100 pt-3"
        data-purpose="fund-workspace-hub"
      >
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={isFundMenuOpen}
          onClick={() => {
            setIsFundMenuOpen((prev) => !prev);
            setIsWorkspaceOpen(false);
          }}
          className={`flex w-full cursor-pointer items-center justify-between rounded-xl border p-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B] ${
            isFundMenuOpen
              ? "border-gray-300 bg-gray-100/90 shadow-inner"
              : "border-gray-100 bg-gray-50/70 hover:border-gray-200 hover:bg-gray-100/70"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#09090B] font-mono text-xs font-semibold text-white shadow-2xs">
              {workspaceInitials}
              <span
                className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
                title="Workspace telemetry live"
              />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-xs font-semibold leading-tight text-gray-900">
                {auth.workspace.name}
              </span>
              <span className="mt-0.5 truncate text-[11px] leading-tight text-gray-400">
                {companies.length}{" "}
                {companies.length === 1 ? "venture" : "ventures"} ·{" "}
                <span className="capitalize">{auth.role}</span>
              </span>
            </div>
          </div>
          <svg
            className="h-4 w-4 shrink-0 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M8 9l4-4 4 4m0 6l-4 4-4-4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
        </button>

        {isFundMenuOpen && (
          <div
            role="menu"
            aria-label="Fund workspace hub"
            className="absolute right-0 bottom-full left-0 z-50 mb-2 overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white shadow-floating animate-in fade-in zoom-in-95 duration-150"
          >
            {/* Active Fund Summary Header */}
            <div className="border-b border-[#F4F4F5] bg-[#FAFAFA]/80 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                  Fund Workspace
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/70 bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live
                </span>
              </div>

              <div className="mt-2 flex items-center gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#09090B] font-mono text-[11px] font-semibold text-white">
                  {workspaceInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-[#09090B] leading-tight">
                    {auth.workspace.name}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[10.5px] text-[#71717A] leading-tight">
                    {auth.workspace.slug}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                <div className="rounded-lg border border-[#E4E4E7]/80 bg-white px-2 py-1.5">
                  <p className="font-mono text-[9.5px] uppercase tracking-wider text-gray-400">
                    Portfolio
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#09090B] tabular-nums">
                    {companies.length}{" "}
                    {companies.length === 1 ? "venture" : "ventures"}
                  </p>
                </div>
                <div className="rounded-lg border border-[#E4E4E7]/80 bg-white px-2 py-1.5">
                  <p className="font-mono text-[9.5px] uppercase tracking-wider text-gray-400">
                    Access
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] font-semibold capitalize text-[#09090B]">
                    {auth.role}
                  </p>
                </div>
              </div>
            </div>

            {/* Fund Operations */}
            <div className="p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsFundMenuOpen(false);
                  openAddCompanyModal();
                }}
                className="group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
              >
                <svg
                  className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M12 4v16m8-8H4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
                <span className="truncate">Add Portfolio Company</span>
              </button>

              <Link
                href="/settings?tab=thresholds"
                role="menuitem"
                onClick={() => setIsFundMenuOpen(false)}
                className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
              >
                <svg
                  className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.75"
                  />
                </svg>
                <span className="truncate">Governance Thresholds</span>
              </Link>

              <Link
                href="/integrations"
                role="menuitem"
                onClick={() => setIsFundMenuOpen(false)}
                className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
              >
                <svg
                  className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.75"
                  />
                </svg>
                <span className="truncate">Data Pipelines &amp; APIs</span>
              </Link>

              <Link
                href="/governance"
                role="menuitem"
                onClick={() => setIsFundMenuOpen(false)}
                className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
              >
                <svg
                  className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.75"
                  />
                </svg>
                <span className="truncate">Board Governance</span>
              </Link>
            </div>

            {/* Footer Utilities */}
            <div className="border-t border-[#F4F4F5] bg-[#FAFAFA]/50 p-1.5">
              <Link
                href="/settings?tab=profile"
                role="menuitem"
                onClick={() => setIsFundMenuOpen(false)}
                className="group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
              >
                <svg
                  className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.75"
                  />
                </svg>
                <span className="truncate">Fund Profile &amp; Currency</span>
              </Link>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.clipboard) {
                    navigator.clipboard.writeText(auth.workspace.slug);
                  }
                  showActionToast(
                    `Workspace slug "${auth.workspace.slug}" copied.`
                  );
                  setIsFundMenuOpen(false);
                }}
                className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <svg
                    className="h-4 w-4 shrink-0 text-gray-400 transition-colors group-hover:text-[#09090B]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.75"
                    />
                  </svg>
                  <span className="truncate">Copy Workspace Slug</span>
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
      </aside>
    </>
  );
}
