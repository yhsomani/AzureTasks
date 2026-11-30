import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createDatabase,
  resolveOperationalDatabasePath,
} from '../../src/infrastructure/persistence/database.js';
import { buildApp } from '../../src/container.js';

const originalNodeEnv = process.env.NODE_ENV;
afterEach(() => {
  vi.unstubAllEnvs();
  if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalNodeEnv;
  delete process.env.SQLITE_PATH;
  delete process.env.DB_ENGINE;
  delete process.env.DATABASE_URL;
});

const packageRoot = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));

describe('operational database path', () => {
  it('anchors the default store to the application installation rather than process.cwd()', () => {
    const originalCwd = process.cwd();
    process.chdir(os.tmpdir());
    try {
      expect(resolveOperationalDatabasePath()).toBe(path.join(packageRoot, 'data', 'workops.db'));
    } finally {
      process.chdir(originalCwd);
    }
  });

  it('allows an explicit path only for fixtures and test composition', () => {
    const fixture = path.join(packageRoot, '.test-state', 'fixture.db');
    expect(resolveOperationalDatabasePath(fixture)).toBe(path.resolve(fixture));
  });

  it('does not replace sidecar-only operational state with a new empty database', () => {
    process.env.NODE_ENV = 'test';
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'workops-sidecar-test-'));
    const dbPath = path.join(tempDir, 'workops.db');
    fs.writeFileSync(`${dbPath}-wal`, 'preserve');

    try {
      expect(() => createDatabase({ sqlitePath: dbPath, engine: 'sqlite' })).toThrow(/sidecar-only|recovery/i);
      expect(fs.readFileSync(`${dbPath}-wal`, 'utf8')).toBe('preserve');
      expect(fs.existsSync(dbPath)).toBe(false);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('propagates operational-store failures instead of composing file fallback', async () => {
    process.env.NODE_ENV = 'development';
    process.env.WRITES_PAUSED = 'true';
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'workops-container-failure-'));
    const dbPath = path.join(tempDir, 'workops.db');
    fs.writeFileSync(`${dbPath}-wal`, 'preserve');

    try {
      await expect(buildApp(undefined, { sqlitePath: dbPath })).rejects.toThrow(/sidecar-only/i);
      expect(fs.existsSync(dbPath)).toBe(false);
    } finally {
      delete process.env.WRITES_PAUSED;
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('rejects alternate production stores supplied through environment configuration', () => {
    process.env.NODE_ENV = 'production';
    process.env.SQLITE_PATH = path.join(packageRoot, 'other.db');
    expect(() => createDatabase()).toThrow(/SQLITE_PATH is test-only/i);
    delete process.env.SQLITE_PATH;

    process.env.DB_ENGINE = 'postgres';
    expect(() => createDatabase()).toThrow(/PostgreSQL is disabled/i);
  });
});
