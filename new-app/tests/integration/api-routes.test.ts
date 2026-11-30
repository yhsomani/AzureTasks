import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { createServer } from 'node:net';
import { AppServer } from '../../src/presentation/api/server';
import { ApiDependencies } from '../../src/presentation/api/routes';

function makeDeps(): ApiDependencies {
  return {
    getStatus: {
      execute: vi.fn(async () => ({
        connected: true,
        projectValid: true,
        workItemTypeValid: true,
        organization: 'Org',
        project: 'Proj',
      })),
    },
    planTasks: {
      execute: vi.fn(async () => ({ todayIso: '2026-10-08', nextThursdayIso: '2026-10-08', personPlans: [] })),
    },
    exploreTasks: {
      execute: vi.fn(async () => ({
        dateRange: { startDate: '2026-10-08', endDate: '2026-10-15', totalDays: 8, workingDays: 6, todayIso: '2026-10-08', nextThursdayIso: '2026-10-15' },
        summary: { totalSelectedUsers: 1, totalWorkingDates: 6, expectedCombinations: 6, existingCombinations: 4, missingCombinations: 2, duplicateCombinations: 0, overallCoveragePercent: 67, stateCounts: { New: 1, Active: 2, Closed: 1, Resolved: 0, Other: 0 }, totalCompletedWork: 16, totalRemainingWork: 8 },
        users: [{ key: 'p1', name: 'Person 1', assignedTo: 'p1@org.com' }],
        dates: [],
        matrix: [],
        detailedTasks: [],
      })),
    },
    getMemberTasks: {
      execute: vi.fn(async (personKey: string) => [{
        id: 700,
        title: `Historical task for ${personKey}`,
        state: 'Closed',
        assignedTo: 'Alex Developer',
        completedWork: 4,
        url: 'https://dev.azure.com/Org/Proj/_workitems/edit/700',
      }]),
    },
    createTasks: {
      execute: vi.fn(async () => ({
        totalCreatedCount: 1,
        totalDuplicateCount: 0,
        totalTaskFailureCount: 0,
        totalSourceFailureCount: 0,
        personResults: [],
      })),
      executeAdHocTask: vi.fn(async () => ({
        success: true,
        task: { id: 999, title: 'Ad-Hoc Task', isoDate: '2026-10-15', url: 'https://dev.azure.com/_workitems/edit/999' },
      })),
    },
    config: {
      getConfig: vi.fn(async () => ({ organization: 'Org', project: 'Proj' })),
      savePeople: vi.fn(async () => ({ message: 'ok', people: [] })),
      saveSettings: vi.fn(async () => ({ message: 'ok' })),
      savePat: vi.fn(async () => ({ message: 'ok', patMasked: 'abcd...wxyz' })),
    },
    repairRelations: {
      execute: vi.fn(async () => ({ total: 1, repaired: 1, partial: 0, failed: 0, skipped: 0, rows: [] })),
    },
    journal: {
      record: vi.fn(async () => {}),
      getEntries: vi.fn(async () => []),
      getUnfinishedRelations: vi.fn(async () => []),
      markRepaired: vi.fn(async () => true),
      exportCsv: vi.fn(async () => 'a,b\n1,2'),
      exportJson: vi.fn(async () => '[]'),
    },
    scheduler: {
      getStatus: vi.fn(() => ({ running: false, timezone: 'UTC', startTime: '09:30', autoStart: false })),
      start: vi.fn(),
      stop: vi.fn(),
      setSchedule: vi.fn(),
      configure: vi.fn(async () => {}),
      triggerRunNow: vi.fn(async () => ({ success: true, message: 'Executed' })),
      triggerAutoActiveNow: vi.fn(async () => ({ success: true, message: 'Auto-activation executed' })),
      triggerAutoCloseNow: vi.fn(async () => ({ success: true, message: 'Auto-close executed' })),
    },
    activateDailyTasks: {
      execute: vi.fn(async () => ({
        targetDate: '2026-10-15',
        timezone: 'Asia/Kolkata',
        dryRun: false,
        totalFound: 1,
        totalActivated: 1,
        totalAlreadyActive: 0,
        totalFailed: 0,
        results: [],
      })),
    },
    closeDailyTasks: {
      execute: vi.fn(async () => ({
        targetDate: '2026-10-15',
        timezone: 'Asia/Kolkata',
        dryRun: false,
        totalFound: 1,
        totalClosed: 1,
        totalAlreadyClosed: 0,
        totalFailed: 0,
        results: [],
      })),
    },
    githubClient: {
      resolveUserByEmail: vi.fn(async () => 'test_user'),
      getPrDeliverablesForDate: vi.fn(async () => ({
        username: 'test_user',
        sourceDate: '2026-10-15',
        isToday: true,
        pullRequests: [],
        htmlDescription: '<p>PRs</p>',
        summaryText: 'PRs found',
      })),
    },
    checkDatabase: vi.fn(async () => true),
    checkSecretManager: vi.fn(async () => true),
    checkLockManager: vi.fn(async () => true),
  } as unknown as ApiDependencies;
}

