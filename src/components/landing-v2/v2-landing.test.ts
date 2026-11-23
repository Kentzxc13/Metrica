import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  COCKPIT_KPI_CARDS,
  COCKPIT_MATRIX_SERIES,
  COCKPIT_NEEDLE_BARS,
  BENCHMARK_ROWS,
  SCREENING_DEALS,
  CAPTABLE_ROWS,
  AUDIT_LEDGER_ROWS,
  PIPELINE_ROWS,
  V2_PRINCIPLES,
} from './v2Data';

const v2Dir = __dirname;
const appDir = path.resolve(__dirname, '../../app');

test('v2Data mirrors authentic Metrica dashboard schemas without DashboardContext or @/data', () => {
  assert.deepEqual(
    COCKPIT_KPI_CARDS.map((k) => k.label),
    ['Total Revenue', 'Total Orders', 'New Customers', 'Conversion Rate']
  );
  assert.equal(COCKPIT_MATRIX_SERIES.Monthly.cols.length, 21);
  assert.equal(COCKPIT_NEEDLE_BARS.length, 11);
  assert.equal(BENCHMARK_ROWS.length, 4);
  assert.equal(SCREENING_DEALS.length, 2);
  assert.equal(CAPTABLE_ROWS.length, 3);
  assert.equal(AUDIT_LEDGER_ROWS.length, 3);
  assert.equal(PIPELINE_ROWS.length, 3);
  assert.equal(V2_PRINCIPLES.length, 3);

  const src = fs.readFileSync(path.join(v2Dir, 'v2Data.ts'), 'utf8');
  assert.ok(!src.includes('DashboardContext') && !src.includes('@/data'));
});

test('V2CockpitShowcase renders exact dashboard Matrix Cell-Block + 11-bar Needle Chart with GSAP', () => {
  const src = fs.readFileSync(path.join(v2Dir, 'V2CockpitShowcase.tsx'), 'utf8');
  assert.ok(src.includes('Sales Trend') && src.includes('Revenue Breakdown'));
  assert.ok(src.includes('Weekly') && src.includes('Monthly') && src.includes('Yearly'));
  assert.ok(src.includes('rounded-[1.5px]'), 'must use authentic square matrix cell blocks');
  assert.ok(src.includes('useGSAP(') && src.includes('scope:') && src.includes('contextSafe'));
  assert.ok(src.includes('gsap.matchMedia()'));
  assert.ok(!src.includes('DashboardContext') && !src.includes('DashboardShell'));
});

test('V2WorkspaceTour renders 100% authentic dashboard table headers and desktop-pinned ScrollTrigger', () => {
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
  assert.ok(src.includes('pin: true') && src.includes('scrub: 0.6'));
  assert.ok(src.includes('gsap.matchMedia()') && src.includes('labelToScroll'));
  assert.ok(!src.includes('overflow-hidden'), 'must not put overflow-hidden on pinned ancestor');
});

test('V2PipelinesGovernance, V2PrinciplesStrip, V2ClosingFooter, and /v2 page assemble cleanly with zero V1 section reuse', () => {
  const pipes = fs.readFileSync(path.join(v2Dir, 'V2PipelinesGovernance.tsx'), 'utf8');
  assert.ok(pipes.includes('Pipeline &amp; Venture') || pipes.includes('Pipeline & Venture'));
  assert.ok(pipes.includes('Quarterly Meeting Cadence Schedule'));
  assert.ok(pipes.includes('ScrollTrigger.batch('));

  const principles = fs.readFileSync(path.join(v2Dir, 'V2PrinciplesStrip.tsx'), 'utf8');
  assert.ok(principles.includes('V2_PRINCIPLES'));
  assert.equal(V2_PRINCIPLES[0].title, 'Truth at the Event Layer');

  const footer = fs.readFileSync(path.join(v2Dir, 'V2ClosingFooter.tsx'), 'utf8');
  assert.ok(footer.includes('MetricaLogo') && footer.includes('/dashboard'));

  const v2Page = fs.readFileSync(path.join(appDir, 'v2/page.tsx'), 'utf8');
  for (const section of [
    'OrbitalHero',
    'V2CockpitShowcase',
    'V2WorkspaceTour',
    'V2PipelinesGovernance',
    'V2PrinciplesStrip',
    'V2ClosingFooter',
    'VariantSwitcher',
  ]) {
    assert.ok(v2Page.includes(section), `/v2/page.tsx must render ${section}`);
  }
  assert.ok(!v2Page.includes('HeroSection') && !v2Page.includes('PinnedTelemetryStage') && !v2Page.includes('CapabilitiesBento'));
});
