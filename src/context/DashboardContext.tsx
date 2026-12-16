"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import type { Company, Transaction } from "@/types/company";
import type { SystemAlert, TeamMessage } from "@/types/alerts";
import type { CapTableHolding } from "@/types/captable";
import type { AuditLedgerEvent } from "@/types/ledger";
import type { StartupProspect } from "@/types/screening";
import type { BoardMeeting } from "@/types/governance";
import type { AuthUserContext } from "@/lib/auth/context";

export interface DashboardSummaryCache {
  metricDate: string;
  monthKey?: string;
  revenue: number;
  paymentCount: number;
  customerCount: number;
  churnCount: number;
  churnRate?: string;
  status: string;
  hasDelayedRollups?: boolean;
  delayedDates?: string[];
  revenueGrowth: number;
  paymentGrowth: number;
  customerGrowth: number;
  churnGrowth: number;
  conversionRate?: string;
  conversionGrowth?: number;
  monthlyHistory?: {
    monthKey: string;
    year: number;
    monthIndex: number;
    revenue: number;
    paymentCount: number;
    customerCount: number;
    churnCount: number;
    status: string;
  }[];
  history?: {
    metricDate: string;
    revenue: number;
    paymentCount: number;
    customerCount: number;
    churnCount: number;
    status: string;
  }[];
}
import { supabaseBrowser } from "@/lib/supabase-browser";
import {
  getTransactionsCacheKey,
  getWelcomeGuideStorageKey,
  purgeMetricaClientStorage,
  resolveCurrentCompany,
} from "@/context/dashboard-cache";

const ARIS_SEEDED_WORKSPACE_ID = "11111111-1111-4111-8111-111111111111";

const SEEDED_SYSTEM_ALERTS: SystemAlert[] = [
  {
    id: "alert-1",
    title: "Critical Churn Threshold Exceeded",
    message:
      "QuickBill SaaS churn reached 18.5% (target <5.0%). Unit economics remediation recommended.",
    time: "12m ago",
    type: "risk",
    isRead: false,
    tag: "High Priority",
    actionNav: "comparison",
    actionCompanyId: "quickbill",
  },
  {
    id: "alert-2",
    title: "Payment Failed: Smart Dunning Active",
    message:
      "Stripe webhook #evt_9412 failed (402 Card Expired) for Abram Bergson ($1,750/mo).",
    time: "2h ago",
    type: "error",
    isRead: false,
    tag: "Dunning",
    actionNav: "ledger",
  },
  {
    id: "alert-3",
    title: "Expansion MRR Milestone",
    message:
      "CloudNest Inc. added +$4,250 net expansion MRR today across 2 enterprise upgrade tiers.",
    time: "5h ago",
    type: "success",
    isRead: true,
    tag: "Expansion",
    actionNav: "dashboard",
  },
];

const SEEDED_TEAM_MESSAGES: TeamMessage[] = [
  {
    id: "msg-1",
    sender: "Elena Rostova",
    initials: "ER",
    role: "Investment Principal",
    subject: "AcquiredFlow Due Diligence",
    preview:
      "Cross-border treasury licenses look clean. What is their CAC payback timeline for Q4?",
    time: "24m ago",
    isRead: false,
  },
  {
    id: "msg-2",
    sender: "Ryan Korsgaard",
    initials: "RK",
    role: "CEO, CloudNest",
    subject: "Enterprise Tier License Expansion",
    preview:
      "Closed the 20-seat annual package with Madelyn Lubin. Stripe webhook telemetry confirmed.",
    time: "1h ago",
    isRead: false,
  },
  {
    id: "msg-3",
    sender: "Metrica Compliance Bot",
    initials: "CB",
    role: "Automated Audit Rail",
    subject: "Monthly Webhook Audit Export",
    preview:
      "Cryptographic SHA-256 event ledger archived for SOC2 Type II compliance record.",
    time: "Yesterday",
    isRead: true,
  },
];

