import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as http from 'node:http';
import * as crypto from 'node:crypto';
import { AppServer } from '../../src/presentation/api/server';
import { ApiDependencies } from '../../src/presentation/api/routes';
import { buildApp } from '../../src/container';

beforeEach(() => vi.stubEnv('WRITES_PAUSED', 'false'));
afterEach(() => vi.unstubAllEnvs());

describe('Production web server access controls', () => {
  it('refuses production startup without API authentication', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', '');
    expect(() => new AppServer({} as ApiDependencies, 0))
      .toThrow(/API_AUTH_TOKEN must be configured in production/);
  });
  it('offers an optional viewer role that cannot execute mutations', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', 'operator-test-secret');
    vi.stubEnv('API_VIEWER_TOKEN', 'viewer-test-secret');
    vi.stubEnv('API_VIEWER_USER', 'auditor');
    const triggerRunNow = vi.fn(async () => ({ success: true, message: 'triggered' }));
    const plan = vi.fn(async () => ({ personPlans: [] }));
    const closure = vi.fn(async () => ({ totalFound: 0, dryRun: true, results: [] }));
    const deps = {
      getStatus: { execute: async () => ({ connected: false }) },
      config: { getConfig: async () => ({ timezone: 'UTC' }) },
      planTasks: { execute: plan },
      closeDailyTasks: { execute: closure },
      scheduler: { triggerRunNow, getStatus: () => ({ running: false }) },
    } as unknown as ApiDependencies;
    const server = new AppServer(deps, 0);
    const port = await server.start();
    const target = `http://127.0.0.1:${port}`;
    const auth = (name: string, token: string) =>
      `Basic ${Buffer.from(`${name}:${token}`).toString('base64')}`;
    try {
      const health = await fetch(`${target}/api/health`);
      expect(health.status).toBe(200);
      const read = await fetch(`${target}/api/status`, {
        headers: { Authorization: auth('auditor', 'viewer-test-secret') },
      });
      expect(read.status).toBe(200);
      const viewerSession = await fetch(`${target}/api/session`, {
        headers: { Authorization: auth('auditor', 'viewer-test-secret') },
      });
      expect(viewerSession.status).toBe(200);
      expect(((await viewerSession.json()) as any).data.role).toBe('viewer');
      const denied = await fetch(`${target}/api/scheduler/run-now`, {
        method: 'POST',
        headers: { Authorization: auth('auditor', 'viewer-test-secret'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: true, all: true }),
      });
      expect(denied.status).toBe(403);
      expect(((await denied.json()) as any).error).toContain('read-only');
      expect(triggerRunNow).not.toHaveBeenCalled();
      const previewPlan = await fetch(`${target}/api/tasks/plan`, {
        method: 'POST',
        headers: { Authorization: auth('auditor', 'viewer-test-secret'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true }),
      });
      expect(previewPlan.status).toBe(200);
      expect(plan).toHaveBeenCalledOnce();
      const duplicatedMembers = await fetch(`${target}/api/tasks/plan`, {
        method: 'POST',
        headers: { Authorization: auth('auditor', 'viewer-test-secret'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ personKeys: ['member-a', ' member-a '] }),
      });
      expect(duplicatedMembers.status).toBe(400);
      expect(((await duplicatedMembers.json()) as any).error).toContain('duplicate member keys');
      expect(plan).toHaveBeenCalledOnce();
      for (const route of ['/api/journal', '/api/logs/recent']) {
        for (const invalidLimit of ['-1', '0', '1garbage', '999999']) {
          const invalid = await fetch(`${target}${route}?limit=${invalidLimit}`, {
            headers: { Authorization: auth('auditor', 'viewer-test-secret') },
          });
          expect(invalid.status).toBe(400);
          expect(((await invalid.json()) as any).error).toContain('positive integer');
        }
      }
      const previewEod = await fetch(`${target}/api/tasks/close-today`, {
        method: 'POST',
        headers: { Authorization: auth('auditor', 'viewer-test-secret'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ dryRun: true, all: true }),
      });
      expect(previewEod.status).toBe(200);
      const forbiddenEod = await fetch(`${target}/api/tasks/close-today`, {
        method: 'POST',
        headers: { Authorization: auth('auditor', 'viewer-test-secret'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ dryRun: false, confirm: true, all: true }),
      });
      expect(forbiddenEod.status).toBe(403);
      expect(closure).toHaveBeenCalledOnce();
      const accepted = await fetch(`${target}/api/scheduler/run-now`, {
        method: 'POST',
        headers: { Authorization: auth('admin', 'operator-test-secret'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: true, all: true }),
      });
      expect(accepted.status).toBe(409);
      expect(((await accepted.json()) as any).error.code).toBe('PLAN_REQUIRED');
      const operatorSession = await fetch(`${target}/api/session`, {
        headers: { Authorization: auth('admin', 'operator-test-secret') },
      });
      expect(((await operatorSession.json()) as any).data.role).toBe('operator');
      expect(triggerRunNow).not.toHaveBeenCalled();
      const unauthenticated = await fetch(`${target}/api/status`);
      expect(unauthenticated.status).toBe(401);
    } finally {
      await server.stop();
    }
  });

  it('rejects identical operator and viewer secrets', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', 'duplicate-test-token');
    vi.stubEnv('API_VIEWER_TOKEN', 'duplicate-test-token');
    expect(() => new AppServer({} as ApiDependencies, 0))
      .toThrow(/must differ from/);
  });

  it('rejects port collisions in production rather than starting on an unexpected port', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', 'operator-test-secret');
    const occupied = http.createServer((_req, res) => res.end('fixture'));
    // Bind the same IPv4 loopback interface that AppServer now uses by default.
    // A platform's unspecified IPv6 listener may not own 127.0.0.1 on macOS.
    await new Promise<void>(resolve => occupied.listen(0, '127.0.0.1', resolve));
    const address = occupied.address();
    const port = typeof address === 'object' && address ? address.port : -1;
    const server = new AppServer({} as ApiDependencies, port);
    try {
      await expect(server.start()).rejects.toMatchObject({ code: 'EADDRINUSE' });
    } finally {
      await new Promise<void>(resolve => occupied.close(() => resolve()));
    }
  });

  it('disallows inline scripts in the web security policy', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', 'test-only-secret');
    const server = new AppServer({} as ApiDependencies, 0);
    const port = await server.start();
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`, {
        headers: { Authorization: `Basic ${Buffer.from('admin:test-only-secret').toString('base64')}` },
      });
      expect(response.headers.get('content-security-policy')).toMatch(/script-src 'self'/);
      expect(response.headers.get('content-security-policy')).not.toContain('https://cdn.jsdelivr.net');
      expect(response.headers.get('content-security-policy')?.split('style-src')[0]).not.toContain('unsafe-inline');
      expect(response.headers.get('content-security-policy')).toContain("object-src 'none'");
    } finally {
      await server.stop();
    }
  });

  it('allows the configured public HTTPS origin behind a local reverse proxy', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', 'test-only-secret');
    vi.stubEnv('PUBLIC_ORIGIN', 'https://tasks.example.invalid');

    const triggerRunNow = vi.fn(async () => ({ success: true, message: 'fixture accepted' }));
    const deps = {
      scheduler: { triggerRunNow, getStatus: () => ({ running: false }) },
    } as unknown as ApiDependencies;
    const server = new AppServer(deps, 0);
    const port = await server.start();
    const destination = `http://127.0.0.1:${port}/api/scheduler/run-now`;
    const authorization = `Basic ${Buffer.from('admin:test-only-secret').toString('base64')}`;

    try {
      const accepted = await fetch(destination, {
        method: 'POST',
        headers: { Authorization: authorization, Origin: 'https://tasks.example.invalid', 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: true, all: true }),
      });
      expect(accepted.status).toBe(409);
      const rejected = await fetch(destination, {
        method: 'POST',
        headers: { Authorization: authorization, Origin: 'https://tasks.example.invalid.attacker.invalid' },
      });
      expect(rejected.status).toBe(403);
      expect(triggerRunNow).not.toHaveBeenCalled();
    } finally {
      await server.stop();
    }
  });

  it('rejects an invalid wildcard public origin before the server starts', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', 'test-only-secret');
    vi.stubEnv('PUBLIC_ORIGIN', 'https://*.example.invalid');
    expect(() => new AppServer({} as ApiDependencies, 0))
      .toThrow(/PUBLIC_ORIGIN must be an exact HTTP\(S\) origin/);
  });

  it('binds authenticated production HTTP to loopback by default, not all interfaces', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', 'fixture-only-operator');
    vi.stubEnv('LISTEN_HOST', '');
    const server = new AppServer({} as ApiDependencies, 0);
    try {
      await server.start();
      const bound = (server as unknown as { server: http.Server }).server.address();
      expect(bound).toBeTruthy();
      expect(typeof bound).toBe('object');
      if (bound && typeof bound === 'object') expect(bound.address).toBe('127.0.0.1');
    } finally {
      await server.stop();
    }
  });

  it('rejects hostnames and malformed LISTEN_HOST instead of silently binding', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', 'fixture-only-operator');
    for (const invalidHost of ['invalid host', 'https://localhost', 'tasks.example.invalid', '*']) {
      vi.stubEnv('LISTEN_HOST', invalidHost);
      const server = new AppServer({} as ApiDependencies, 0);
      await expect(server.start()).rejects.toThrow(/LISTEN_HOST must be localhost or a numeric/);
    }
  });

  it('binds an explicitly selected wildcard host only when LISTEN_HOST is set', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', 'fixture-only-operator');
    vi.stubEnv('LISTEN_HOST', '0.0.0.0');
    const server = new AppServer({} as ApiDependencies, 0);
    try {
      await server.start();
      const bound = (server as unknown as { server: http.Server }).server.address();
      if (bound && typeof bound === 'object') expect(bound.address).toBe('0.0.0.0');
      else throw new Error('Expected a TCP address');
    } finally {
      await server.stop();
    }
  });

  it('denies same-site requests with stripped Origin before any mutation, while preserving CLI and same-origin requests', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('API_AUTH_TOKEN', 'fixture-only-operator');
    vi.stubEnv('PUBLIC_ORIGIN', 'https://tasks.example.invalid');
    const triggerRunNow = vi.fn(async () => ({ success: true, message: 'fixture accepted' }));
    const server = new AppServer({
      scheduler: { triggerRunNow, getStatus: () => ({ running: false }) },
    } as unknown as ApiDependencies, 0);
    const port = await server.start();
    const destination = `http://127.0.0.1:${port}/api/scheduler/run-now`;
    const authorization = `Basic ${Buffer.from('admin:fixture-only-operator').toString('base64')}`;
    const invoke = (headers: Record<string, string>) => fetch(destination, {
      method: 'POST',
      headers: { Authorization: authorization, 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({ confirm: true, all: true }),
    });
    try {
      const strippedSibling = await invoke({ 'Sec-Fetch-Site': 'same-site' });
      expect(strippedSibling.status).toBe(403);
      const strippedCrossSite = await invoke({ 'Sec-Fetch-Site': 'cross-site' });
      expect(strippedCrossSite.status).toBe(403);
      const foreignSibling = await invoke({
        'Sec-Fetch-Site': 'same-site', Origin: 'https://evil.example.invalid',
      });
      expect(foreignSibling.status).toBe(403);
      expect(triggerRunNow).not.toHaveBeenCalled();
      const permittedSameOrigin = await invoke({ 'Sec-Fetch-Site': 'same-origin' });
      expect(permittedSameOrigin.status).toBe(409);
      const permittedCli = await invoke({});
      expect(permittedCli.status).toBe(409);
      const permittedExplicitOrigin = await invoke({
        'Sec-Fetch-Site': 'same-origin', Origin: 'https://tasks.example.invalid',
      });
      expect(permittedExplicitOrigin.status).toBe(409);
      expect(triggerRunNow).not.toHaveBeenCalled();
    } finally {
      await server.stop();
    }
  });
});

