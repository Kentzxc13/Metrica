import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('PinnedTelemetryStage pins only on desktop no-reduced-motion and uses contextSafe chapter jumping', () => {
  const src = fs.readFileSync(path.join(__dirname, 'PinnedTelemetryStage.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('id="telemetry"'));
  assert.ok(src.includes('#09090B') && src.includes('#111113') && src.includes('#27272A'));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'));
  assert.ok(src.includes('contextSafe'));
  assert.ok(src.includes('gsap.matchMedia()'));
  assert.ok(src.includes('(min-width: 1024px) and (prefers-reduced-motion: no-preference)'));
  assert.ok(src.includes('pin: true') && src.includes('scrub: 0.6') && src.includes('anticipatePin: 1'));
  assert.ok(src.includes('labelToScroll'));
  assert.ok(src.includes('autoAlpha'));
  assert.ok(!src.includes('overflow-hidden'), 'must not place overflow-hidden on pinned trigger or its wrapper');
  assert.ok(src.includes('[grid-area:1/1]'), 'desktop panel viewport must use CSS grid overlap so tallest panel sizes the card without overflow');
  assert.ok(!src.includes('text-[#71717A]'), 'dark surfaces must use >= 4.5:1 contrast ink (not #71717A on #09090B/#111113)');
  assert.ok(src.includes('sm:grid-cols-12'), 'ledger event rows must adapt for 375px mobile without col-span-2 overflow');
});
