import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ORBITAL_NAV_LINKS,
  ORBITAL_BADGES,
  ORBITAL_STACK_CARDS,
  ORBITAL_TRUST_LOGOS,
} from './orbitalData';

const landingDir = __dirname;
const appDir = path.resolve(__dirname, '../../app');

test('orbitalData defines 8 balanced orbital badges, 3 Metrica matrix-cell cards, and trust logos', () => {
  assert.equal(ORBITAL_NAV_LINKS.length, 5);
  assert.equal(ORBITAL_BADGES.length, 8);
  assert.equal(ORBITAL_BADGES.filter((b) => b.side === 'left').length, 4);
  assert.equal(ORBITAL_BADGES.filter((b) => b.side === 'right').length, 4);

  assert.equal(ORBITAL_STACK_CARDS.length, 3);
  assert.ok(ORBITAL_STACK_CARDS[0].entity.includes('CloudNest'));
  assert.equal(ORBITAL_STACK_CARDS[0].matrixCols?.length, 8);
  assert.ok(ORBITAL_STACK_CARDS[1].entity.includes('Elena Rostova'));
  assert.ok(ORBITAL_STACK_CARDS[2].meta.includes('#evt_9412'));

  assert.ok(ORBITAL_TRUST_LOGOS.length >= 7);
});

test('OrbitalHero implements Living Orbital Telemetry GSAP patterns safely with matrix cell blocks', () => {
  const src = fs.readFileSync(path.join(landingDir, 'OrbitalHero.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'), 'must scope useGSAP');
  assert.ok(src.includes('contextSafe'), 'card cycling must use contextSafe');
  assert.ok(src.includes('gsap.matchMedia()'), 'must guard animations with gsap.matchMedia()');
  assert.ok(src.includes('prefers-reduced-motion: no-preference'));
  assert.ok(src.includes('gsap.timeline('), 'must use gsap.timeline() for hero entrance');
  assert.ok(src.includes('gsap.quickTo('), 'must use gsap.quickTo() for dual-depth badge parallax');
  assert.ok(src.includes('rounded-[1.5px]'), 'must render authentic Metrica square matrix cell blocks');
  assert.ok(src.includes('/dashboard') && src.includes('/ai-screening'));
  assert.ok(!src.includes('DashboardContext') && !src.includes('DashboardShell'));
  assert.ok(!src.includes('fetch("/api') && !src.includes("fetch('/api"));
});

test('VariantSwitcher links V1 (/) and V2 (/v2) and is mounted on both routes', () => {
  const switcher = fs.readFileSync(path.join(landingDir, 'VariantSwitcher.tsx'), 'utf8');
  assert.ok(switcher.includes('href="/"') && switcher.includes('href="/v2"'));
  assert.ok(switcher.includes('V1 Editorial') && switcher.includes('V2 Orbital'));

  const v1Page = fs.readFileSync(path.join(appDir, 'page.tsx'), 'utf8');
  assert.ok(v1Page.includes('VariantSwitcher'), 'V1 page at / must render VariantSwitcher');

  const v2Page = fs.readFileSync(path.join(appDir, 'v2/page.tsx'), 'utf8');
  assert.ok(v2Page.includes('OrbitalHero'), 'V2 page at /v2 must render OrbitalHero');
  assert.ok(v2Page.includes('VariantSwitcher'), 'V2 page at /v2 must render VariantSwitcher');
  assert.ok(!v2Page.includes('DashboardShell') && !v2Page.includes('DashboardContext'));
});
