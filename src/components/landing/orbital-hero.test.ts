import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ORBITAL_NAV_LINKS,
  ORBITAL_RINGS,
  ORBITAL_BADGES,
  ORBITAL_STACK_CARDS,
  ORBITAL_TRUST_LOGOS,
} from './orbitalData';

const landingDir = __dirname;
const appDir = path.resolve(__dirname, '../../app');
const publicDir = path.resolve(__dirname, '../../../public');

test('orbitalData references authentic local SVG assets for all orbital icons and trust wordmarks', () => {
  assert.equal(ORBITAL_NAV_LINKS.length, 5);
  assert.equal(ORBITAL_RINGS.innerRadius, 345);
  assert.equal(ORBITAL_RINGS.outerRadius, 475);

  assert.equal(ORBITAL_BADGES.length, 8);
  assert.equal(ORBITAL_BADGES.filter((b) => b.ring === 'inner').length, 4);
  assert.equal(ORBITAL_BADGES.filter((b) => b.ring === 'outer').length, 4);

  for (const badge of ORBITAL_BADGES) {
    assert.equal(typeof badge.angleDeg, 'number', `${badge.id} must define an exact polar angleDeg`);
    const filePath = path.join(publicDir, badge.logoSrc.replace(/^\//, ''));
    assert.ok(fs.existsSync(filePath), `Missing official SVG asset: ${badge.logoSrc}`);
    assert.ok(fs.readFileSync(filePath, 'utf8').includes('<svg'), `${badge.logoSrc} must be valid SVG`);
  }

  assert.equal(ORBITAL_STACK_CARDS.length, 3);
  assert.deepEqual(
    ORBITAL_STACK_CARDS.map((c) => c.logoKind),
    ['cloudnest', 'acquiredflow', 'metrica']
  );
  assert.equal(ORBITAL_STACK_CARDS[0].matrixCols?.length, 6);

  assert.equal(ORBITAL_TRUST_LOGOS.length, 8);
  for (const brand of ORBITAL_TRUST_LOGOS) {
    const filePath = path.join(publicDir, brand.src.replace(/^\//, ''));
    assert.ok(fs.existsSync(filePath), `Missing official wordmark SVG: ${brand.src}`);
    assert.ok(fs.readFileSync(filePath, 'utf8').includes('<svg'), `${brand.src} must be valid SVG`);
  }
});

test('OrbitalHero locks official SVGs onto rotating orbital tracks and uses bespoke Metrica/company logos', () => {
  const src = fs.readFileSync(path.join(landingDir, 'OrbitalHero.tsx'), 'utf8');
  assert.ok(src.includes('"use client"') || src.includes("'use client'"));
  assert.ok(src.includes('useGSAP(') && src.includes('scope:'), 'must scope useGSAP');
  assert.ok(src.includes('contextSafe'), 'card cycling must use contextSafe');
  assert.ok(src.includes('gsap.matchMedia()'), 'must guard animations with gsap.matchMedia()');
  assert.ok(src.includes('prefers-reduced-motion: no-preference'));
  assert.ok(src.includes('gsap.timeline('), 'must use gsap.timeline() for hero entrance');
  assert.ok(src.includes('orbit-track-inner') && src.includes('orbit-track-outer'));
  assert.ok(src.includes('orbit-badge-upright-inner') && src.includes('orbit-badge-upright-outer'));
  assert.ok(src.includes('MetricaLogo') && src.includes('CloudNestLogo') && src.includes('AcquiredFlowLogo'));
  assert.ok(src.includes('rounded-[1.5px]'));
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
