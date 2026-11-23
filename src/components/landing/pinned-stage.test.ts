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
});
