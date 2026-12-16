import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_DATA_PIPELINES } from './integrations/pipelineData';
import { INITIAL_BOARD_MEETINGS } from './governance/governanceData';
import fs from 'node:fs';
import path from 'node:path';

test('INITIAL_DATA_PIPELINES holds valid, security-safe connector metadata without exposed endpoints or secrets', () => {
    assert.equal(INITIAL_DATA_PIPELINES.length, 5, 'Should have exactly 5 pipelines');

    const fingerprints = new Set<string>();
    for (const pipeline of INITIAL_DATA_PIPELINES) {
        assert.ok(pipeline.id, 'Pipeline must have an id');
        assert.ok(pipeline.name, 'Pipeline must have a name');
        assert.ok(pipeline.connectorId.startsWith('conn_'), 'Connector must use an opaque conn_ identifier');
        assert.ok(pipeline.verificationScheme.includes('HMAC-SHA256'), 'Verification scheme must declare HMAC-SHA256');
        assert.ok(pipeline.keyFingerprint.startsWith('Key ••••'), 'Key fingerprint must be masked');
        assert.equal(pipeline.status, 'Healthy');
        fingerprints.add(pipeline.keyFingerprint);
    }

    assert.equal(
        fingerprints.size,
        INITIAL_DATA_PIPELINES.length,
        'Each connector must have a unique masked key fingerprint (no shared secret across tenants)'
    );

    const pipelineDataSrc = fs.readFileSync(path.join(__dirname, 'integrations/pipelineData.ts'), 'utf8');
    const integrationsPageSrc = fs.readFileSync(path.join(__dirname, 'integrations/page.tsx'), 'utf8');
    const helpPageSrc = fs.readFileSync(path.join(__dirname, 'help/page.tsx'), 'utf8');
    const settingsPageSrc = fs.readFileSync(path.join(__dirname, 'settings/page.tsx'), 'utf8');
    for (const [label, src] of [
        ['pipelineData.ts', pipelineDataSrc],
        ['integrations/page.tsx', integrationsPageSrc],
        ['help/page.tsx', helpPageSrc],
        ['settings/page.tsx', settingsPageSrc],
    ] as const) {
        assert.ok(!src.includes('whsec_'), `${label} must never expose whsec_ signing secrets`);
        assert.ok(!src.includes('mtr_live_'), `${label} must never expose live bearer tokens`);
        assert.ok(!src.includes('/api/webhooks/stripe'), `${label} must not expose raw internal webhook routes`);
        assert.ok(!src.includes('?company_id='), `${label} must not expose query-string company slugs`);
        assert.ok(!src.includes('https://api.metrica.io'), `${label} must not hardcode public telemetry API URLs with tokens`);
    }
});

test('INITIAL_BOARD_MEETINGS contains complete governance records with commitments and probes', () => {
    assert.equal(INITIAL_BOARD_MEETINGS.length, 5, 'Should have 5 board meetings');

    const expectedIds = ['bm-1', 'bm-2', 'bm-3', 'bm-4', 'bm-5'];
    assert.deepEqual(INITIAL_BOARD_MEETINGS.map(m => m.id), expectedIds);

    for (const meeting of INITIAL_BOARD_MEETINGS) {
        assert.ok(meeting.companyName, 'Meeting must have companyName');
        assert.ok(meeting.agendaTopic, 'Meeting must have agendaTopic');
        assert.ok(Array.isArray(meeting.priorCommitments) && meeting.priorCommitments.length > 0, 'Must have priorCommitments');
        assert.ok(Array.isArray(meeting.strategicProbes) && meeting.strategicProbes.length > 0, 'Must have strategicProbes');
        assert.ok(meeting.preMeetingChecklist, 'Must have preMeetingChecklist');
    }
});

test('Zero imports of @/data or src/data remain in any source file (regression guard)', () => {
    const srcDir = path.resolve(__dirname, '..', '..');

    const scanDirectory = (dir: string): string[] => {
        const entries = fs.readdirSync(dir, { withFileTypes: true });
        const violatingFiles: string[] = [];

        for (const entry of entries) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                if (entry.name !== 'node_modules' && entry.name !== '.next') {
                    violatingFiles.push(...scanDirectory(fullPath));
                }
            } else if (entry.isFile() && /\.(tsx?|jsx?)$/.test(entry.name) && !entry.name.endsWith('data-migration.test.ts')) {
                const content = fs.readFileSync(fullPath, 'utf8');
                if (content.includes("from '@/data") || content.includes('from "@/data') || content.includes("from '../data") || content.includes('src/data')) {
                    violatingFiles.push(fullPath);
                }
            }
        }
        return violatingFiles;
    };

    const violations = scanDirectory(srcDir);
    assert.deepEqual(violations, [], `Found unexpected imports from data directory in: ${violations.join(', ')}`);
});
