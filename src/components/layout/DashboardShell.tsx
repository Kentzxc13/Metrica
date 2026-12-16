"use client";

import React from "react";
import type { AuthUserContext } from "@/lib/auth/context";
import type { Company } from "@/types/company";
import { DashboardProvider, useDashboard } from "@/context/DashboardContext";
import { LeftSidebar } from "@/components/layout/LeftSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { AddCompanyModal } from "@/components/modals/AddCompanyModal";
import { WelcomeGuideModal } from "@/components/modals/WelcomeGuideModal";

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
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

  return (
    <div className="flex min-h-screen bg-[#f3f4f7] font-sans text-dashboard-textPrimary antialiased">
      {/* Integrated Left Navigation Sidebar */}
      <LeftSidebar />

      {/* Main Content Area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-3.5 px-4 pt-3.5 pb-8 md:px-6 lg:px-8">
          <TopBar />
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
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl border border-zinc-800 bg-black px-4 py-2.5 text-xs font-semibold text-white shadow-2xl">
          <span className="font-bold text-emerald-400">✓</span>
          <span>{actionToastMessage}</span>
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
