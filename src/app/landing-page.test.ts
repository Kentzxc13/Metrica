import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const srcDir = path.resolve(__dirname, '..');

test('src/app/page.tsx composes all landing sections without DashboardShell or overflow-hidden', () => {
  const pageSrc = fs.readFileSync(path.join(srcDir, 'app/page.tsx'), 'utf8');
  for (const name of [
    'LandingNav',
    'HeroSection',
    'MetricStrip',
    'PinnedTelemetryStage',
    'CapabilitiesBento',
    'ClosingCta',
    'LandingFooter',
  ]) {
    assert.ok(pageSrc.includes(name), `src/app/page.tsx must render ${name}`);
  }
  assert.ok(pageSrc.includes('<main'), 'must wrap primary sections in semantic <main>');
  assert.ok(!pageSrc.includes('overflow-hidden'), 'must not use overflow-hidden around sticky/pinned descendants');
  assert.ok(!pageSrc.includes('DashboardShell') && !pageSrc.includes('DashboardContext'));
});

test('Zero landing components import DashboardContext, DashboardShell, or fetch /api/*', () => {
  const landingDir = path.join(srcDir, 'components/landing');
  const files = fs
    .readdirSync(landingDir)
    .filter((f) => f.endsWith('.tsx') || (f.endsWith('.ts') && !f.endsWith('.test.ts')));
  for (const file of files) {
    const content = fs.readFileSync(path.join(landingDir, file), 'utf8');
    assert.ok(!content.includes('DashboardContext'), `${file} must not import DashboardContext`);
    assert.ok(!content.includes('DashboardShell'), `${file} must not import DashboardShell`);
    assert.ok(!content.includes("fetch('/api") && !content.includes('fetch("/api'), `${file} must not call /api/*`);
  }
});
