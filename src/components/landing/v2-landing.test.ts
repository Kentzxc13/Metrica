import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  COCKPIT_KPI_CARDS,
  COCKPIT_MATRIX_SERIES,
  COCKPIT_NEEDLE_BARS,
  TELEMETRY_RIBBON_ITEMS,
  BENCHMARK_ROWS,
  SCREENING_DEALS,
  CAPTABLE_ROWS,
  AUDIT_LEDGER_ROWS,
  PIPELINE_ROWS,
  V2_PRINCIPLES,
} from './v2Data';

const v2Dir = __dirname;
const appDir = path.resolve(__dirname, '../../app');

test('v2Data mirrors authentic Metrica dashboard schemas without exposing internal webhook endpoints or secrets', () => {
  assert.deepEqual(
    COCKPIT_KPI_CARDS.map((k) => k.label),
    ['Total Revenue', 'Total Orders', 'New Customers', 'Conversion Rate']
  );
  assert.equal(COCKPIT_MATRIX_SERIES.Monthly.cols.length, 36);
  assert.equal(COCKPIT_NEEDLE_BARS.length, 11);
  assert.ok(TELEMETRY_RIBBON_ITEMS.length >= 6);
  assert.equal(BENCHMARK_ROWS.length, 4);
  assert.equal(SCREENING_DEALS.length, 2);
  assert.equal(CAPTABLE_ROWS.length, 4);
  assert.equal(AUDIT_LEDGER_ROWS.length, 4);
  assert.equal(PIPELINE_ROWS.length, 3);
  assert.equal(V2_PRINCIPLES.length, 3);

  const src = fs.readFileSync(path.join(v2Dir, 'v2Data.ts'), 'utf8');
  assert.ok(!src.includes('DashboardContext') && !src.includes('@/data'));
  assert.ok(!src.includes('/api/webhooks'), 'public landing data must not expose internal webhook URLs');
  assert.ok(!src.includes('whsec_'), 'public landing data must not expose webhook signing secret prefixes');
});

test('V2CockpitShowcase centers heading cleanly and renders dense 36-col Matrix Cell-Block + grounded Needle Chart with rolling digits and tooltips', () => {
  const src = fs.readFileSync(path.join(v2Dir, 'V2CockpitShowcase.tsx'), 'utf8');
  assert.ok(src.includes('Sales Trend') && src.includes('Revenue Breakdown'));
  assert.ok(src.includes('repeat(36, minmax(0, 1fr))'), 'must use dense 36-col micro-cell matrix matching /dashboard');
  assert.ok(!src.includes('Open Live Workspace'), 'redundant floating cockpit header button must be removed');
  assert.ok(src.includes('RollingNumber'), 'must use GSAP RollingNumber odometer digits');
  assert.ok(src.includes('Total Users') && src.includes('Existing User') && src.includes('New User'), 'matrix hover tooltip must match /dashboard');
  assert.ok(src.includes('border-l border-dashed border-gray-400') && src.includes('ring-2 ring-white'), 'matrix hover must render /dashboard vertical guideline and focal tracking dot');
  assert.ok(!src.includes('bg-[#059669]'), 'matrix and needle hover colors must stay monochrome zinc/black like /dashboard');
  assert.ok(src.includes('hoveredNeedle') && src.includes('Telemetry') && src.includes('Base MRR'), 'revenue breakdown needle hover tooltip must match /dashboard');
  assert.ok(src.includes('useGSAP(') && src.includes('scope:') && src.includes('contextSafe'));
  assert.ok(src.includes('gsap.matchMedia()'));
  assert.ok(!src.includes('DashboardContext') && !src.includes('DashboardShell'));

  const rolling = fs.readFileSync(path.join(v2Dir, 'RollingNumber.tsx'), 'utf8');
  assert.ok(rolling.includes('yPercent') && rolling.includes('gsap.matchMedia()'));
  assert.ok(rolling.includes('h-[11.5em]') && rolling.includes('inline-block h-[1.15em]'), 'digit reel must have explicit 10x slot height inside non-stretching inline-block');
  assert.ok(rolling.includes('prevDigitsRef'), 'rolling digits must track previous slot digits for bidirectional up/down rolling');
});