interface DashboardContextType {
  auth: AuthUserContext;
  updateAuthProfile: (patch: {
    fullName?: string;
    roleTitle?: string;
    workspaceName?: string;
  }) => void;
  selectedCompanyId: string;
  setSelectedCompanyId: (id: string) => void;
  currentCompany: Company | null;
  companies: Company[];
  isCompaniesLoading: boolean;
  refreshCompanies: () => Promise<void>;
  addCompanyToState: (company: Company) => void;
  isAddCompanyModalOpen: boolean;
  openAddCompanyModal: () => void;
  closeAddCompanyModal: () => void;
  isWelcomeGuideOpen: boolean;
  openWelcomeGuide: () => void;
  dismissWelcomeGuide: () => void;
  clearClientCaches: () => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (query: string) => void;
  actionToastMessage: string | null;
  showActionToast: (msg: string) => void;
  alerts: SystemAlert[];
  unreadAlertsCount: number;
  markAllAlertsRead: (silent?: boolean) => void;
  dismissAlert: (id: string) => void;
  triggerNotification: (alert: {
    title: string;
    message: string;
    type?: "risk" | "error" | "success";
    tag?: string;
    actionNav?: string;
    actionCompanyId?: string;
  }) => void;
  updateCompanyHealth: (companyId: string, updates: Partial<Company>) => void;
  messages: TeamMessage[];
  unreadMessagesCount: number;
  markAllMessagesRead: (silent?: boolean) => void;
  markMessageRead: (id: string) => void;
  bookmarkedStartupIds: string[];
  toggleBookmarkStartup: (id: string) => void;
  transactions: Transaction[];
  isTransactionsLoading: boolean;
  addTransaction: (newTx: Transaction) => void;
  deleteTransaction: (id: string) => Promise<boolean>;
  refreshTransactions: () => Promise<void>;
  visitedPages: string[];
  isPageVisited: (pagePath: string) => boolean;
  markPageVisited: (pagePath: string) => void;
  dashboardSummaryCache: Record<string, DashboardSummaryCache>;
  setDashboardSummaryCache: (companyId: string, summary: DashboardSummaryCache) => void;
  capTableCache: CapTableHolding[] | null;
  setCapTableCache: (holdings: CapTableHolding[]) => void;
  ledgerCache: Record<string, AuditLedgerEvent[]>;
  setLedgerCache: (scopeKey: string, events: AuditLedgerEvent[]) => void;
  screeningProspectsCache: StartupProspect[] | null;
  setScreeningProspectsCache: (prospects: StartupProspect[]) => void;
  governanceMeetingsCache: BoardMeeting[] | null;
  setGovernanceMeetingsCache: (meetings: BoardMeeting[]) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(
  undefined
);

export function DashboardProvider({
  children,
  initialAuth,
  initialCompanies,
}: {
  children: React.ReactNode;
  initialAuth: AuthUserContext;
  initialCompanies?: Company[];
}) {
  const [auth, setAuth] = useState<AuthUserContext>(initialAuth);
  const isSeededWorkspace = auth.workspace.id === ARIS_SEEDED_WORKSPACE_ID;
  const hasInitialCompanies = initialCompanies !== undefined;

  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(() => {
    if (initialCompanies && initialCompanies.length > 0) {
      if (isSeededWorkspace) {
        const seededDefault = initialCompanies.find(
          (c) =>
            c.id.toLowerCase() === "cloudnest" ||
            c.name.toLowerCase().includes("cloudnest")
        );
        if (seededDefault) return seededDefault.id;
      }
      return initialCompanies[0].id;
    }
    return isSeededWorkspace ? "cloudnest" : "";
  });
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>("");
  const [actionToastMessage, setActionToastMessage] = useState<string | null>(
    null
  );
  const [alerts, setAlerts] = useState<SystemAlert[]>(
    isSeededWorkspace ? SEEDED_SYSTEM_ALERTS : []
  );
  const [messages, setMessages] = useState<TeamMessage[]>(
    isSeededWorkspace ? SEEDED_TEAM_MESSAGES : []
  );
  const [bookmarkedStartupIds, setBookmarkedStartupIds] = useState<string[]>(
    []
  );
  const [visitedPages, setVisitedPages] = useState<string[]>([]);
  const [dashboardSummaryCache, setDashboardSummaryCacheState] = useState<
    Record<string, DashboardSummaryCache>
  >({});
  const [capTableCache, setCapTableCacheState] = useState<
    CapTableHolding[] | null
  >(null);
  const [ledgerCache, setLedgerCacheState] = useState<
    Record<string, AuditLedgerEvent[]>
  >({});
  const [screeningProspectsCache, setScreeningProspectsCacheState] = useState<
    StartupProspect[] | null
  >(null);
  const [governanceMeetingsCache, setGovernanceMeetingsCacheState] = useState<
    BoardMeeting[] | null
  >(null);

  const [companies, setCompanies] = useState<Company[]>(initialCompanies ?? []);
  const [isCompaniesLoading, setIsCompaniesLoading] = useState<boolean>(
    !hasInitialCompanies
  );
  const hasLoadedCompaniesRef = useRef<boolean>(hasInitialCompanies);
  const loadedWorkspaceIdRef = useRef<string | null>(
    hasInitialCompanies ? initialAuth.workspace.id : null
  );
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isTransactionsLoading, setIsTransactionsLoading] =
    useState<boolean>(true);

