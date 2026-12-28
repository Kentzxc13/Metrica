import React from "react";
import Link from "next/link";
import { MetricaLogo } from "@/components/brand/BrandMarks";

interface AuthSplitShellProps {
  mode: "login" | "signup";
  children: React.ReactNode;
}

const MATRIX_HEIGHTS = [2, 4, 5, 3, 2, 3, 4, 2, 3, 5, 6] as const;
const MATRIX_ROWS = [5, 4, 3, 2, 1, 0] as const;

const VALUE_PILLARS = [
  {
    title: "Live revenue",
    description: "Updates as payments land",
  },
  {
    title: "Early alerts",
    description: "Spot churn before board day",
  },
  {
    title: "Clean ownership",
    description: "Cap tables stay accurate",
  },
] as const;

function getMatrixCellClass(col: number, row: number): string {
  if (col === 10 && row === 5) {
    return "bg-[#10B981]";
  }
  const height = MATRIX_HEIGHTS[col];
  if (row < height) {
    if (row === height - 1) return "bg-[#FAFAFA]";
    if (row === height - 2) return "bg-[#71717A]";
    return "bg-[#27272A]";
  }
  return "border border-[#1F1F23] bg-[#141417]";
}

export function AuthSplitShell({ mode, children }: AuthSplitShellProps) {
  const isLogin = mode === "login";

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#FAFAFA] text-[#09090B] selection:bg-[#09090B] selection:text-white">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
        {/* Left: Quiet Form Surface */}
        <div className="flex min-w-0 flex-col justify-between bg-white px-5 py-6 sm:px-12 sm:py-8 lg:col-span-6 lg:border-r lg:border-[#E4E4E7]">
          <header className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              <MetricaLogo className="h-7 w-7 shrink-0" />
              <span className="text-sm font-semibold tracking-[-0.02em] text-[#09090B]">
                Metrica
              </span>
            </Link>
            <Link
              href="/"
              className="rounded text-xs font-medium text-[#71717A] transition-colors hover:text-[#09090B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#09090B]"
            >
              Back to home
            </Link>
          </header>

          <main className="mx-auto my-10 w-full max-w-[380px]">{children}</main>

          <footer className="flex items-center justify-between border-t border-[#F4F4F5] pt-4 text-xs text-[#71717A]">
            <span>
              {isLogin ? "Private workspace" : "Private fund workspace"}
            </span>
            <span>Metrica</span>
          </footer>
        </div>

        {/* Right: Obsidian Matrix Art + Editorial Brand Statement */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#09090B] px-10 py-10 text-white lg:col-span-6 lg:flex xl:px-14">
          <div className="flex items-center justify-between text-xs text-[#71717A]">
            <span>Metrica</span>
            <span>Portfolio intelligence</span>
          </div>

          <div className="my-10 flex flex-col items-start">
            {/* Sculptural Metrica M-Matrix Motif */}
            <div
              aria-hidden="true"
              className="mb-10 grid grid-cols-11 gap-2"
            >
              {MATRIX_ROWS.map((row) =>
                MATRIX_HEIGHTS.map((_, col) => (
                  <span
                    key={`${row}-${col}`}
                    className={`block h-6 w-6 rounded-[4px] ${getMatrixCellClass(col, row)}`}
                  />
                ))
              )}
            </div>

            <h2 className="max-w-md text-[32px] font-semibold leading-[38px] tracking-[-0.035em] text-white">
              Clarity for every company you back.
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-[#A1A1AA]">
              One quiet place for revenue, customer retention, and ownership —
              always current, never buried in spreadsheets.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-[#27272A] pt-5 text-xs">
            {VALUE_PILLARS.map((pillar) => (
              <div key={pillar.title}>
                <p className="font-medium text-white">{pillar.title}</p>
                <p className="mt-1 text-[#71717A]">{pillar.description}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
