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
  assert.deepEqual(
    ORBITAL_NAV_LINKS.map((l) => [l.label, l.href]),
    [
      ['Cockpit', '#cockpit'],
      ['Workspaces', '#workspaces'],
      ['Governance', '#operations'],
      ['Principles', '#principles'],
    ]
  );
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
    const cleanSrc = brand.src.split('?')[0].replace(/^\//, '');
    const filePath = path.join(publicDir, cleanSrc);
    assert.ok(fs.existsSync(filePath), `Missing official wordmark SVG: ${brand.src}`);
    const svg = fs.readFileSync(filePath, 'utf8');
    assert.ok(svg.includes('<svg'), `${brand.src} must be valid SVG`);
    if (brand.name === 'Coinbase') {
      assert.ok(svg.includes('viewBox="0 9.6 24 4.8"') && svg.includes('#0052FF'), 'Coinbase wordmark must be tight-cropped and Coinbase Blue');
    }
    if (brand.name === 'OpenAI') {
      assert.ok(svg.includes('viewBox="200 200 960 264"'), 'OpenAI wordmark must be tight-cropped to remove excess canvas padding');
    }
  }
});

test('OrbitalHero locks official SVGs onto rotating orbital tracks, uses auth-ready navbar, and colorizes hover-enlarge trust logos', () => {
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
  assert.ok(src.includes('href="/login"') && src.includes('href="/signup"'), 'navbar must wire Log in and Get Started for upcoming auth');
  assert.ok(!src.includes('grayscale'), 'trust logos must render in full brand color instead of grayscale');
  assert.ok(src.includes('motion-safe:scale-[1.18]') && src.includes('hoveredLogo'), 'trust logos must enlarge on hover with sibling dim');
  assert.ok(src.includes('rounded-[1.5px]'));
  assert.ok(!src.includes('DashboardContext') && !src.includes('DashboardShell'));
  assert.ok(!src.includes('fetch("/api') && !src.includes("fetch('/api"));
});

test('OrbitalHero is mounted at / and auth-ready /login and /signup routes exist', () => {
  const heroSrc = fs.readFileSync(path.join(landingDir, 'OrbitalHero.tsx'), 'utf8');
  assert.ok(heroSrc.includes('href="/"') && !heroSrc.includes('href="/v2"'), 'OrbitalHero brand link must target /');
  assert.ok(!fs.existsSync(path.join(landingDir, 'VariantSwitcher.tsx')), 'VariantSwitcher must be removed');

  const rootPage = fs.readFileSync(path.join(appDir, 'page.tsx'), 'utf8');
  assert.ok(rootPage.includes('OrbitalHero'), 'Root landing page at / must render OrbitalHero');
  assert.ok(!rootPage.includes('VariantSwitcher'), 'Root landing page must not render VariantSwitcher');
  assert.ok(!rootPage.includes('DashboardShell') && !rootPage.includes('DashboardContext'));

  assert.ok(fs.existsSync(path.join(appDir, '(auth)/layout.tsx')), '(auth) layout must exist for upcoming auth');
  assert.ok(fs.existsSync(path.join(appDir, '(auth)/login/page.tsx')), '/login route must exist');
  assert.ok(fs.existsSync(path.join(appDir, '(auth)/signup/page.tsx')), '/signup route must exist');
});
