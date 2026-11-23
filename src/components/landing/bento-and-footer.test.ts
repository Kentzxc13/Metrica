import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const dir = __dirname;

test('CapabilitiesBento uses ScrollTrigger.batch gated by gsap.matchMedia() and exposes capabilities + architecture anchors', () => {
  const src = fs.readFileSync(path.join(dir, 'CapabilitiesBento.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('id="capabilities"'));
  assert.ok(src.includes('id="architecture"'));
  assert.ok(src.includes('ScrollTrigger.batch('));
  assert.ok(src.includes('gsap.matchMedia()'));
  assert.ok(src.includes('prefers-reduced-motion: no-preference'));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'));
  assert.ok(!src.includes('bg-[#F4F4F5] px-3 py-1.5">\n          <span className="label-caps col-span-5 text-[#71717A]'), 'table header on #F4F4F5 must use >= 4.5:1 contrast ink');
});

test('ClosingCta and LandingFooter match spec dark palette, copy, contrast, and routes', () => {
  const cta = fs.readFileSync(path.join(dir, 'ClosingCta.tsx'), 'utf8');
  assert.ok(cta.includes('Every number, verified to the source.'));
  assert.ok(cta.includes('#09090B'));
  assert.ok(cta.includes('/dashboard') && cta.includes('/ai-screening'));
  assert.ok(cta.includes('gsap.matchMedia()'));

  const footer = fs.readFileSync(path.join(dir, 'LandingFooter.tsx'), 'utf8');
  assert.ok(footer.includes('<footer'));
  assert.ok(footer.includes('Venture Precision Design System'));
  assert.ok(!footer.includes('text-[#71717A]'), 'dark footer must not use low-contrast #71717A text on #09090B');
});
