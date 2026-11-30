import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const packageRoot = path.resolve(import.meta.dirname, '../..');

function read(relativePath: string): string {
  return fs.readFileSync(path.join(packageRoot, relativePath), 'utf8');
}

describe('test harness isolation', () => {
  it('never reads real operational state from the default Vitest suite', () => {
    const migrationTest = read('tests/unit/milestone2-relational-migration.test.ts');
    const telemetryTest = read('tests/unit/azure-data/azure-export-normalize.test.ts');

    expect(migrationTest).not.toContain("path.resolve(cwd, 'people.json')");
    expect(migrationTest).not.toContain("path.resolve(cwd, '.task-journal.json')");
    expect(telemetryTest).not.toContain("path.resolve(process.cwd(), 'azure-data.db')");
    expect(telemetryTest).not.toMatch(/if \(!fs\.existsSync\(dbPath\)\) return;/);

    const vitestConfig = read('vitest.config.ts');
    expect(vitestConfig).toContain("tests/state/**");
    expect(fs.existsSync(path.join(packageRoot, 'tests/state'))).toBe(true);
  });

  it('starts the regular Playwright suite with a fresh isolated app server', () => {
    const config = read('playwright.config.ts');

    expect(config).toContain('tests/e2e/harness/isolated-playwright-server.ts');
    expect(config).toContain('reuseExistingServer: false');
    expect(config).not.toContain("ENABLE_MOCK_AUTH=true");
  });

  it('keeps the acceptance server on temporary state and fails instead of reusing a port', () => {
    const server = read('tests/e2e/acceptance/harness/acceptance-server.ts');
    const launcher = read('tests/e2e/harness/isolated-playwright-server.ts');

    expect(server).toContain('fs.mkdtempSync(path.join(os.tmpdir(),');
    expect(server).toContain('cwd: tempDir');
    expect(server).toContain("STRICT_PORT: 'true'");
    expect(server).toContain("WRITES_PAUSED: 'false'");
    expect(launcher).toContain('port,');
    expect(launcher).toContain("await startAcceptanceServer");
    expect(server).not.toContain("path.resolve(process.cwd(), 'people.json')");
  });
});