let deps: ApiDependencies;
let server: AppServer;
let base: string;

beforeAll(async () => {
  process.env.WRITES_PAUSED = 'false';
  deps = makeDeps();
  server = new AppServer(deps, 0); // ephemeral port
  const port = await server.start();
  base = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  delete process.env.WRITES_PAUSED;
  await server.stop();
});

type TestResponse = Omit<Response, 'json'> & { json(): Promise<any> };
const json = async (path: string, init?: RequestInit): Promise<TestResponse> =>
  fetch(base + path, init) as unknown as Promise<TestResponse>;

describe('API routes', () => {
  it('fails rather than changing ports when strict port ownership is required', async () => {
    const occupied = createServer();
    await new Promise<void>((resolve, reject) => {
      occupied.once('error', reject);
      occupied.listen(0, '127.0.0.1', () => resolve());
    });
    const address = occupied.address();
    if (!address || typeof address === 'string') throw new Error('Expected a TCP address');
    process.env.STRICT_PORT = 'true';
    const isolated = new AppServer(makeDeps(), address.port);

    try {
      await expect(isolated.start()).rejects.toMatchObject({ code: 'EADDRINUSE' });
    } finally {
      delete process.env.STRICT_PORT;
      await new Promise<void>((resolve, reject) => occupied.close((error) => error ? reject(error) : resolve()));
    }
  });

  it('enforces explicit read-only deployment mode before mutation handlers', async () => {
    const isolated = new AppServer(makeDeps(), 0, { readOnly: true });
    const port = await isolated.start();
    try {
      const session = await fetch(`http://127.0.0.1:${port}/api/session`);
      const sessionBody = await session.json() as { data: { role: string } };
      expect(sessionBody.data.role).toBe('viewer');
      const write = await fetch(`http://127.0.0.1:${port}/api/tasks/execute`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: true, all: true }),
      });
      expect(write.status).toBe(403);
      const preview = await fetch(`http://127.0.0.1:${port}/api/tasks/plan`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ all: true }),
      });
      expect(preview.status).toBe(200);
    } finally {
      await isolated.stop();
    }
  });

  it('enforces WRITES_PAUSED for every embedded server instance', async () => {
    process.env.WRITES_PAUSED = 'true';
    const isolated = new AppServer(makeDeps(), 0);
    try {
      const port = await isolated.start();
      const write = await fetch(`http://127.0.0.1:${port}/api/tasks/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: true, all: true }),
      });
      expect(write.status).toBe(403);
    } finally {
      process.env.WRITES_PAUSED = 'false';
      await isolated.stop();
    }
  });

  it('rejects direct task execution that bypasses an immutable plan token', async () => {
    const create = vi.mocked(deps.createTasks!.execute);
    const before = create.mock.calls.length;

    const response = await json('/api/tasks/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: true, all: true }),
    });
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.error.code).toBe('PLAN_REQUIRED');
    expect(create.mock.calls.length).toBe(before);
  });

  it('coalesces overlapping identical Explorer requests without retaining completed responses', async () => {
    const execute = vi.spyOn(deps.exploreTasks, 'execute');
    const original = execute.getMockImplementation();
    execute.mockImplementationOnce(async input => {
      await new Promise(resolve => setTimeout(resolve, 40));
      return original!(input);
    });
    const before = execute.mock.calls.length;
    const responses = await Promise.all(Array.from({ length: 5 }, () => json('/api/explorer?preset=today')));
    expect(responses.every(response => response.status === 200)).toBe(true);
    expect(responses[0].headers.get('server-timing')).toMatch(/^coverage;dur=\d+(\.\d+)?$/);
    expect(responses[0].headers.get('cache-control')).toBe('private, no-store');
    expect(execute.mock.calls.length - before).toBe(1);
    await json('/api/explorer?preset=today');
    expect(execute.mock.calls.length - before).toBe(2);
  });

  it('GET /api/tasks/member returns the selected member task list', async () => {
    const response = await json('/api/tasks/member?personKey=alex');
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(body.data.tasks).toEqual([expect.objectContaining({
      id: 700,
      state: 'Closed',
      title: 'Historical task for alex',
    })]);
    expect(deps.getMemberTasks!.execute).toHaveBeenCalledWith('alex');
  });

  it('GET /api/tasks/member requires a member key', async () => {
    const response = await json('/api/tasks/member');
    expect(response.status).toBe(400);
    expect((await response.json()).error).toContain('personKey is required');
  });

  it('GET /api/health', async () => {
    const res = await json('/api/health');
    expect(res.status).toBe(200);
    expect((await res.json()).status).toBe('alive');
  });

  it('does not grant cross-origin browser access by default', async () => {
    const res = await json('/api/health', {
      headers: { Origin: 'https://attacker.example.invalid' },
    });
    expect(res.headers.get('access-control-allow-origin')).toBeNull();
  });

  it('returns JSON 404 for an unknown API route rather than the dashboard HTML', async () => {
    const response = await json('/api/not-a-real-endpoint');
    expect(response.status).toBe(404);
    expect(response.headers.get('content-type')).toContain('application/json');
    const body = await response.json();
    expect(body.success).toBe(false);
  });

  it('does not return a success-shaped HTML response for an unknown API mutation', async () => {
    const response = await json('/api/not-a-real-mutation', { method: 'POST' });
    expect(response.status).toBe(404);
    expect((await response.json()).success).toBe(false);
  });

  it('GET /api/status wraps use-case output', async () => {
    const res = await json('/api/status');
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.organization).toBe('Org');
  });

  it('POST /api/tasks/plan defaults to all people', async () => {
    const res = await json('/api/tasks/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(200);
    expect((deps.planTasks.execute as any).mock.calls[0][0]).toMatchObject({ all: true });
  });

  it('POST /api/tasks/plan returns 400 on use-case failure', async () => {
    (deps.planTasks.execute as any).mockRejectedValueOnce(new Error('no PAT'));
    const res = await json('/api/tasks/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain('no PAT');
  });

  it('rejects mutations without explicit operator confirmation while permitting read-only previews', async () => {
    const mutations = [
      ['/api/explorer/create-missing', { personKeys: ['p1'] }],
      ['/api/tasks/close-today', { all: true, dryRun: false }],
    ] as const;
    vi.mocked(deps.createTasks.execute).mockClear();
    vi.mocked(deps.closeDailyTasks!.execute).mockClear();
    for (const [path, body] of mutations) {
      const response = await json(path, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body) });
      const payload = await response.json();
      if (path === '/api/explorer/create-missing') {
        expect(response.status).toBe(409);
        expect(payload.error.code).toBe('PLAN_REQUIRED');
      } else {
        expect(response.status).toBe(400);
        expect(payload.error).toContain('confirm=true');
      }
    }
    expect(deps.createTasks.execute).not.toHaveBeenCalled();
    expect(deps.closeDailyTasks!.execute).not.toHaveBeenCalled();
  });

  it('blocks every legacy provider-write route that bypasses a stored plan', async () => {
    const cases = [
      ['/api/tasks/adhoc', { personKey: 'p1', targetIsoDate: '2026-10-15', confirm: true }],
      ['/api/tasks/repair', { confirm: true }],
      ['/api/tasks/close-today', { personKeys: ['p1'], confirm: true }],
      ['/api/tasks/activate-today', { personKeys: ['p1'], confirm: true }],
      ['/api/explorer/create-missing', { personKeys: ['p1'], confirm: true }],
      ['/api/scheduler/toggle', { enabled: true, persist: true }],
      ['/api/scheduler/run-now', { all: true, confirm: true }],
      ['/api/scheduler/trigger-autoactive', { all: true, confirm: true }],
      ['/api/scheduler/trigger-autoclose', { all: true, confirm: true }],
    ] as const;

    for (const [path, payload] of cases) {
      const response = await json(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      expect(response.status, path).toBe(409);
      expect(body.error.code, path).toBe('PLAN_REQUIRED');
    }

    expect(deps.createTasks!.executeAdHocTask).not.toHaveBeenCalled();
    expect(deps.repairRelations!.execute).not.toHaveBeenCalled();
    expect(deps.closeDailyTasks!.execute).not.toHaveBeenCalled();
    expect(deps.activateDailyTasks!.execute).not.toHaveBeenCalled();
    expect(deps.createTasks!.execute).not.toHaveBeenCalled();
    expect(deps.scheduler.start).not.toHaveBeenCalled();
    expect(deps.scheduler.triggerRunNow).not.toHaveBeenCalled();
    expect(deps.scheduler.triggerAutoActiveNow).not.toHaveBeenCalled();
    expect(deps.scheduler.triggerAutoCloseNow).not.toHaveBeenCalled();
  });

  it('keeps stored-plan execution disabled until the real use case is composed', async () => {
    vi.mocked(deps.createTasks.execute).mockClear();
    const response = await json('/api/tasks/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ planToken: 'signed-token', confirm: true }),
    });

    expect(response.status).toBe(500);
    expect((await response.json()).error).toContain('not configured');
    expect(deps.createTasks.execute).not.toHaveBeenCalled();
  });

  it('rejects an empty explicit task-planning selection rather than planning for everyone', async () => {
    vi.mocked(deps.planTasks.execute).mockClear();
    const response = await json('/api/tasks/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ personKeys: [] }),
    });
    expect(response.status).toBe(400);
    expect(deps.planTasks.execute).not.toHaveBeenCalled();
  });


  it('GET /api/explorer delegates to exploreTasks use case with query params', async () => {
    const res = await json('/api/explorer?preset=current_month&users=p1,p2');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.summary.overallCoveragePercent).toBe(67);
    expect((deps.exploreTasks.execute as any).mock.calls[0][0]).toMatchObject({
      preset: 'current_month',
      personKeys: ['p1', 'p2'],
    });
  });

  it('GET /api/journal reports counts', async () => {
    (deps.journal.getEntries as any).mockResolvedValueOnce([{ runId: 'r' }]);
    const res = await json('/api/journal?limit=10');
    const body = await res.json();
    expect(body.data.totalEntries).toBe(1);
    expect(body.data.entries).toHaveLength(1);
  });

  it('accepts positive integer pagination limits on journal and live logs', async () => {
    const journal = await json('/api/journal?limit=10');
    expect(journal.status).toBe(200);
    expect((await journal.json()).success).toBe(true);

    const logs = await json('/api/logs/recent?limit=25');
    expect(logs.status).toBe(200);
    expect((await logs.json()).success).toBe(true);
  });

  it('rejects malformed or out-of-range pagination limits with HTTP 400', async () => {
    for (const route of ['/api/journal', '/api/logs/recent']) {
      for (const limit of ['0', '-1', '1garbage', '999999', '1.5']) {
        const res = await json(`${route}?limit=${limit}`);
        expect(res.status).toBe(400);
        expect((await res.json()).error).toContain('positive integer');
      }
    }
  });

  it('GET /api/journal/export?format=csv sets a download header', async () => {
    const res = await json('/api/journal/export?format=csv');
    expect(res.headers.get('content-type')).toContain('text/csv');
    expect(res.headers.get('content-disposition')).toContain('attachment');
  });

  it('does not enable the legacy scheduler without a stored plan/occurrence protocol', async () => {
    vi.mocked(deps.scheduler.start).mockClear();
    const res = await json('/api/scheduler/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true, persist: true }),
    });
    expect(res.status).toBe(409);
    expect((await res.json()).error.code).toBe('PLAN_REQUIRED');
    expect(deps.scheduler.start).not.toHaveBeenCalled();
  });

  it('rejects truthy string booleans for scheduler mutating controls', async () => {
    const toggle = deps.scheduler.start as any;
    toggle.mockClear();
    const response = await json('/api/scheduler/toggle', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enable: 'false', persist: 'true' }),
    });
    expect(response.status).toBe(400);
    expect(toggle).not.toHaveBeenCalled();
    const conf = deps.scheduler.configure as any;
    conf.mockClear();
    const configResponse = await json('/api/scheduler/config', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ autoClose: 'false' }),
    });
    expect(configResponse.status).toBe(400);
    expect(conf).not.toHaveBeenCalled();
  });

  it('POST /api/scheduler/config reconfigures schedule settings', async () => {
    const res = await json('/api/scheduler/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ startTime: '10:15', timezone: 'Asia/Kolkata', autoStart: true }),
    });
    expect(res.status).toBe(200);
    expect((deps.scheduler.configure as any)).toHaveBeenCalledWith({
      startTime: '10:15',
      timezone: 'Asia/Kolkata',
      autoStart: true,
    });
  });

  it('requires a stored plan for EOD writes while allowing read-only preview', async () => {
    const previous = vi.mocked(deps.closeDailyTasks!.execute);
    previous.mockClear();
    const payload = { dryRun: false, all: true, confirm: true, asOf: '2020-01-02' };
    const rejected = await json('/api/tasks/close-today', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(rejected.status).toBe(400);
    expect((await rejected.json()).error).toContain('current configured workday');
    expect(previous).not.toHaveBeenCalled();
    const preview = await json('/api/tasks/close-today', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, dryRun: true }),
    });
    expect(preview.status).toBe(200);
  });

  it('does not delegate a direct EOD write to the lifecycle use case', async () => {
    vi.mocked(deps.closeDailyTasks!.execute).mockClear();
    const res = await json('/api/tasks/close-today', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dryRun: false, all: true, confirm: true }),
    });
    expect(res.status).toBe(409);
    expect((await res.json()).error.code).toBe('PLAN_REQUIRED');
    expect(deps.closeDailyTasks?.execute).not.toHaveBeenCalled();
  });

  it('rejects EOD remote writes without an explicit member or all=true scope', async () => {
    const close = deps.closeDailyTasks?.execute as any;
    close.mockClear();
    const res = await json('/api/tasks/close-today', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dryRun: false }),
    });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toContain('confirm=true');
    expect(close).not.toHaveBeenCalled();
  });

  it('permits a read-only all-member EOD preview without a mutation scope', async () => {
    const res = await json('/api/tasks/close-today', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dryRun: true }),
    });
    expect(res.status).toBe(200);
    expect(deps.closeDailyTasks?.execute).toHaveBeenCalledWith(
      expect.objectContaining({ dryRun: true })
    );
  });

  it('blocks unconfirmed repair and scheduler remote operations before use-case execution', async () => {
    const repair = deps.repairRelations?.execute as any;
    const schedule = deps.scheduler.triggerRunNow as any;
    const closure = deps.scheduler.triggerAutoCloseNow as any;
    repair.mockClear();
    schedule.mockClear();
    closure.mockClear();
    for (const path of ['/api/tasks/repair', '/api/scheduler/run-now', '/api/scheduler/trigger-autoclose']) {
      const res = await json(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      expect(res.status).toBe(409);
      expect((await res.json()).error.code).toBe('PLAN_REQUIRED');
    }
    expect(repair).not.toHaveBeenCalled();
    expect(schedule).not.toHaveBeenCalled();
    expect(closure).not.toHaveBeenCalled();
  });

  it('GET /api/github/test-user resolves user and returns deliverables', async () => {
    const res = await json('/api/github/test-user?email=test%40org.com');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.username).toBe('test_user');
    expect(deps.githubClient?.resolveUserByEmail).toHaveBeenCalledWith('test@org.com');
  });

  it('coalesces concurrent identical daily PR reads before invoking GitHub', async () => {
    const summary = vi.fn(async () => {
      await new Promise(resolve => setTimeout(resolve, 25));
      return {
        targetDate: '2026-11-25', timezone: 'Asia/Kolkata',
        totalPrsToday: 0, totalOpenPrsToday: 0, totalMergedPrsToday: 0, members: [],
      };
    });
    (deps.githubClient as any).getDailyPullRequestsSummary = summary;
    (deps.config.getConfig as any).mockResolvedValueOnce({
      timezone: 'Asia/Kolkata', githubOrg: 'org', people: [],
    }).mockResolvedValueOnce({
      timezone: 'Asia/Kolkata', githubOrg: 'org', people: [],
    });

    const [first, second] = await Promise.all([
      json('/api/github/daily-prs?date=2026-11-25'),
      json('/api/github/daily-prs?date=2026-11-25'),
    ]);

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(summary).toHaveBeenCalledTimes(1);
  });

  it('GET /api/logs/stream responds as an SSE stream', async () => {
    const controller = new AbortController();
    const res = await fetch(base + '/api/logs/stream', { signal: controller.signal });
    expect(res.headers.get('content-type')).toContain('text/event-stream');
    controller.abort();
  });

  it('distinguishes liveness from live Azure DevOps readiness', async () => {
    const health = await json('/api/health');
    expect(health.status).toBe(200);
    expect((await health.json()).status).toBe('alive');

    (deps.getStatus.execute as any).mockResolvedValueOnce({
      connected: false, projectValid: false, workItemTypeValid: false,
    });
    const unavailable = await json('/api/ready');
    expect(unavailable.status).toBe(503);
    const body = await unavailable.json();
    expect(body.data.status).toBe('unavailable');
    expect(body.data.checks.azureApi).toBe('down');
  });

  it('GET /api/ready returns 200 with all checks up on healthy dependencies', async () => {
    const res = await json('/api/ready');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
    expect(body.status).toBe('ready');
    expect(body.data.status).toBe('ready');
    expect(body.data.azureDevOpsConnected).toBe(true);
    expect(body.data.checks).toEqual({
      database: 'up',
      secretManager: 'up',
      azureApi: 'up',
      lockManager: 'up',
    });
  });

  it('GET /api/ready returns 503 when database check fails', async () => {
    (deps.checkDatabase as any).mockResolvedValueOnce(false);
    const res = await json('/api/ready');
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.success).toBe(false);
    expect(body.status).toBe('not_ready');
    expect(body.data.status).toBe('unavailable');
    expect(body.data.checks.database).toBe('down');
    expect(body.data.checks.secretManager).toBe('up');
    expect(body.data.checks.azureApi).toBe('up');
    expect(body.data.checks.lockManager).toBe('up');
  });

  it('GET /api/ready returns 503 when database check throws an exception', async () => {
    (deps.checkDatabase as any).mockRejectedValueOnce(new Error('SQLite connection terminated'));
    const res = await json('/api/ready');
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.status).toBe('not_ready');
    expect(body.data.checks.database).toBe('down');
  });

  it('GET /api/ready returns 503 when secret manager check fails', async () => {
    (deps.checkSecretManager as any).mockResolvedValueOnce(false);
    const res = await json('/api/ready');
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.data.checks.secretManager).toBe('down');
    expect(body.data.checks.database).toBe('up');
  });

  it('GET /api/ready returns 503 when lock manager check fails', async () => {
    (deps.checkLockManager as any).mockResolvedValueOnce(false);
    const res = await json('/api/ready');
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.data.checks.lockManager).toBe('down');
    expect(body.data.checks.database).toBe('up');
  });

  it('GET /api/ready returns 503 when Azure DevOps API is disconnected', async () => {
    (deps.getStatus.execute as any).mockResolvedValueOnce({
      connected: false,
      projectValid: false,
      workItemTypeValid: false,
    });
    const res = await json('/api/ready');
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.data.checks.azureApi).toBe('down');
    expect(body.data.azureDevOpsConnected).toBe(false);
  });

  it('GET /api/ready reflects multiple simultaneous failures', async () => {
    (deps.checkDatabase as any).mockResolvedValueOnce(false);
    (deps.checkSecretManager as any).mockResolvedValueOnce(false);
    const res = await json('/api/ready');
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.data.checks.database).toBe('down');
    expect(body.data.checks.secretManager).toBe('down');
    expect(body.data.checks.lockManager).toBe('up');
    expect(body.data.checks.azureApi).toBe('up');
  });

  it('serves the SPA at /', async () => {
    const res = await json('/');
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('3in1 Work');
  });
});

describe('API auth (HTTP Basic, opt-in via API_AUTH_TOKEN)', () => {
  let authServer: AppServer;
  let authDeps: ApiDependencies;
  let authBase: string;
  const prev = { token: process.env.API_AUTH_TOKEN, user: process.env.API_AUTH_USER };

  beforeAll(async () => {
    process.env.API_AUTH_TOKEN = 'sekret';
    process.env.API_AUTH_USER = 'admin';
    authDeps = makeDeps();
    authServer = new AppServer(authDeps, 0);
    const port = await authServer.start();
    authBase = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await authServer.stop();
    if (prev.token === undefined) delete process.env.API_AUTH_TOKEN;
    else process.env.API_AUTH_TOKEN = prev.token;
    if (prev.user === undefined) delete process.env.API_AUTH_USER;
    else process.env.API_AUTH_USER = prev.user;
  });

  const basic = (creds: string) => ({
    Authorization: `Basic ${Buffer.from(creds).toString('base64')}`,
  });

  it('rejects unauthenticated API calls with a Basic challenge', async () => {
    const res = await fetch(authBase + '/api/status');
    expect(res.status).toBe(401);
    expect(res.headers.get('www-authenticate')).toContain('Basic');
  });

  it('accepts the correct credentials', async () => {
    const res = await fetch(authBase + '/api/status', { headers: basic('admin:sekret') });
    expect(res.status).toBe(200);
    expect(((await res.json()) as any).success).toBe(true);
  });

  it('rejects credentialed cross-origin scheduler POST before any mutation runs', async () => {
    vi.mocked(authDeps.scheduler.triggerRunNow!).mockClear();
    const res = await fetch(authBase + '/api/scheduler/run-now', {
      method: 'POST',
      headers: { ...basic('admin:sekret'), Origin: 'https://attacker.example.invalid' },
    });
    expect(res.status).toBe(403);
    expect(((await res.json()) as any).success).toBe(false);
    expect(authDeps.scheduler.triggerRunNow).not.toHaveBeenCalled();
  });

  it('rejects Origin: null and a forged similar-host origin', async () => {
    for (const origin of ['null', new URL(authBase).origin + '.attacker.example.invalid']) {
      const res = await fetch(authBase + '/api/scheduler/run-now', {
        method: 'POST',
        headers: { ...basic('admin:sekret'), Origin: origin },
      });
      expect(res.status).toBe(403);
    }
  });

  it('rejects browser Fetch Metadata cross-site mutations without Origin', async () => {
    const res = await fetch(authBase + '/api/scheduler/run-now', {
      method: 'POST',
      headers: { ...basic('admin:sekret'), 'Sec-Fetch-Site': 'cross-site' },
    });
    expect(res.status).toBe(403);
  });

  it('passes same-origin and CLI boundary checks before requiring an immutable plan', async () => {
    vi.mocked(authDeps.scheduler.triggerRunNow!).mockClear();
    const ownOrigin = new URL(authBase).origin;
    const sameOrigin = await fetch(authBase + '/api/scheduler/run-now', {
      method: 'POST',
      headers: { ...basic('admin:sekret'), 'Content-Type': 'application/json', Origin: ownOrigin, 'Sec-Fetch-Site': 'same-origin' },
      body: JSON.stringify({ confirm: true, all: true }),
    });
    expect(sameOrigin.status).toBe(409);
    expect((await sameOrigin.json()).error.code).toBe('PLAN_REQUIRED');
    const cli = await fetch(authBase + '/api/scheduler/run-now', {
      method: 'POST',
      headers: { ...basic('admin:sekret'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: true, all: true }),
    });
    expect(cli.status).toBe(409);
    expect((await cli.json()).error.code).toBe('PLAN_REQUIRED');
    expect(authDeps.scheduler.triggerRunNow).not.toHaveBeenCalled();
  });

  it('rejects wrong credentials', async () => {
    const res = await fetch(authBase + '/api/status', { headers: basic('admin:wrong') });
    expect(res.status).toBe(401);
  });

  it('keeps the health probe public', async () => {
    const res = await fetch(authBase + '/api/health');
    expect(res.status).toBe(200);
  });
});
