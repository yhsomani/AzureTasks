import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const workflowPath = path.resolve(import.meta.dirname, '../../../.github/workflows/ci.yml');
const workflow = fs.readFileSync(workflowPath, 'utf8');

describe('CI workflow safety', () => {
  it('pins GitHub-owned actions to immutable commit SHAs', () => {
    const githubActions = workflow.matchAll(/uses: actions\/[^@\s]+@([^\s#]+)/g);
    for (const match of githubActions) {
      expect(match[1]).toMatch(/^[0-9a-f]{40}$/);
    }
  });

  it('does not run private-state E2E tiers as default release evidence', () => {
    expect(workflow).not.toContain('npm run test:e2e');
    expect(workflow).toContain('npm run typecheck:tests');
  });

  it('uploads artifacts that the regular browser suite actually produces', () => {
    expect(workflow).toContain('new-app/test-results');
    expect(workflow).toContain('new-app/playwright-report');
  });
});
