import { spawn } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AtomicFileWriter } from '../../src/infrastructure/persistence/atomic-file-writer.js';

const roots: string[] = [];

function fixture(): { root: string; filename: string } {
  const root = mkdtempSync(join(tmpdir(), 'atomic-writer-'));
  roots.push(root);
  return { root, filename: join(root, 'state.json') };
}

afterEach(() => {
  vi.restoreAllMocks();
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe('AtomicFileWriter durability', () => {
  it('creates sensitive state with owner-only permissions by default', () => {
    const { filename } = fixture();

    AtomicFileWriter.writeText(filename, '{"safe":true}');

    expect(readFileSync(filename, 'utf8')).toBe('{"safe":true}');
    expect(statSync(filename).mode & 0o777).toBe(0o600);
  });

  it('fsyncs the containing directory after the atomic rename', async () => {
    const { filename } = fixture();
    const actualFs = await vi.importActual<typeof import('node:fs')>('node:fs');
    const openSync = vi.fn(actualFs.openSync);
    const fsyncSync = vi.fn(actualFs.fsyncSync);
    vi.doMock('fs', () => ({ ...actualFs, default: { ...actualFs, openSync, fsyncSync }, openSync, fsyncSync }));
    vi.resetModules();

    const { AtomicFileWriter: MockedWriter } = await import(
      '../../src/infrastructure/persistence/atomic-file-writer.js'
    );
    MockedWriter.writeText(filename, 'durable');

    if (process.platform === 'win32') {
      expect(openSync).not.toHaveBeenCalledWith(expect.any(String), 'r');
      expect(fsyncSync).toHaveBeenCalledTimes(1);
    } else {
      expect(openSync).toHaveBeenCalledWith(expect.any(String), 'r');
      expect(fsyncSync).toHaveBeenCalledTimes(2);
    }
    vi.doUnmock('fs');
  });

  it('survives SIGKILL after acknowledgment across 100 seeded schedules', async () => {
    const childScript = fileURLToPath(new URL('../fixtures/atomic-writer-child.mjs', import.meta.url));
    const { root } = fixture();

    for (let seed = 1; seed <= 100; seed += 1) {
      const filename = join(root, `seed-${seed}.json`);
      const child = spawn(process.execPath, ['--import=tsx', childScript, filename, String(seed)], {
        cwd: join(dirname(dirname(fileURLToPath(import.meta.url))), '..'),
        env: { ...process.env, NODE_ENV: 'test' },
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error(`ACK timeout for seed ${seed}`)), 5_000);
        child.stdout.once('data', (chunk: Buffer) => {
          if (!chunk.toString().includes('ACK')) {
            reject(new Error(`Unexpected child output for seed ${seed}`));
            return;
          }
          clearTimeout(timeout);
          resolve();
        });
        child.once('error', reject);
        child.once('exit', (code) => {
          if (code !== null) reject(new Error(`Child exited before ACK with code ${code}`));
        });
      });

      child.kill('SIGKILL');
      await new Promise<void>((resolve) => child.once('exit', () => resolve()));
      expect(JSON.parse(readFileSync(filename, 'utf8'))).toEqual({
        seed,
        entries: [String(seed), 'durable'],
      });
    }
  }, 60_000);

  it('allows an explicit less-sensitive mode without widening the default', () => {
    const { filename } = fixture();
    chmodSync(fixture().root, 0o700);

    AtomicFileWriter.writeText(filename, 'public', { mode: 0o640 });

    expect(statSync(filename).mode & 0o777).toBe(0o640);
  });
});