describe('Defense-in-depth TLS safety assertions in buildApp()', () => {
  it('rejects buildApp() initialization when ALLOW_INSECURE_TLS is true', async () => {
    vi.stubEnv('ALLOW_INSECURE_TLS', 'true');
    await expect(buildApp()).rejects.toThrow(/TLS certificate verification must remain enabled/);
  });

  it('rejects buildApp() initialization when NODE_TLS_REJECT_UNAUTHORIZED is 0', async () => {
    vi.stubEnv('NODE_TLS_REJECT_UNAUTHORIZED', '0');
    await expect(buildApp()).rejects.toThrow(/TLS certificate verification must remain enabled/);
  });
});

describe('F1 security hardening regressions', () => {
  it('blocks x-mock-role bypass when API_AUTH_TOKEN is configured even in test mode', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('ENABLE_MOCK_AUTH', 'true');
    vi.stubEnv('API_AUTH_TOKEN', 'secret-token');
    const deps = {
      getStatus: { execute: async () => ({ connected: true }) },
      config: { getConfig: async () => ({ timezone: 'UTC', people: [] }) },
      scheduler: { getStatus: () => ({ running: false }) },
    } as unknown as ApiDependencies;
    const server = new AppServer(deps, 0);
    const port = await server.start();
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/status`, {
        headers: { 'x-mock-role': 'Admin', 'x-mock-email': 'attacker@evil.test' },
      });
      expect(res.status).toBe(401);
    } finally {
      await server.stop();
    }
  });

  it('ignores x-mock-role in development and in test without ENABLE_MOCK_AUTH=true, and returns null role for unauthenticated /api/session', async () => {
    for (const envCase of [
      { NODE_ENV: 'development', ENABLE_MOCK_AUTH: 'true' },
      { NODE_ENV: 'test', ENABLE_MOCK_AUTH: '' },
    ]) {
      vi.stubEnv('NODE_ENV', envCase.NODE_ENV);
      vi.stubEnv('ENABLE_MOCK_AUTH', envCase.ENABLE_MOCK_AUTH);
      vi.stubEnv('API_AUTH_TOKEN', '');
      vi.stubEnv('API_AUTH_USER', '');
      vi.stubEnv('API_VIEWER_TOKEN', '');
      vi.stubEnv('API_VIEWER_USER', '');
      const deps = {
        getStatus: { execute: async () => ({ connected: true }) },
        config: { getConfig: async () => ({ timezone: 'UTC', people: [] }) },
        scheduler: { getStatus: () => ({ running: false }) },
      } as unknown as ApiDependencies;
      const server = new AppServer(deps, 0);
      const port = await server.start();
      try {
        const res = await fetch(`http://127.0.0.1:${port}/api/session`, {
          headers: { 'x-mock-role': 'Admin', 'x-mock-email': 'spoof@evil.test' },
        });
        expect(res.status).toBe(200);
        const body = (await res.json()) as any;
        expect(body.authenticated).toBe(false);
        expect(body.user).toBeNull();
        expect(body.role).toBeNull();
        expect(body.data.role).toBeNull();
        expect(body.data.user).toBeNull();
        expect(body.authMode).toBe('disabled');
      } finally {
        await server.stop();
      }
      vi.unstubAllEnvs();
    }
  });

  it('removes unauthenticated /api/metrics duplicate and double-prefixed /api/api/identities/*', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('API_AUTH_TOKEN', '');
    const deps = {
      getStatus: { execute: async () => ({ connected: true }) },
      config: { getConfig: async () => ({ timezone: 'UTC', people: [] }) },
      scheduler: { getStatus: () => ({ running: false }) },
    } as unknown as ApiDependencies;
    const server = new AppServer(deps, 0);
    const port = await server.start();
    try {
      const apiMetrics = await fetch(`http://127.0.0.1:${port}/api/metrics`);
      expect(apiMetrics.status).toBe(404);

      const doublePrefixed = await fetch(`http://127.0.0.1:${port}/api/api/identities/diagnostics`);
      expect(doublePrefixed.status).toBe(404);

      const diagnostics = await fetch(`http://127.0.0.1:${port}/api/identities/diagnostics`);
      expect(diagnostics.status).toBe(503); // mounted cleanly, db not configured in minimal deps
    } finally {
      await server.stop();
    }
  });

  it('enforces tenantGuard cross-tenant isolation on /api/* when OIDC user tenant differs from X-Tenant-ID', async () => {
    const pair = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
    const audience = 'workops-api';
    const kid = 'tenant-test-kid';
    const now = Math.floor(Date.now() / 1000);
    const hB64 = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid })).toString('base64url');

    const oidcServer = http.createServer((req, res) => {
      if (req.url === '/discovery/keys') {
        const jwk = pair.publicKey.export({ format: 'jwk' });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ keys: [{ ...jwk, kid, use: 'sig', alg: 'RS256' }] }));
        return;
      }
      res.writeHead(404).end();
    });
    await new Promise<void>((resolve) => oidcServer.listen(0, '127.0.0.1', resolve));
    const oidcPort = (oidcServer.address() as any).port;
    const localIssuer = `http://127.0.0.1:${oidcPort}`;
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('OIDC_ISSUER', localIssuer);
    vi.stubEnv('OIDC_AUDIENCE', audience);

    const pB64Local = Buffer.from(
      JSON.stringify({
        sub: 'dev-tenant-a',
        email: 'dev@tenant-a.test',
        roles: ['Developer'],
        tenantId: 'tenant-a',
        iss: localIssuer,
        aud: audience,
        iat: now - 10,
        exp: now + 3600,
      })
    ).toString('base64url');
    const signerLocal = crypto.createSign('RSA-SHA256');
    signerLocal.update(`${hB64}.${pB64Local}`);
    const localToken = `${hB64}.${pB64Local}.${signerLocal.sign(pair.privateKey).toString('base64url')}`;

    const deps = {
      getStatus: { execute: async () => ({ connected: true }) },
      config: { getConfig: async () => ({ timezone: 'UTC', people: [] }) },
      scheduler: { getStatus: () => ({ running: false }) },
    } as unknown as ApiDependencies;
    const appServer = new AppServer(deps, 0);
    const port = await appServer.start();
    try {
      const crossTenant = await fetch(`http://127.0.0.1:${port}/api/status`, {
        headers: {
          Authorization: `Bearer ${localToken}`,
          'X-Tenant-ID': 'tenant-b',
        },
      });
      expect(crossTenant.status).toBe(403);
      const body = (await crossTenant.json()) as any;
      expect(body.error).toBe('CROSS_TENANT_ACCESS_FORBIDDEN');

      const sameTenant = await fetch(`http://127.0.0.1:${port}/api/status`, {
        headers: {
          Authorization: `Bearer ${localToken}`,
          'X-Tenant-ID': 'tenant-a',
        },
      });
      expect(sameTenant.status).toBe(200);
    } finally {
      await appServer.stop();
      await new Promise<void>((resolve) => oidcServer.close(() => resolve()));
    }
  });

  it('serves built /assets/main.js in non-prod without src/ write-back and returns 404 for missing /assets/*', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('API_AUTH_TOKEN', '');
    const deps = {
      getStatus: { execute: async () => ({ connected: true }) },
      config: { getConfig: async () => ({ timezone: 'UTC', people: [] }) },
      scheduler: { getStatus: () => ({ running: false }) },
    } as unknown as ApiDependencies;
    const server = new AppServer(deps, 0);
    const port = await server.start();
    try {
      expect(fs.existsSync(path.resolve(process.cwd(), 'src/presentation/web/public/assets'))).toBe(false);

      const rootRes = await fetch(`http://127.0.0.1:${port}/`);
      expect(rootRes.status).toBe(200);
      const html = await rootRes.text();
      expect(html).toContain('id="root"');
      expect(html).not.toContain('legacyUiTemplate');

      const missingAsset = await fetch(`http://127.0.0.1:${port}/assets/missing-does-not-exist.js`);
      expect(missingAsset.status).toBe(404);

      const builtMainJs = path.resolve(process.cwd(), 'dist/presentation/web/public/assets/main.js');
      if (fs.existsSync(builtMainJs)) {
        const mainRes = await fetch(`http://127.0.0.1:${port}/assets/main.js`);
        expect(mainRes.status).toBe(200);
        expect(mainRes.headers.get('content-type') || '').toMatch(/javascript/);
      }
    } finally {
      await server.stop();
    }
  });
});
