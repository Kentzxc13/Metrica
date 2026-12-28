import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(rootDir, relPath), "utf8");
}

test("Root layout defines viewport-fit cover and prevents accidental horizontal overflow", () => {
  const layout = readSrc("src/app/layout.tsx");
  assert.ok(layout.includes("export const viewport"), "layout.tsx must export viewport config");
  assert.ok(layout.includes('viewportFit: "cover"'), "viewport must enable viewportFit: cover");
  assert.ok(layout.includes("overflow-x-clip"), "body must prevent horizontal overflow");
});

test("LeftSidebar collapses into slide-over drawer below lg and stays sticky on desktop", () => {
  const sidebar = readSrc("src/components/layout/LeftSidebar.tsx");
  assert.ok(
    sidebar.includes("-translate-x-full") && sidebar.includes("lg:translate-x-0"),
    "LeftSidebar must slide off-canvas below lg and stay visible at lg+"
  );
  assert.ok(
    sidebar.includes('aria-label="Close navigation menu"'),
    "Mobile drawer must provide an accessible close button"
  );

  const topbar = readSrc("src/components/layout/TopBar.tsx");
  assert.ok(
    topbar.includes('aria-label="Open navigation menu"') && topbar.includes("lg:hidden"),
    "TopBar must provide a mobile/tablet hamburger button below lg"
  );
  assert.ok(
    topbar.includes("fixed inset-x-3.5"),
    "TopBar popovers must clamp cleanly inside mobile viewport widths"
  );

  const shell = readSrc("src/components/layout/DashboardShell.tsx");
  assert.ok(
    shell.includes("isMobileNavOpen") && shell.includes("onOpenMobileNav"),
    "DashboardShell must wire mobile drawer state between TopBar and LeftSidebar"
  );
});

test("Dense data tables and matrix charts enforce horizontal scroll containers on small viewports", () => {
  const dash = readSrc("src/app/(dashboard)/dashboard/page.tsx");
  assert.ok(dash.includes("min-w-[580px]"), "Dashboard Sales Trend matrix must scroll cleanly below 580px");
  assert.ok(dash.includes("min-w-[780px]"), "Dashboard Recent Events table must preserve readable column widths");

  const cockpit = readSrc("src/components/landing/V2CockpitShowcase.tsx");
  assert.ok(cockpit.includes("min-w-[540px]"), "Landing Sales Trend matrix must scroll cleanly on mobile");

  for (const rel of [
    "src/app/(dashboard)/captable/page.tsx",
    "src/app/(dashboard)/comparison/page.tsx",
    "src/app/(dashboard)/ledger/page.tsx",
    "src/app/(dashboard)/integrations/page.tsx",
  ]) {
    const src = readSrc(rel);
    assert.ok(/min-w-\[\d+px\]/.test(src), `${rel} table must set a readable min-w inside overflow-x-auto`);
  }
});
