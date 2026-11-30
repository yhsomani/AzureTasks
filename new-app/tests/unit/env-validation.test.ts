import { beforeEach, describe, expect, it, vi } from 'vitest';

const existsSync = vi.fn();
const readFileSync = vi.fn();
const dotenvConfig = vi.fn();

vi.mock('dotenv', () => ({ config: dotenvConfig }));
vi.mock('fs', () => ({
  existsSync,
  readFileSync,
  writeFileSync: vi.fn(),
}));

vi.mock('child_process', () => ({ execSync: vi.fn() }));
vi.mock('../../src/infrastructure/logging/logger.js', () => ({
  logger: { error: vi.fn(), info: vi.fn(), warn: vi.fn() },
}));

describe('environment validation in automated tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NODE_ENV = 'test';
  });

  it('recognizes and enforces the global write pause', async () => {
    const { isWritePaused, assertWriteAllowed, assertLegacyCliWriteBlocked } = await import(
      '../../src/presentation/api/env-validation.js'
    );

    delete process.env.WRITES_PAUSED;
    expect(isWritePaused()).toBe(true);
    expect(() => assertWriteAllowed('test')).toThrow(/write operations are paused/i);

    process.env.WRITES_PAUSED = 'false';
    expect(isWritePaused()).toBe(false);
    expect(() => assertWriteAllowed('test')).not.toThrow();

    process.env.WRITES_PAUSED = 'true';
    expect(isWritePaused()).toBe(true);
    expect(() => assertWriteAllowed('live task creation')).toThrow(/write operations are paused/i);

    expect(() => assertLegacyCliWriteBlocked('run', false)).toThrow(/PLAN_REQUIRED/);
    expect(() => assertLegacyCliWriteBlocked('close-today', false)).toThrow(/PLAN_REQUIRED/);
    expect(() => assertLegacyCliWriteBlocked('repair', false)).toThrow(/PLAN_REQUIRED/);
    expect(() => assertLegacyCliWriteBlocked('repair', true)).toThrow(/PLAN_REQUIRED/);
    expect(() => assertLegacyCliWriteBlocked('daemon', false)).toThrow(/PLAN_REQUIRED/);
    expect(() => assertLegacyCliWriteBlocked('plan', true)).not.toThrow();
    expect(() => assertLegacyCliWriteBlocked('run', true)).not.toThrow();
    delete process.env.WRITES_PAUSED;
  });

  it('gives explicit process pause precedence over config-adjacent dotenv', async () => {
    process.env.NODE_ENV = 'development';
    process.env.WRITES_PAUSED = 'false';
    const originalArgv = process.argv;
    process.argv = [...originalArgv, '--config', '/tmp/workops/config.json'];
    dotenvConfig.mockImplementationOnce(() => undefined).mockImplementationOnce((options) => {
      options.processEnv.WRITES_PAUSED = 'true';
      return { parsed: options.processEnv };
    });
    const { loadLocalEnvironment } = await import('../../src/presentation/api/env-validation.js');

    loadLocalEnvironment();

    expect(process.env.WRITES_PAUSED).toBe('false');
    process.argv = originalArgv;
    delete process.env.WRITES_PAUSED;
    process.env.NODE_ENV = 'test';
  });

  it('applies adjacent pause when no explicit process policy exists', async () => {
    process.env.NODE_ENV = 'development';
    delete process.env.WRITES_PAUSED;
    const originalArgv = process.argv;
    process.argv = [...originalArgv, '--config', '/tmp/workops/config.json'];
    dotenvConfig.mockImplementationOnce(() => undefined).mockImplementationOnce((options) => {
      options.processEnv.WRITES_PAUSED = 'true';
      return { parsed: options.processEnv };
    });
    const { loadLocalEnvironment } = await import('../../src/presentation/api/env-validation.js');

    loadLocalEnvironment();

    expect(process.env.WRITES_PAUSED).toBe('true');
    process.argv = originalArgv;
    delete process.env.WRITES_PAUSED;
    process.env.NODE_ENV = 'test';
  });

  it('does not inspect local environment files in test mode', async () => {
    existsSync.mockReturnValue(true);

    const { loadLocalEnvironment, validateEnvironmentSecrets, ensureEnvExample } = await import(
      '../../src/presentation/api/env-validation.js'
    );

    loadLocalEnvironment();
    validateEnvironmentSecrets();
    ensureEnvExample();

    expect(dotenvConfig).not.toHaveBeenCalled();
    expect(existsSync).not.toHaveBeenCalled();
    expect(readFileSync).not.toHaveBeenCalled();
  });
});
