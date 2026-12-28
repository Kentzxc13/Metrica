"use client";

import React, { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import type { AuthUserContext } from "@/lib/auth/context";
import type { Company } from "@/types/company";
import { DashboardProvider, useDashboard } from "@/context/DashboardContext";
import { LeftSidebar } from "@/components/layout/LeftSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { AddCompanyModal } from "@/components/modals/AddCompanyModal";
import { WelcomeGuideModal } from "@/components/modals/WelcomeGuideModal";

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const {
    auth,
    actionToastMessage,
    isAddCompanyModalOpen,
    openAddCompanyModal,
    closeAddCompanyModal,
    addCompanyToState,
    isWelcomeGuideOpen,
    dismissWelcomeGuide,
  } = useDashboard();

  const closeMobileNav = useCallback(() => {
    setIsMobileNavOpen(false);
  }, []);

  // Auto-close mobile navigation drawer whenever route changes
  useEffect(() => {
    setIsMobileNavOpen(false);
  }, [pathname]);

  // Lock background scroll & close on Escape / desktop breakpoint while drawer is open
  useEffect(() => {
    if (!isMobileNavOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileNavOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsMobileNavOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [isMobileNavOpen]);

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-[#f3f4f7] font-sans text-dashboard-textPrimary antialiased">
      {/* Integrated Left Navigation Sidebar (Sticky on lg+, Slide-Over Drawer on < lg) */}
      <LeftSidebar
        isMobileOpen={isMobileNavOpen}
        onCloseMobile={closeMobileNav}
      />

      {/* Main Content Area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-3.5 px-3.5 pt-3.5 pb-8 sm:px-5 md:px-6 lg:px-8">
          <TopBar onOpenMobileNav={() => setIsMobileNavOpen(true)} />
          <main
            className="flex min-w-0 flex-1 flex-col gap-5"
            data-purpose="main-dashboard-body"
          >
            {children}
          </main>
        </div>
      </div>

      {/* Global Add Portfolio Company Modal */}
      <AddCompanyModal
        isOpen={isAddCompanyModalOpen}
        onClose={closeAddCompanyModal}
        workspaceName={auth.workspace.name}
        onCreated={addCompanyToState}
      />

      {/* One-Time First-Run Instruction Modal */}
      <WelcomeGuideModal
        isOpen={isWelcomeGuideOpen}
        workspaceName={auth.workspace.name}
        onClose={dismissWelcomeGuide}
        onAddFirstCompany={openAddCompanyModal}
      />

      {/* Global Action Notification Toast */}
      {actionToastMessage && (
        <div className="fixed inset-x-4 bottom-4 z-50 flex items-center gap-2 rounded-xl border border-zinc-800 bg-black px-4 py-2.5 text-xs font-semibold text-white shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-md">
          <span className="shrink-0 font-bold text-emerald-400">✓</span>
          <span className="min-w-0 break-words">{actionToastMessage}</span>
        </div>
      )}
    </div>
  );
}

export function DashboardShell({
  children,
  initialAuth,
  initialCompanies,
}: {
  children: React.ReactNode;
  initialAuth: AuthUserContext;
  initialCompanies?: Company[];
}) {
  return (
    <DashboardProvider
      initialAuth={initialAuth}
      initialCompanies={initialCompanies}
    >
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </DashboardProvider>
  );
}