test('V2WorkspaceTour renders standalone single-layer dashboard cards with integrated vertical rail and authentic headers', () => {
  const src = fs.readFileSync(path.join(v2Dir, 'V2WorkspaceTour.tsx'), 'utf8');
  for (const exactHeader of [
    'MRR (Revenue)',
    'Churn Rate',
    'LTV : CAC',
    'AI Screening Memo',
    'Venture &amp; Sector',
    'Stage &amp; Share Class',
    'Timestamp (UTC)',
    'Event Code &amp; Name',
    'Customer &amp; Workspace',
  ]) {
    assert.ok(src.includes(exactHeader), `V2WorkspaceTour missing real dashboard header: ${exactHeader}`);
  }
  assert.ok(src.includes('bg-white text-[#09090B]'), 'V2WorkspaceTour must use crisp white editorial canvas');
  assert.ok(src.includes('bg-white p-5 text-gray-900'), 'workspace cards must remain crisp authentic light-mode dashboard tables');
  assert.ok(src.includes('v2-tour-rail-fill'), 'must use integrated vertical progress rail');
  assert.ok(!src.includes('bg-[#f3f4f7] p-5'), 'must not nest white cards inside an outer gray container card');
  assert.ok(src.includes('motion-safe:sticky motion-safe:top-0') && !src.includes('pin: true'), 'must use zero-jump native CSS sticky with GSAP ScrollTrigger instead of pin: true');
  assert.ok(src.includes('ScrollTrigger.create(') && src.includes('invalidateOnRefresh: true'));
  assert.ok(src.includes('(activeIndex + 1) / TOUR_STEPS.length') && src.includes('transformOrigin: "top center"'), 'vertical rail must step discretely 1/4 -> 2/4 -> 3/4 -> 4/4 from top');
  assert.ok(src.includes('gsap.matchMedia()') && src.includes('useGSAP(') && src.includes('scope:'));
  assert.ok(!src.includes('Open Comparison') && !src.includes('Open Cap Table') && !src.includes('Open Event Ledger'), 'preview workspace cards must not render unnecessary Open links');
  assert.ok(!src.includes('overflow-hidden'), 'must not put overflow-hidden on sticky ancestor');
});

test('V2PipelinesGovernance, V2PrinciplesStrip, V2ClosingFooter, V2TelemetryRibbon, and root / page assemble cleanly', () => {
  const pipes = fs.readFileSync(path.join(v2Dir, 'V2PipelinesGovernance.tsx'), 'utf8');
  assert.ok(pipes.includes('Security &amp; Verification'), 'must show security posture instead of internal endpoints');
  assert.ok(!pipes.includes('whsec_') && !pipes.includes('/api/webhooks'));
  assert.ok(!pipes.includes('Inspect APIs') && !pipes.includes('Open Boardroom'), 'preview pipeline/governance cards must not render unnecessary header links');
  assert.ok(pipes.includes('Quarterly Meeting Cadence Schedule'));
  assert.ok(pipes.includes('setSelectedIdx') && pipes.includes('activeMilestone.agenda'), 'all 3 company cadence cards must be interactive');
  assert.ok(pipes.includes('ScrollTrigger.batch('));

  const principles = fs.readFileSync(path.join(v2Dir, 'V2PrinciplesStrip.tsx'), 'utf8');
  assert.ok(principles.includes('V2_PRINCIPLES'));
  assert.equal(V2_PRINCIPLES[0].title, 'Truth at the Event Layer');

  const footer = fs.readFileSync(path.join(v2Dir, 'V2ClosingFooter.tsx'), 'utf8');
  assert.ok(footer.includes('MetricaLogo') && footer.includes('/dashboard'));
  assert.ok(footer.includes('sm:flex-row') && footer.includes('whitespace-nowrap'), 'closing CTAs must align horizontally side-by-side');

  const ribbon = fs.readFileSync(path.join(v2Dir, 'V2TelemetryRibbon.tsx'), 'utf8');
  assert.ok(ribbon.includes('v2-ribbon-track') && ribbon.includes('gsap.matchMedia()'));

  const rootPage = fs.readFileSync(path.join(appDir, 'page.tsx'), 'utf8');
  for (const section of [
    'OrbitalHero',
    'V2CockpitShowcase',
    'V2TelemetryRibbon',
    'V2WorkspaceTour',
    'V2PipelinesGovernance',
    'V2PrinciplesStrip',
    'V2ClosingFooter',
  ]) {
    assert.ok(rootPage.includes(section), `src/app/page.tsx must render ${section}`);
  }
  assert.ok(!rootPage.includes('VariantSwitcher') && !rootPage.includes('HeroSection') && !rootPage.includes('PinnedTelemetryStage') && !rootPage.includes('CapabilitiesBento'));
});
