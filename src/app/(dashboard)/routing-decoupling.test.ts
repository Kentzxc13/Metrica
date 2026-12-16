import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..', '..');

test('Root layout does not wrap children in DashboardShell', () => {
  const rootLayout = fs.readFileSync(path.join(root, 'app/layout.tsx'), 'utf8');
  assert.ok(!rootLayout.includes('DashboardShell'), 'src/app/layout.tsx must not reference DashboardShell');
});

test('(dashboard)/layout.tsx wraps dashboard routes in DashboardShell and /dashboard page exists', () => {
  const dashLayoutPath = path.join(root, 'app/(dashboard)/layout.tsx');
  assert.ok(fs.existsSync(dashLayoutPath), '(dashboard)/layout.tsx must exist');
  const dashLayout = fs.readFileSync(dashLayoutPath, 'utf8');
  assert.ok(dashLayout.includes('DashboardShell'), '(dashboard)/layout.tsx must wrap children in DashboardShell');

  assert.ok(fs.existsSync(path.join(root, 'app/(dashboard)/dashboard/page.tsx')), '(dashboard)/dashboard/page.tsx must exist');
  assert.ok(!fs.existsSync(path.join(root, 'app/(dashboard)/page.tsx')), 'old (dashboard)/page.tsx must be moved');
});

test('Internal dashboard navigation targets /dashboard rather than /', () => {
  const targets = [
    'components/layout/LeftSidebar.tsx',
    'components/layout/TopBar.tsx',
    'app/(dashboard)/comparison/page.tsx',
    'app/(dashboard)/help/page.tsx',
  ];
  for (const rel of targets) {
    const content = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.ok(!/href=["']\/["']/.test(content), `${rel} still contains href="/"`);
    assert.ok(!/router\.push\(["']\/["']\)/.test(content), `${rel} still calls router.push("/")`);
    assert.ok(!/pathname === ["']\/["']/.test(content), `${rel} still checks pathname === "/"`);
    assert.ok(!/=== ['"]dashboard['"] \? ['"]\/['"]/.test(content), `${rel} still resolves 'dashboard' to '/'`);
  }
});