  const [isAddCompanyModalOpen, setIsAddCompanyModalOpen] =
    useState<boolean>(false);
  const [isWelcomeGuideOpen, setIsWelcomeGuideOpen] = useState<boolean>(false);

  const txCacheKey = getTransactionsCacheKey(auth.user.id, auth.workspace.id);

  // Sync auth when server layout refreshes
  useEffect(() => {
    setAuth(initialAuth);
  }, [initialAuth]);

  // Purge any legacy/other-tenant localStorage cache on identity switch
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const lastUserKey = "metrica_active_user_id";
      const prevUserId = localStorage.getItem(lastUserKey);
      if (prevUserId && prevUserId !== auth.user.id) {
        purgeMetricaClientStorage(localStorage, { preserveWelcomeSeen: true });
      }
      // Always remove legacy unscoped key if present
      localStorage.removeItem("metrica_transactions_cache");
      localStorage.setItem(lastUserKey, auth.user.id);
    } catch {
      // Ignore storage access errors
    }
  }, [auth.user.id]);

  // Show one-time Welcome Instruction Modal on first arrival for non-seeded (brand-new) accounts
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isSeededWorkspace) return;
    try {
      const seenKey = getWelcomeGuideStorageKey(auth.user.id);
      const alreadySeen = localStorage.getItem(seenKey) === "true";
      const urlHasWelcome =
        new URLSearchParams(window.location.search).get("welcome") === "1";

      if (!alreadySeen || urlHasWelcome) {
        setIsWelcomeGuideOpen(true);
        if (urlHasWelcome) {
          const url = new URL(window.location.href);
          url.searchParams.delete("welcome");
          window.history.replaceState({}, "", url.pathname + url.search);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [auth.user.id, isSeededWorkspace]);

  const dismissWelcomeGuide = useCallback(() => {
    setIsWelcomeGuideOpen(false);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(getWelcomeGuideStorageKey(auth.user.id), "true");
      } catch {
        // Ignore storage errors
      }
    }
  }, [auth.user.id]);

  const openWelcomeGuide = useCallback(() => {
    setIsWelcomeGuideOpen(true);
  }, []);

  const clearClientCaches = useCallback(() => {
    setCompanies([]);
    setTransactions([]);
    setAlerts([]);
    setMessages([]);
    setDashboardSummaryCacheState({});
    setCapTableCacheState(null);
    setLedgerCacheState({});
    setScreeningProspectsCacheState(null);
    setGovernanceMeetingsCacheState(null);
    setVisitedPages([]);
    supabaseBrowser.removeAllChannels();
    if (typeof window !== "undefined") {
      try {
        purgeMetricaClientStorage(localStorage, { preserveWelcomeSeen: true });
        sessionStorage.clear();
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const updateAuthProfile = useCallback(
    (patch: {
      fullName?: string;
      roleTitle?: string;
      workspaceName?: string;
    }) => {
      setAuth((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          fullName: patch.fullName ?? prev.profile.fullName,
          roleTitle: patch.roleTitle ?? prev.profile.roleTitle,
        },
        workspace: {
          ...prev.workspace,
          name: patch.workspaceName ?? prev.workspace.name,
        },
      }));
    },
    []
  );

  const isPageVisited = useCallback(
    (pagePath: string) => visitedPages.includes(pagePath),
    [visitedPages]
  );

  const markPageVisited = useCallback((pagePath: string) => {
    setVisitedPages((prev) =>
      prev.includes(pagePath) ? prev : [...prev, pagePath]
    );
  }, []);

  const setDashboardSummaryCache = useCallback(
    (companyId: string, summary: DashboardSummaryCache) => {
      setDashboardSummaryCacheState((prev) => ({
        ...prev,
        [companyId]: summary,
      }));
    },
    []
  );

  const setCapTableCache = useCallback((holdings: CapTableHolding[]) => {
    setCapTableCacheState(holdings);
  }, []);

  const setLedgerCache = useCallback(
    (scopeKey: string, events: AuditLedgerEvent[]) => {
      setLedgerCacheState((prev) => ({
        ...prev,
        [scopeKey]: events,
      }));
    },
    []
  );

  const setScreeningProspectsCache = useCallback(
    (prospects: StartupProspect[]) => {
      setScreeningProspectsCacheState(prospects);
    },
    []
  );

  const setGovernanceMeetingsCache = useCallback(
    (meetings: BoardMeeting[]) => {
      setGovernanceMeetingsCacheState(meetings);
    },
    []
  );

  const showActionToast = useCallback((msg: string) => {
    setActionToastMessage(msg);
    setTimeout(() => setActionToastMessage(null), 3000);
  }, []);

  const refreshCompanies = useCallback(async () => {
    try {
      if (!hasLoadedCompaniesRef.current) {
        setIsCompaniesLoading(true);
      }
      const res = await fetch("/api/companies", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list: Company[] = Array.isArray(data.companies)
          ? data.companies
          : [];
        setCompanies(list);
        setSelectedCompanyId((prev) => {
          if (list.length === 0) return "";
          if (
            prev &&
            list.some(
              (c) =>
                c.id.toLowerCase() === prev.toLowerCase() ||
                c.name.toLowerCase().includes(prev.toLowerCase())
            )
          ) {
            return prev;
          }
          return list[0].id;
        });
      }
    } catch (err) {
      console.warn("Failed to load live companies:", err);
    } finally {
      hasLoadedCompaniesRef.current = true;
      setIsCompaniesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (
      hasLoadedCompaniesRef.current &&
      loadedWorkspaceIdRef.current === auth.workspace.id
    ) {
      return;
    }
    loadedWorkspaceIdRef.current = auth.workspace.id;
    refreshCompanies();
  }, [auth.workspace.id, refreshCompanies]);

  const addCompanyToState = useCallback(
    (company: Company) => {
      setCompanies((prev) => {
        if (prev.some((c) => c.id === company.id)) return prev;
        return [...prev, company];
      });
      setSelectedCompanyId(company.id);
      showActionToast(`${company.name} added to your portfolio.`);
    },
    [showActionToast]
  );

  const currentCompany = resolveCurrentCompany(companies, selectedCompanyId);

  const refreshTransactions = useCallback(async () => {
    if (!currentCompany) {
      setTransactions([]);
      setIsTransactionsLoading(false);
      return;
    }

    try {
      const url = `/api/payments?company_id=${encodeURIComponent(
        currentCompany.id
      )}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.transactions)) {
          setTransactions(data.transactions);
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem(
                txCacheKey,
                JSON.stringify(data.transactions)
              );
            } catch {
              // Ignore quota errors
            }
          }
        }
      }
    } catch (err) {
      console.warn("Background sync for transactions failed:", err);
    } finally {
      setIsTransactionsLoading(false);
    }
  }, [currentCompany, txCacheKey]);

  useEffect(() => {
    if (!currentCompany) {
      setTransactions([]);
      setIsTransactionsLoading(false);
      return;
    }

    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(txCacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTransactions(parsed);
            setIsTransactionsLoading(false);
          }
        }
      } catch {
        // Ignore parse errors
      }
    }

    refreshTransactions();
  }, [currentCompany, txCacheKey, refreshTransactions]);

  // RLS-enforced Realtime payment & metric rollup subscription (all users & workspaces)
  useEffect(() => {
    if (!currentCompany) return;
    const channel = supabaseBrowser
      .channel(`dashboard_payments_${auth.workspace.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "payments",
        },
        () => {
          refreshTransactions();
          refreshCompanies();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "metric_rollups",
        },
        () => {
          refreshCompanies();
        }
      )
      .subscribe();

    return () => {
      supabaseBrowser.removeChannel(channel);
    };
  }, [auth.workspace.id, currentCompany, refreshTransactions, refreshCompanies]);

  const triggerNotification = useCallback(
    (alertData: {
      title: string;
      message: string;
      type?: "risk" | "error" | "success";
      tag?: string;
      actionNav?: string;
      actionCompanyId?: string;
    }) => {
      const newAlert: SystemAlert = {
        id: `alert-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        title: alertData.title,
        message: alertData.message,
        time: "Just now",
        type: alertData.type || "risk",
        isRead: false,
        tag: alertData.tag || "High Priority",
        actionNav: alertData.actionNav,
        actionCompanyId: alertData.actionCompanyId,
      };
      setAlerts((prev) => [newAlert, ...prev]);
      showActionToast(`Alert: ${alertData.title}`);
    },
    [showActionToast]
  );

  const updateCompanyHealth = useCallback(
    (companyId: string, updates: Partial<Company>) => {
      setCompanies((prev) =>
        prev.map((c) => {
          const target = companyId.toLowerCase();
          if (
            c.id.toLowerCase() === target ||
            c.name.toLowerCase().includes(target)
          ) {
            const updated = { ...c, ...updates };
            if (updates.aiTier === "At Risk" && c.aiTier !== "At Risk") {
              triggerNotification({
                title: `Critical Alert: ${c.name} Dropped to At Risk`,
                message: `${c.name} churn surged to ${
                  updates.churnRate || c.churnRate || "16.4%"
                }. AI health tier downgraded to At Risk.`,
                type: "risk",
                tag: "Health Downgrade",
                actionNav: "comparison",
                actionCompanyId: c.id,
              });
            } else if (
              updates.aiTier === "Outperforming" &&
              c.aiTier === "At Risk"
            ) {
              triggerNotification({
                title: `Health Restored: ${c.name}`,
                message: `${c.name} unit economics stabilized. AI health tier restored to Outperforming.`,
                type: "success",
                tag: "Health Restored",
                actionNav: "comparison",
                actionCompanyId: c.id,
              });
            }
            return updated;
          }
          return c;
        })
      );
    },
    [triggerNotification]
  );

  const addTransaction = useCallback(
    (newTx: Transaction) => {
      setTransactions((prev) => {
        const exists = prev.some(
          (t) => t.code.toLowerCase() === newTx.code.toLowerCase()
        );
        const updated = exists
          ? prev.map((t) =>
              t.code.toLowerCase() === newTx.code.toLowerCase() ? newTx : t
            )
          : [newTx, ...prev];

        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(txCacheKey, JSON.stringify(updated));
          } catch {
            // Ignore quota errors
          }
        }
        return updated;
      });

      if (newTx.status === "Failed") {
        triggerNotification({
          title: "Payment Failed: Smart Dunning Active",
          message: `Payment #${newTx.code} for ${newTx.customer} (${newTx.amount}) failed.`,
          type: "error",
          tag: "Dunning",
          actionNav: "ledger",
        });
      }
    },
    [txCacheKey, triggerNotification]
  );

  const deleteTransaction = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        setTransactions((prev) => {
          const updated = prev.filter(
            (t) => t.id !== id && t.code !== id && t.code !== `#${id}`
          );
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem(txCacheKey, JSON.stringify(updated));
            } catch {
              // Ignore
            }
          }
          return updated;
        });

        const res = await fetch(`/api/payments?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        return res.ok;
      } catch (err) {
        console.warn("Failed to delete transaction from server:", err);
        return false;
      }
    },
    [txCacheKey]
  );

  const unreadAlertsCount = alerts.filter((a) => !a.isRead).length;
  const unreadMessagesCount = messages.filter((m) => !m.isRead).length;

  const markAllAlertsRead = (silent = false) => {
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
    if (!silent) showActionToast("All notifications marked as read.");
  };

  const markAllMessagesRead = (silent = false) => {
    setMessages((prev) => prev.map((m) => ({ ...m, isRead: true })));
    if (!silent) showActionToast("All messages marked as read.");
  };

  const dismissAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isRead: true } : a))
    );
  };

  const markMessageRead = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isRead: true } : m))
    );
  };

  const toggleBookmarkStartup = (id: string) => {
    if (bookmarkedStartupIds.includes(id)) {
      setBookmarkedStartupIds((prev) => prev.filter((item) => item !== id));
      showActionToast("Removed from deal pipeline.");
    } else {
      setBookmarkedStartupIds((prev) => [...prev, id]);
      showActionToast("Saved to deal pipeline.");
    }
  };

  return (
    <DashboardContext.Provider
      value={{
        auth,
        updateAuthProfile,
        selectedCompanyId,
        setSelectedCompanyId,
        currentCompany,
        companies,
        isCompaniesLoading,
        refreshCompanies,
        addCompanyToState,
        isAddCompanyModalOpen,
        openAddCompanyModal: () => setIsAddCompanyModalOpen(true),
        closeAddCompanyModal: () => setIsAddCompanyModalOpen(false),
        isWelcomeGuideOpen,
        openWelcomeGuide,
        dismissWelcomeGuide,
        clearClientCaches,
        globalSearchQuery,
        setGlobalSearchQuery,
        actionToastMessage,
        showActionToast,
        alerts,
        unreadAlertsCount,
        markAllAlertsRead,
        dismissAlert,
        triggerNotification,
        updateCompanyHealth,
        messages,
        unreadMessagesCount,
        markAllMessagesRead,
        markMessageRead,
        bookmarkedStartupIds,
        toggleBookmarkStartup,
        transactions,
        isTransactionsLoading,
        addTransaction,
        deleteTransaction,
        refreshTransactions,
        visitedPages,
        isPageVisited,
        markPageVisited,
        dashboardSummaryCache,
        setDashboardSummaryCache,
        capTableCache,
        setCapTableCache,
        ledgerCache,
        setLedgerCache,
        screeningProspectsCache,
        setScreeningProspectsCache,
        governanceMeetingsCache,
        setGovernanceMeetingsCache,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}
