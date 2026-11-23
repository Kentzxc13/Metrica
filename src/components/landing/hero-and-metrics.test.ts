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
  assert.ok(!src.includes('ref={previewScrollRef} className="hero-preview'), 'previewScrollRef and .hero-preview must be separate wrappers so ScrollTrigger and entrance timeline do not fight on y');
  assert.ok(src.includes('"badge+=0.06"') || src.includes('"badge+=0.05"'), 'headline label must overlap badge instead of waiting for badge tween to finish');
  assert.ok(src.includes('hidden sm:block'), 'mobile ticker table must avoid 12-col col-span-2 text collisions on 375px screens');
});

test('MetricStrip uses one-shot ScrollTrigger counter gated by gsap.matchMedia() and non-overlapping 1px dividers', () => {
  const src = fs.readFileSync(path.join(dir, 'MetricStrip.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'));
  assert.ok(src.includes('gsap.matchMedia()'));
  assert.ok(src.includes('once: true'), 'counters must run once');
  assert.ok(src.includes('tabular-nums'));
  assert.ok(!src.includes('divide-x') && !src.includes('odd:pr-4'), 'must use explicit non-overlapping 1px cell borders and symmetric lg padding');
});
