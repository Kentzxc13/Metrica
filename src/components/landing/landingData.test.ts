import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  NAV_ANCHORS,
  HERO_KPIS,
  HERO_NEEDLE_BARS,
  HERO_TICKER_ROWS,
  PROOF_METRICS,
  TELEMETRY_CHAPTERS,
  CHAPTER_VISUAL_DATA,
  BENTO_CAPABILITIES,
  FOOTER_LINKS,
} from './landingData';

test('src/lib/gsap.ts is a client module registering useGSAP and ScrollTrigger once', () => {
  const gsapHelper = fs.readFileSync(path.resolve(__dirname, '../../lib/gsap.ts'), 'utf8');
  assert.ok(gsapHelper.trimStart().startsWith('"use client"') || gsapHelper.trimStart().startsWith("'use client'"));
  assert.ok(gsapHelper.includes('gsap.registerPlugin(useGSAP, ScrollTrigger)'));
});

test('landingData exports complete spec-accurate datasets', () => {
  assert.deepEqual(NAV_ANCHORS.map((a) => a.href), ['#telemetry', '#capabilities', '#architecture']);
  assert.equal(HERO_KPIS.length, 3);
  assert.deepEqual(HERO_KPIS.map((k) => k.value), ['$48.2M', '124.6%', '0.82x']);
  assert.equal(HERO_NEEDLE_BARS.length, 12);
  assert.equal(HERO_TICKER_ROWS.length, 3);

  assert.equal(PROOF_METRICS.length, 4);
  assert.deepEqual(PROOF_METRICS.map((m) => m.staticDisplay), ['$4.2B+', '124.6%', '< 40ms', '100%']);

  assert.equal(TELEMETRY_CHAPTERS.length, 4);
  assert.deepEqual(TELEMETRY_CHAPTERS.map((c) => c.href), ['/dashboard', '/ai-screening', '/captable', '/governance']);
  assert.deepEqual(TELEMETRY_CHAPTERS.map((c) => c.visualKind), ['telemetry', 'screening', 'captable', 'governance']);

  assert.equal(CHAPTER_VISUAL_DATA.capTableSlices.reduce((acc, s) => acc + s.pct, 0), 100);
  assert.equal(CHAPTER_VISUAL_DATA.ledgerEvents.length, 4);

  assert.equal(BENTO_CAPABILITIES.length, 4);
  assert.deepEqual(BENTO_CAPABILITIES.filter((b) => b.href).map((b) => b.href), ['/integrations', '/comparison', '/ledger']);
  assert.equal(FOOTER_LINKS.length, 6);
});

test('landingData has zero DashboardContext or @/data imports', () => {
  const src = fs.readFileSync(path.resolve(__dirname, 'landingData.ts'), 'utf8');
  assert.ok(!src.includes('DashboardContext'));
  assert.ok(!src.includes('@/data'));
});
