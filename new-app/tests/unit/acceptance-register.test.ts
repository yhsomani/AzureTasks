import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

interface AcceptanceRow {
  requirementId: string;
  workPackage: string;
  testFile: string;
  testName: string;
  artifact: string;
  sha: string;
  status: 'planned' | 'pass' | 'fail';
  owner: string;
}

const registerPath = fileURLToPath(new URL('../acceptance-register.json', import.meta.url));

describe('acceptance register', () => {
  it('defines complete traceability fields for every requirement', () => {
    const rows = JSON.parse(readFileSync(registerPath, 'utf8')) as AcceptanceRow[];
    const requirementIds = new Set(rows.map((row) => row.requirementId));

    for (let requirement = 1; requirement <= 16; requirement += 1) {
      expect(requirementIds.has(`REQ-${String(requirement).padStart(2, '0')}`)).toBe(true);
    }

    expect(rows.every((row) => row.workPackage && row.testFile && row.testName && row.artifact && row.owner)).toBe(true);
    expect(rows.every((row) => row.sha === 'pending' || /^[0-9a-f]{40}$/.test(row.sha))).toBe(true);
    expect(rows.every((row) => ['planned', 'pass', 'fail'].includes(row.status))).toBe(true);
  });
});
