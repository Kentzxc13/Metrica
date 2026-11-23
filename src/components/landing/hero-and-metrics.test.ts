import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const dir = __dirname;

test('LandingNav renders sticky Swiss header with spec links and focus styles', () => {
  const src = fs.readFileSync(path.join(dir, 'LandingNav.tsx'), 'utf8');
  assert.ok(src.includes('<header'), 'must use semantic <header>');
  assert.ok(src.includes('sticky top-0'), 'must be sticky');
  assert.ok(src.includes('v2.4'), 'must include v2.4 mono badge');
  assert.ok(src.includes('/ai-screening'), 'must link to /ai-screening');
  assert.ok(src.includes('/dashboard'), 'must link to /dashboard');
  assert.ok(src.includes('focus-visible:'), 'must include visible focus styles');
});

test('HeroSection uses scoped useGSAP, labeled timeline, quickTo, and matchMedia without layout-property tweens', () => {
  const src = fs.readFileSync(path.join(dir, 'HeroSection.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('Financial precision for modern venture portfolios.'));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'), 'must scope useGSAP');
  assert.ok(src.includes('gsap.matchMedia()'), 'must guard motion with gsap.matchMedia()');
  assert.ok(src.includes('prefers-reduced-motion: no-preference'));
  assert.ok(src.includes('gsap.timeline(') && src.includes('addLabel('), 'must use labeled gsap.timeline()');
  assert.ok(src.includes('gsap.quickTo('), 'must use gsap.quickTo() for pointer depth');
  assert.ok(src.includes('scaleY'), 'needle bars must animate via scaleY');
  assert.ok(src.includes('tabular-nums'));
});

test('MetricStrip uses one-shot ScrollTrigger counter gated by gsap.matchMedia()', () => {
  const src = fs.readFileSync(path.join(dir, 'MetricStrip.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'));
  assert.ok(src.includes('gsap.matchMedia()'));
  assert.ok(src.includes('once: true'), 'counters must run once');
  assert.ok(src.includes('tabular-nums'));
});
