import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CloseDailyTasksUseCase } from '../../src/application/use-cases/close-daily-tasks.js';
import { DatePlanningService } from '../../src/domain/index.js';
import { AppConfig, WorkItemRepository } from '../../src/domain/ports/repositories.js';
import { GitHubClient } from '../../src/infrastructure/github/github-client.js';

describe('CloseDailyTasksUseCase', () => {
  const baseConfig: AppConfig = {
    organization: 'BFLDevOpsOrg',
    project: '3in1_Agile_Projects',
    baseUrl: 'https://dev.azure.com',
    workItemType: '3in1 Task',
    taskSeries: '3in1_PWA_MyAccount',
    titlePrefix: '3in1_PWA_MyAccount |',
    startTime: '09:30',
    timezone: 'Asia/Kolkata',
    skipWeekends: true,
    stopDay: 'Thursday',
    stopDayOfWeek: 4,
    thursdayMode: 'CURRENT',
    defaultState: 'New',
    autoClose: true,
    autoCloseStartTime: '18:15',
    autoCloseEndTime: '18:45',
    copyEstimates: true,
    resetActualWork: true,
    maxRetries: 3,
    initialRetryDelayMs: 100,
    githubUserSuffix: '_bflghec',
    tenantLifecycleMapping: {
      create: { toState: 'New' },
      activate: { fromStates: ['New'], toState: 'Active' },
      close: { fromStates: ['Active'], toState: 'Closed', setRemainingWorkToZero: true },
    },
    people: [
      {
        key: 'alex_dev',
        name: 'Alex Developer',
        assignedTo: 'alex.developer@example.com',
        role: 'Dev On-Role',
        enabled: true,
        autoCloseEnabled: true,
      },
      {
        key: 'sam_lead',
        name: 'Sam Lead',
        assignedTo: 'sam.lead@example.com',
        role: 'SDM',
        enabled: true,
        autoCloseEnabled: true,
      },
    ],
  };

  let mockWorkItemRepo: WorkItemRepository;
  let mockGitHubClient: any;
  let datePlanning: DatePlanningService;

  beforeEach(() => {
    mockWorkItemRepo = {
      validateProject: vi.fn(),
      validateWorkItemType: vi.fn(),
      findLatestTaskForPerson: vi.fn(),
      discoverLatestTasksForPeople: vi.fn(),
      getExistingTasksForPerson: vi.fn(),
      findCandidateTasks: vi.fn(),
      getWorkItem: vi.fn(async (id: number) => {
        const lastCall = (mockWorkItemRepo.findCandidateTasks as any).mock.results.at(-1);
        const candidates = lastCall ? await lastCall.value : [];
        const item = candidates.find((candidate: any) => candidate.id === id);
        if (!item) throw new Error(`Fixture work item #${id} not found`);
        return item;
      }),
      createWorkItemWithReconciliation: vi.fn(),
      copyRelations: vi.fn(),
      patchWorkItem: vi.fn().mockResolvedValue({ id: 12345 }),
    };

    mockGitHubClient = {
      resolveUserByEmail: vi.fn().mockImplementation((email: string) => {
        if (email.includes('alex')) return 'alex-developer_bflghec';
        if (email.includes('sam')) return 'sam-lead_bflghec';
        return null;
      }),
      getPrDeliverablesForDate: vi.fn().mockImplementation((username: string, date: string) => {
        if (username === 'alex-developer_bflghec') {
          return {
            username,
            sourceDate: date,
            isToday: true,
            pullRequests: [{ number: 99, title: 'feat: add task close' }],
            htmlDescription: '<div><p>Daily Deliverables &amp; Pull Requests (2026-10-15)</p><ul><li>PR #99</li></ul></div>',
            summaryText: '1 PR(s) created today: #99',
          };
        }
        return {
          username,
          sourceDate: date,
          isToday: false,
          pullRequests: [],
          htmlDescription: '<div><p>Daily Deliverables &amp; Activities (2026-10-15)</p><p>No Pull Requests were created today. Scheduled development, code review, bug fixes, and verification tasks completed as planned.</p></div>',
          summaryText: 'No PRs created today. Daily engineering deliverables executed as planned.',
        };
      }),
    };

    datePlanning = new DatePlanningService();
  });

  it('does not close another work-item series just because the assigned person and date match', async () => {
    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue([
      {
        id: 8001,
        rev: 1,
        fields: {
          'System.Title': 'Unrelated_Project | 15 Oct',
          'System.AssignedTo': 'alex.developer@example.com',
          'System.State': 'Active',
          'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
        },
      },
    ]);
    const useCase = new CloseDailyTasksUseCase(
      baseConfig, mockWorkItemRepo, datePlanning, mockGitHubClient as GitHubClient
    );
    const result = await useCase.execute({
      asOf: '2026-10-15',
      personKeys: ['alex_dev'],
      dryRun: false,
    });
    expect(result.totalFound).toBe(0);
    expect(result.totalClosed).toBe(0);
    expect(mockWorkItemRepo.patchWorkItem).not.toHaveBeenCalled();
  });

  it('closes without fabricating remaining or completed work hours', async () => {
    const targetDate = '2026-10-15';
    const candidateTasks = [
      {
        id: 5001,
        rev: 1,
        fields: {
          'System.Id': 5001,
          'System.Title': '3in1_PWA_MyAccount | 15-10-2026',
          'System.AssignedTo': 'alex.developer@example.com',
          'System.State': 'Active',
          'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
          'Microsoft.VSTS.Scheduling.RemainingWork': 4,
          'Microsoft.VSTS.Scheduling.CompletedWork': 4,
        },
      },
    ];

    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue(candidateTasks);

    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient
    );

    const legacyInput = {
      asOf: targetDate,
      personKeys: ['alex_dev'],
      bypassRules: true,
    };
    const output = await useCase.execute(legacyInput);

    expect(output.totalFound).toBe(1);
    expect(output.totalClosed).toBe(1);
    expect(output.totalFailed).toBe(0);

    const result = output.results[0];
    expect(result.status).toBe('closed');
    expect(result.taskId).toBe(5001);
    expect(result.remainingWork).toBe(0);
    expect(result.completedWork).toBe(4);
    expect(result.actualStartDate).toBe('');
    expect(result.githubUsername).toBe('alex-developer_bflghec');
    expect(result.isTodayPr).toBe(true);

    // Workflow bypass stays disabled, even when a legacy caller requests it.
    expect(mockWorkItemRepo.patchWorkItem).toHaveBeenCalledTimes(1);
    const [callId, ops, options] = (mockWorkItemRepo.patchWorkItem as any).mock.calls[0];
    expect(callId).toBe(5001);
    expect(options).toEqual({ bypassRules: false });

    // Verify atomic patch operations
    const opMap = new Map(ops.map((o: any) => [o.path, o.value]));
    expect(ops[0]).toEqual({ op: 'test', path: '/rev', value: 1 });
    expect(opMap.get('/fields/Microsoft.VSTS.Scheduling.RemainingWork')).toBe(0);
    expect(opMap.has('/fields/Microsoft.VSTS.Scheduling.CompletedWork')).toBe(false);
    expect(opMap.has('/fields/Custom.ActualStartdate')).toBe(false);
    expect(opMap.has('/fields/Custom.ActualEnddate')).toBe(false);
    expect(opMap.has('/fields/Microsoft.VSTS.Common.ClosedDate')).toBe(false);
    expect(opMap.get('/fields/System.State')).toBe('Closed');
    expect(opMap.has('/fields/System.Reason')).toBe(false);
    expect(opMap.has('/fields/System.Description')).toBe(false);
    expect(opMap.get('/fields/System.History')).toContain('Remaining Work set to 0h');
    expect(opMap.get('/fields/System.History')).toContain('Recorded completed work and actual dates preserved');
  });

  it('properly generates current-day deliverable description when individual user has no PRs today', async () => {
    const targetDate = '2026-10-15';
    const candidateTasks = [
      {
        id: 5002,
        rev: 1,
        fields: {
          'System.Id': 5002,
          'System.Title': '3in1_PWA_MyAccount | 15-10-2026',
          'System.AssignedTo': 'sam.lead@example.com',
          'System.State': 'Active',
          'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
        },
      },
    ];

    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue(candidateTasks);

    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient
    );

    const output = await useCase.execute({
      asOf: targetDate,
      personKeys: ['sam_lead'],
    });

    expect(output.totalClosed).toBe(1);
    const result = output.results[0];
    expect(result.isTodayPr).toBe(false);
    expect(result.prCount).toBe(0);
    expect(result.prSourceDate).toBe('2026-10-15');
    expect(result.htmlDescription).toContain('No Pull Requests were created today');
    const [, ops] = (mockWorkItemRepo.patchWorkItem as any).mock.calls[0];
    expect(ops.some((op: any) => op.path === '/fields/System.Description')).toBe(false);
    expect(ops.some((op: any) => op.path === '/fields/Custom.ActualEnddate')).toBe(false);
  });

  it('sets remaining work to 0 while preserving unknown completed hours', async () => {
    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue([{
      id: 5022,
      rev: 1,
      fields: {
        'System.Title': '3in1_PWA_MyAccount | 15 Oct 2026',
        'System.AssignedTo': 'alex.developer@example.com',
        'System.State': 'Active',
        'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
      },
    }]);
    const output = await new CloseDailyTasksUseCase(
      baseConfig, mockWorkItemRepo, datePlanning, mockGitHubClient as GitHubClient
    ).execute({ asOf: '2026-10-15', personKeys: ['alex_dev'] });
    expect(output.totalClosed).toBe(1);
    expect(output.results[0].completedWork).toBeNull();
    expect(output.results[0].remainingWork).toBe(0);
    const [, ops] = (mockWorkItemRepo.patchWorkItem as any).mock.calls[0];
    expect(ops.find((op: any) => op.path === '/fields/System.History').value).toContain('Recorded completed work and actual dates preserved');
  });

  it('skips tasks that are already Closed without calling patch', async () => {
    const targetDate = '2026-10-15';
    const candidateTasks = [
      {
        id: 5003,
        rev: 1,
        fields: {
          'System.Id': 5003,
          'System.Title': '3in1_PWA_MyAccount | Oct 15',
          'System.AssignedTo': 'alex.developer@example.com',
          'System.State': 'Closed',
          'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
        },
      },
    ];

    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue(candidateTasks);

    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient
    );

    const output = await useCase.execute({ asOf: targetDate });

    expect(output.totalAlreadyClosed).toBe(1);
    expect(output.totalClosed).toBe(0);
    expect(mockWorkItemRepo.patchWorkItem).not.toHaveBeenCalled();
    expect(output.results[0].status).toBe('already_closed');
  });

  it('skips tasks that are in Done/Resolved/Completed states or have ClosedDate without calling patch', async () => {
    const targetDate = '2026-10-15';
    const candidateTasks = [
      {
        id: 5010,
        rev: 1,
        fields: {
          'System.Id': 5010,
          'System.Title': '3in1_PWA_MyAccount | Oct 15',
          'System.AssignedTo': 'alex.developer@example.com',
          'System.State': 'Done',
          'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
        },
      },
      {
        id: 5011,
        rev: 1,
        fields: {
          'System.Id': 5011,
          'System.Title': '3in1_PWA_MyAccount | Oct 15',
          'System.AssignedTo': 'sam.lead@example.com',
          'System.State': 'Active',
          'Custom.ActualEnddate': '2026-10-15T13:00:00Z',
          'Microsoft.VSTS.Common.ClosedDate': '2026-10-15T13:00:00Z',
          'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
        },
      },
    ];

    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue(candidateTasks);

    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient
    );

    const output = await useCase.execute({ asOf: targetDate });

    expect(output.totalAlreadyClosed).toBe(2);
    expect(output.totalClosed).toBe(0);
    expect(mockWorkItemRepo.patchWorkItem).not.toHaveBeenCalled();
    expect(output.results[0].status).toBe('already_closed');
    expect(output.results[1].status).toBe('already_closed');
  });

  it('runs simulation in dry-run mode without modifying Azure DevOps', async () => {
    const targetDate = '2026-10-15';
    const candidateTasks = [
      {
        id: 5004,
        rev: 1,
        fields: {
          'System.Id': 5004,
          'System.Title': '3in1_PWA_MyAccount | 15-10-2026',
          'System.AssignedTo': 'alex.developer@example.com',
          'System.State': 'Active',
          'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
        },
      },
    ];

    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue(candidateTasks);

    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient
    );

    const output = await useCase.execute({
      asOf: targetDate,
      dryRun: true,
    });

    expect(output.dryRun).toBe(true);
    expect(output.results[0].status).toBe('simulated');
    expect(mockWorkItemRepo.patchWorkItem).not.toHaveBeenCalled();
  });

  it('acquires and releases concurrency lock during non-dry-run execution', async () => {
    const targetDate = '2026-10-15';
    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue([]);

    const mockLockRepo = {
      acquire: vi.fn().mockReturnValue(true),
      release: vi.fn(),
      isLocked: vi.fn().mockReturnValue(false),
      getLockInfo: vi.fn().mockReturnValue(null),
    };

    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient,
      undefined,
      undefined,
      mockLockRepo
    );

    await useCase.execute({ asOf: targetDate, dryRun: false });
    expect(mockLockRepo.acquire).toHaveBeenCalled();
    expect(mockLockRepo.release).toHaveBeenCalled();
  });

  it('rejects execution if another process currently holds the lock', async () => {
    const mockLockRepo = {
      acquire: vi.fn().mockReturnValue(false),
      release: vi.fn(),
      isLocked: vi.fn().mockReturnValue(true),
      getLockInfo: vi.fn().mockReturnValue({ pid: 1234, acquiredAt: new Date().toISOString(), stale: false }),
    };

    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient,
      undefined,
      undefined,
      mockLockRepo
    );

    await expect(useCase.execute({ dryRun: false })).rejects.toThrow('Another execution is already running');
    expect(mockLockRepo.release).not.toHaveBeenCalled();
  });

  it('records an entry in JournalRepository when a task is closed', async () => {
    const targetDate = '2026-10-15';
    const candidateTasks = [
      {
        id: 5005,
        rev: 1,
        fields: {
          'System.Id': 5005,
          'System.Title': '3in1_PWA_MyAccount | Oct 15',
          'System.AssignedTo': 'alex.developer@example.com',
          'System.State': 'Active',
          'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
        },
      },
    ];

    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue(candidateTasks);

    const mockJournalRepo = {
      record: vi.fn().mockResolvedValue(undefined),
      getEntries: vi.fn().mockResolvedValue([]),
      getUnfinishedRelations: vi.fn().mockResolvedValue([]),
      markRepaired: vi.fn().mockResolvedValue(true),
      exportCsv: vi.fn().mockResolvedValue(''),
      exportJson: vi.fn().mockResolvedValue('[]'),
    };

    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient,
      undefined,
      mockJournalRepo
    );

    const output = await useCase.execute({ asOf: targetDate, dryRun: false });
    expect(output.totalClosed).toBe(1);
    expect(mockJournalRepo.record).toHaveBeenCalledWith(expect.objectContaining({
      sourceTaskId: 5005,
      createdWorkItemId: 5005,
      fieldCopyStatus: 'SUCCESS',
      relationCopyStatus: 'SUCCESS',
    }));
  });

  it('records an accepted closure in the dedicated auto-closure audit repository', async () => {
    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue([{
      id: 5055,
      rev: 1,
      fields: {
        'System.Title': '3in1_PWA_MyAccount | Oct 15',
        'System.AssignedTo': 'alex.developer@example.com',
        'System.State': 'Active',
        'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
      },
    }]);
    (mockWorkItemRepo.getWorkItem as any)
      .mockResolvedValueOnce({
        id: 5055,
        rev: 1,
        fields: { 'System.State': 'Active', 'System.AssignedTo': 'alex.developer@example.com' },
      })
      .mockResolvedValue({
        id: 5055,
        rev: 2,
        fields: { 'System.State': 'Closed', 'System.AssignedTo': 'alex.developer@example.com' },
      });
    const auditRepo = { record: vi.fn().mockResolvedValue(undefined) } as any;
    const configRepo = { getVersion: vi.fn().mockResolvedValue(7) } as any;
    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient,
      undefined,
      undefined,
      undefined,
      configRepo,
      auditRepo
    );

    const output = await useCase.execute({ asOf: '2026-10-15', personKeys: ['alex_dev'] });

    expect(output.totalClosed).toBe(1);
    expect(auditRepo.record).toHaveBeenCalledWith(expect.objectContaining({
      taskId: 5055,
      assignedUser: 'alex.developer@example.com',
      triggerSource: 'manual',
      configurationVersion: 7,
      status: 'success',
      validationResults: expect.objectContaining({ passed: true }),
      patchOperations: expect.arrayContaining([
        expect.objectContaining({ path: '/fields/System.State', value: 'Closed' }),
      ]),
    }));
  });

  it('gracefully handles patch failure and marks task as failed', async () => {
    const targetDate = '2026-10-15';
    const candidateTasks = [
      {
        id: 5006,
        rev: 1,
        fields: {
          'System.Id': 5006,
          'System.Title': '3in1_PWA_MyAccount | Oct 15',
          'System.AssignedTo': 'alex.developer@example.com',
          'System.State': 'Active',
          'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
        },
      },
    ];

    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue(candidateTasks);
    (mockWorkItemRepo.patchWorkItem as any).mockRejectedValue(new Error('Rule validation failed: TF400898'));

    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient
    );

    const output = await useCase.execute({ asOf: targetDate, dryRun: false });
    expect(output.totalFailed).toBe(1);
    expect(output.totalClosed).toBe(0);
    expect(output.results[0].status).toBe('failed');
    expect(output.results[0].error).toContain('Rule validation failed');
    // Rejected Azure transitions cannot invent an end-of-work timestamp.
    expect(output.results[0].actualEndDate).toBe('');
  });

  it('never invents a closure time or work end time', async () => {
    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue([{
      id: 7001,
      rev: 1,
      fields: {
        'System.Id': 7001,
        'System.Title': '3in1_PWA_MyAccount | 15-10-2026',
        'System.AssignedTo': 'alex.developer@example.com',
        'System.State': 'Active',
        'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
        'Custom.ActualEndDate': null,
        'Custom.ActualClosedDate': null,
      },
    }]);
    const useCase = new CloseDailyTasksUseCase(
      baseConfig, mockWorkItemRepo, datePlanning, mockGitHubClient as unknown as GitHubClient
    );
    const result = await useCase.execute({ asOf: '2026-10-15', dryRun: false });
    expect(result.totalClosed).toBe(1);
    const [, ops] = (mockWorkItemRepo.patchWorkItem as any).mock.calls[0];
    const paths = ops.map((op: any) => op.path);
    expect(paths).toEqual([
      '/rev',
      '/fields/Microsoft.VSTS.Scheduling.RemainingWork',
      '/fields/System.History',
      '/fields/System.State',
    ]);
    expect(result.results[0].actualEndDate).toBe('');
  });

  it('reports audit persistence failure separately from a successful Azure closure', async () => {
    const candidateTasks = [{
      id: 5010,
      rev: 1,
      fields: {
        'System.Id': 5010,
        'System.Title': '3in1_PWA_MyAccount | Oct 15',
        'System.AssignedTo': 'alex.developer@example.com',
        'System.State': 'Active',
        'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
      },
    }];
    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue(candidateTasks);
    const journal = {
      record: vi.fn().mockRejectedValue(new Error('disk full')),
    } as any;
    const useCase = new CloseDailyTasksUseCase(
      baseConfig,
      mockWorkItemRepo,
      datePlanning,
      mockGitHubClient as unknown as GitHubClient,
      undefined,
      journal
    );

    const output = await useCase.execute({ asOf: '2026-10-15', dryRun: false });
    expect(output.totalClosed).toBe(1);
    expect(output.totalFailed).toBe(0);
    expect(output.results[0].status).toBe('closed');
    expect(output.results[0].auditWarning).toContain('disk full');
    expect(mockWorkItemRepo.patchWorkItem).toHaveBeenCalledOnce();
  });

  it('does not close an undated historical record that only matches the title month/day', async () => {
    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue([{
      id: 6013,
      rev: 1,
      fields: {
        'System.Title': '3in1_PWA_MyAccount | Oct 15',
        'System.AssignedTo': 'alex.developer@example.com',
        'System.State': 'Active',
        'System.CreatedDate': '2025-10-15T04:00:00.000Z',
      },
    }]);
    const result = await new CloseDailyTasksUseCase(
      baseConfig, mockWorkItemRepo, datePlanning, mockGitHubClient as unknown as GitHubClient
    ).execute({ asOf: '2026-10-15', personKeys: ['alex_dev'], dryRun: false });
    expect(result.totalFound).toBe(0);
    expect(mockWorkItemRepo.patchWorkItem).not.toHaveBeenCalled();
  });

  it('independently verifies the final Azure state after a successful closure', async () => {
    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue([{
      id: 5011,
      rev: 1,
      fields: {
        'System.Title': '3in1_PWA_MyAccount | Oct 15',
        'System.AssignedTo': 'alex.developer@example.com',
        'System.State': 'Active',
        'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
      },
    }]);
    (mockWorkItemRepo.getWorkItem as any)
      .mockResolvedValueOnce({
        id: 5011,
        rev: 1,
        fields: { 'System.State': 'Active', 'System.AssignedTo': 'alex.developer@example.com' },
      })
      .mockResolvedValue({
        id: 5011,
        rev: 2,
        fields: {
          'System.State': 'Closed',
          'System.AssignedTo': 'alex.developer@example.com',
        },
      });
    const result = await new CloseDailyTasksUseCase(
      baseConfig, mockWorkItemRepo, datePlanning,
      mockGitHubClient as unknown as GitHubClient
    ).execute({ asOf: '2026-10-15', personKeys: ['alex_dev'], dryRun: false });
    expect(result.totalClosed).toBe(1);
    expect(result.results[0].verified).toBe(true);
    expect(result.results[0].auditWarning).toBeUndefined();
  });

  it('preserves accepted status but warns when the Azure read-back fails', async () => {
    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue([{
      id: 5012,
      rev: 1,
      fields: {
        'System.Title': '3in1_PWA_MyAccount | Oct 15',
        'System.AssignedTo': 'alex.developer@example.com',
        'System.State': 'Active',
        'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
      },
    }]);
    (mockWorkItemRepo.getWorkItem as any)
      .mockResolvedValueOnce({
        id: 5012,
        rev: 1,
        fields: { 'System.State': 'Active', 'System.AssignedTo': 'alex.developer@example.com' },
      })
      .mockRejectedValue(new Error('read-only outage'));
    const result = await new CloseDailyTasksUseCase(
      baseConfig, mockWorkItemRepo, datePlanning,
      mockGitHubClient as unknown as GitHubClient
    ).execute({ asOf: '2026-10-15', personKeys: ['alex_dev'], dryRun: false });
    expect(result.totalClosed).toBe(1);
    expect(result.totalFailed).toBe(0);
    expect(result.results[0].verified).toBe(false);
    expect(result.results[0].auditWarning).toContain('read-only outage');
  });

  it('refuses to close a task when a different titled workday has the requested Azure start date', async () => {
    (mockWorkItemRepo.findCandidateTasks as any).mockResolvedValue([{
      id: 6012,
      rev: 1,
      fields: {
        'System.Title': '3in1_PWA_MyAccount | Oct 16',
        'System.AssignedTo': 'alex.developer@example.com',
        'System.State': 'Active',
        'Custom.PlannedStartdate': '2026-10-15T04:00:00.000Z',
      },
    }]);
    const result = await new CloseDailyTasksUseCase(
      baseConfig, mockWorkItemRepo, datePlanning, mockGitHubClient as unknown as GitHubClient
    ).execute({ asOf: '2026-10-15', personKeys: ['alex_dev'], dryRun: false });
    expect(result.totalFound).toBe(0);
    expect(mockWorkItemRepo.patchWorkItem).not.toHaveBeenCalled();
  });

});
