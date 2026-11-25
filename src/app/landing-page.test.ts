import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const srcDir = path.resolve(__dirname, '..');

test('src/app/page.tsx composes all canonical landing sections without DashboardShell, VariantSwitcher, or overflow-hidden', () => {
  const pageSrc = fs.readFileSync(path.join(srcDir, 'app/page.tsx'), 'utf8');
  for (const name of [
    'OrbitalHero',
    'V2CockpitShowcase',
    'V2TelemetryRibbon',
    'V2WorkspaceTour',
    'V2PipelinesGovernance',
    'V2PrinciplesStrip',
    'V2ClosingFooter',
  ]) {
    assert.ok(pageSrc.includes(name), `src/app/page.tsx must render ${name}`);
  }
  assert.ok(pageSrc.includes('<main'), 'must wrap primary sections in semantic <main>');
  assert.ok(!pageSrc.includes('VariantSwitcher'), 'VariantSwitcher must be removed once V1 is deleted');
  assert.ok(!pageSrc.includes('overflow-hidden'), 'must not use overflow-hidden around sticky/pinned descendants');
  assert.ok(!pageSrc.includes('DashboardShell') && !pageSrc.includes('DashboardContext'));
  assert.ok(!fs.existsSync(path.join(srcDir, 'app/v2/page.tsx')), 'legacy /v2 route must be removed');
});

test('Zero landing components import DashboardContext, DashboardShell, or fetch /api/*', () => {
  for (const dirName of ['components/landing', 'components/landing-v2']) {
    const landingDir = path.join(srcDir, dirName);
    const files = fs
      .readdirSync(landingDir)
      .filter((f) => f.endsWith('.tsx') || (f.endsWith('.ts') && !f.endsWith('.test.ts')));
    for (const file of files) {
      const content = fs.readFileSync(path.join(landingDir, file), 'utf8');
      assert.ok(!content.includes('DashboardContext'), `${dirName}/${file} must not import DashboardContext`);
      assert.ok(!content.includes('DashboardShell'), `${dirName}/${file} must not import DashboardShell`);
      assert.ok(!content.includes("fetch('/api") && !content.includes('fetch("/api'), `${dirName}/${file} must not call /api/*`);
    }
  }
});
