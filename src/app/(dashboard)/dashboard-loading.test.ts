import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "..", "..");

test("Dashboard page has a single unified skeleton loading state without a duplicate early-return skeleton", () => {
  const pageSrc = fs.readFileSync(
    path.join(root, "app/(dashboard)/dashboard/page.tsx"),
    "utf8"
  );

  assert.ok(
    !/if\s*\(\s*isCompaniesLoading\s*\)\s*\{/.test(pageSrc),
    "dashboard/page.tsx must not have a separate early-return if (isCompaniesLoading) skeleton block"
  );

  const salesTrendSkeletonMatches = pageSrc.match(/<SalesTrendSkeleton\s*\/>/g) ?? [];
  assert.equal(
    salesTrendSkeletonMatches.length,
    1,
    "dashboard/page.tsx should render <SalesTrendSkeleton /> in exactly one place (inside the Sales Trend card)"
  );

  const revenueBreakdownSkeletonMatches =
    pageSrc.match(/<RevenueBreakdownSkeleton\s*\/>/g) ?? [];
  assert.equal(
    revenueBreakdownSkeletonMatches.length,
    1,
    "dashboard/page.tsx should render <RevenueBreakdownSkeleton /> in exactly one place"
  );
});

test("(dashboard)/layout.tsx hydrates initialCompanies into DashboardShell to prevent double-loading flashes", () => {
  const layoutSrc = fs.readFileSync(
    path.join(root, "app/(dashboard)/layout.tsx"),
    "utf8"
  );
  assert.ok(
    layoutSrc.includes("loadWorkspaceCompanies") &&
      layoutSrc.includes("initialCompanies={initialCompanies}"),
    "(dashboard)/layout.tsx must load workspace companies on the server and pass initialCompanies to DashboardShell"
  );
});
