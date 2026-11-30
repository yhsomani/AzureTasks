/**
 * Composition Root
 * Wires infrastructure adapters to application use cases.
 */

import * as path from 'node:path';
import * as dotenv from 'dotenv';
import { AzureDevOpsClient } from './infrastructure/azure/client.js';
import { AzureWorkItemService } from './infrastructure/azure/work-item-service.js';
import { FileConfigRepository } from './infrastructure/config/file-config-repo.js';
import { FileJournalRepository } from './infrastructure/journal/file-journal-repo.js';
import { FileLockRepository } from './infrastructure/lock/file-lock-repo.js';
import { NodeSchedulerRepository } from './infrastructure/scheduler/node-scheduler-repo.js';
import { CreateTasksUseCase, CreateTasksInput, CreateTasksOutput, ProgressEvent } from './application/use-cases/create-tasks.js';
import { PlanTasksUseCase, PlanTasksInput, PlanTasksOutput } from './application/use-cases/plan-tasks.js';
import { GetSystemStatusUseCase, SystemStatusOutput } from './application/use-cases/get-status.js';
import { ConfigUseCases } from './application/use-cases/config.js';
import { RepairRelationsUseCase } from './application/use-cases/repair-relations.js';
import { ExploreTasksUseCase, ExploreTasksInput, ExploreTasksOutput } from './application/use-cases/explore-tasks.js';
import { GetMemberTasksUseCase } from './application/use-cases/get-member-tasks.js';
import { CloseDailyTasksUseCase, CloseDailyTasksInput, CloseDailyTasksOutput } from './application/use-cases/close-daily-tasks.js';
import { ActivateDailyTasksUseCase } from './application/use-cases/activate-daily-tasks.js';
import { ExecuteTasksUseCase, ExecuteTasksInput, ExecuteTasksOutput } from './application/use-cases/execute-tasks.js';
import { GitHubClient } from './infrastructure/github/github-client.js';
import { FileAutoClosureConfigRepository } from "./infrastructure/config/file-auto-closure-config-repo.js";
import { FileAutoClosureAuditRepository } from "./infrastructure/journal/file-auto-closure-audit-repo.js";
import { RelationalConfigRepository } from './infrastructure/config/relational-config-repo.js';
import { DualConfigRepository } from './infrastructure/config/dual-config-repo.js';
import { RelationalAutoClosureConfigRepository } from './infrastructure/config/relational-auto-closure-config-repo.js';
import { DualAutoClosureConfigRepository } from './infrastructure/config/dual-auto-closure-config-repo.js';
import { RelationalAutoClosureAuditRepository } from './infrastructure/journal/relational-auto-closure-audit-repo.js';
import { DualAutoClosureAuditRepository } from './infrastructure/journal/dual-auto-closure-audit-repo.js';
import { DualJournalRepository } from './infrastructure/persistence/dual-journal-repo.js';
import { createDatabase, WorkOpsDb } from './infrastructure/persistence/database.js';
import { RelationalPlanTokenRepository } from './infrastructure/persistence/relational-plan-token-repo.js';
import { RelationalJournalRepository } from './infrastructure/persistence/relational-journal-repo.js';
import { SqliteAzureDataRepository } from './infrastructure/persistence/sqlite-azure-data-repo.js';
import { IAzureDataRepository } from './domain/ports/azure-data-repository.js';
import { createLockManager } from './infrastructure/lock/distributed-lock-manager.js';
import { DatePlanningService } from './domain/index.js';
import {
  AppConfig,
  IPlanTokenRepository,
  ILockManager,
  JournalRepository,
  ConfigRepository,
  AutoClosureConfigRepository,
  AutoClosureAuditLogRepository,
} from './domain/ports/repositories.js';
import { logger } from './infrastructure/logging/logger.js';
import { assertTlsSafety } from './infrastructure/security/tls-safety.js';
import { createSecretManager, ISecretManager } from './infrastructure/security/secret-manager.js';
import { VerifiedAutoClosurePolicyEngine } from './domain/services/policy-engine.js';

export {
  DualJournalRepository,
  DualConfigRepository,
  DualAutoClosureConfigRepository,
  DualAutoClosureAuditRepository,
};

export interface App {
  config: AppConfig;
  createTasks: CreateTasksUseCase;
  planTasks: PlanTasksUseCase;
  executeTasks: ExecuteTasksUseCase;
  exploreTasks: ExploreTasksUseCase;
  getMemberTasks: GetMemberTasksUseCase;
  getStatus: GetSystemStatusUseCase;
  configUseCases: ConfigUseCases;
  repairRelations: RepairRelationsUseCase;
  closeDailyTasks: CloseDailyTasksUseCase;
  activateDailyTasks: ActivateDailyTasksUseCase;
  githubClient: GitHubClient;
  journal: JournalRepository;
  scheduler: NodeSchedulerRepository;
  autoClosureConfig: AutoClosureConfigRepository;
  autoClosureAudit: AutoClosureAuditLogRepository;
  db?: WorkOpsDb;
  planTokenRepo?: IPlanTokenRepository;
  lockManager?: ILockManager;
  policyEngine?: VerifiedAutoClosurePolicyEngine;
  secretManager?: ISecretManager;
  azureDataRepo: IAzureDataRepository;
  configRepo?: ConfigRepository;
}

export interface BuildAppOptions {
  autoStartScheduler?: boolean;
  db?: WorkOpsDb;
  planTokenRepo?: IPlanTokenRepository;
  lockManager?: ILockManager;
  sqlitePath?: string;
  databaseUrl?: string;
  secretManager?: ISecretManager;
  policyEngine?: VerifiedAutoClosurePolicyEngine;
  azureDataRepo?: IAzureDataRepository;
}

/**
 * Build the application container.
 * The PAT is read from the environment; the config is loaded from disk.
 */
export async function buildApp(
  configFilePath?: string,
  options: BuildAppOptions = {}
): Promise<App> {
  // A user-supplied --config may live outside the current working directory.
  // Load its adjacent .env before constructing clients, while preserving
  // explicitly injected deployment environment variables.
  if (configFilePath) {
    const resolved = path.resolve(process.cwd(), configFilePath);
    if (process.env.NODE_ENV !== 'test') {
      dotenv.config({ path: path.join(path.dirname(resolved), '.env'), override: false, quiet: true });
    }
  }

  // Defense-in-depth: enforce strict TLS safety regardless of invocation pathway
  assertTlsSafety();

  // Initialize relational database (supporting DB_ENGINE / DATABASE_ENGINE, with DB_DISABLED=true support)
  let db: WorkOpsDb | undefined = options.db;
  if (!db && process.env.DB_DISABLED !== 'true') {
    try {
      db = createDatabase({
        sqlitePath: options.sqlitePath || process.env.SQLITE_PATH,
        url: options.databaseUrl || process.env.DATABASE_URL,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(`Operational database initialization failed: ${message}`, { cause: err });
    }
  }

  if (db?.engine === 'postgres') {
    const { initPostgresSchema } = await import('./infrastructure/persistence/database.js');
    await initPostgresSchema(db.pool);
  }

  // Dual-mode Config Repository: Relational primary with FileConfigRepository fallback & auto-seeding
  const fileConfigRepo = new FileConfigRepository(configFilePath);
  const relationalConfigRepo = db ? new RelationalConfigRepository(db, configFilePath) : undefined;
  const configRepo: ConfigRepository = relationalConfigRepo
    ? (process.env.NODE_ENV === 'production'
      ? relationalConfigRepo
      : new DualConfigRepository(relationalConfigRepo, fileConfigRepo))
    : fileConfigRepo;
  const configMigrationRepo = relationalConfigRepo
    ? new DualConfigRepository(relationalConfigRepo, fileConfigRepo)
    : undefined;
  const config = await (configMigrationRepo ? configMigrationRepo.load() : configRepo.load());
  const secretManager = options.secretManager || createSecretManager();

  const pat = process.env.NODE_ENV === 'test'
    ? ''
    : (await secretManager.getOptionalSecret('AZURE_DEVOPS_PAT'))?.trim() || '';
  if (pat) logger.registerSecret(pat);

  const ghToken = (process.env.NODE_ENV === 'test'
    ? config.githubToken
    : await secretManager.getOptionalSecret('GITHUB_TOKEN'))?.trim() || '';
  if (ghToken) logger.registerSecret(ghToken);

  const authSecret = process.env.NODE_ENV === 'test' ? '' : process.env.API_AUTH_TOKEN?.trim() || '';
  if (authSecret) logger.registerSecret(authSecret);

  // Pass the live config object (not a snapshot) so organization/baseUrl edits
  // take effect without a restart; the PAT is resolved from the environment at
  // request time for the same reason.
  let currentAzurePat = pat;
  let currentGitHubToken = ghToken;
  const client = new AzureDevOpsClient({
    get organization() { return config.organization; },
    get baseUrl() { return config.baseUrl; },
    get pat() { return currentAzurePat; },
    maxRetries: config.maxRetries,
    initialRetryDelayMs: config.initialRetryDelayMs,
  });

  const workItemRepo = new AzureWorkItemService(client, () => config.timezone);

  // Dual-mode Journal Repository
  const fileJournalRepo = new FileJournalRepository(
    configFilePath
      ? path.join(path.dirname(path.resolve(process.cwd(), configFilePath)), '.task-journal.json')
      : undefined
  );
  const relationalJournalRepo = db ? new RelationalJournalRepository(db) : undefined;
  const journalRepo: JournalRepository = relationalJournalRepo
    ? (process.env.NODE_ENV === 'production'
      ? relationalJournalRepo
      : new DualJournalRepository(relationalJournalRepo, fileJournalRepo))
    : fileJournalRepo;

  const planTokenRepo: IPlanTokenRepository =
    options.planTokenRepo ||
    (db ? new RelationalPlanTokenRepository(db) : (undefined as any));

  const lockManager: ILockManager =
    options.lockManager ||
    (db ? createLockManager(db) : (undefined as any));

  const lockRepo = new FileLockRepository();
  const schedulerRepo = new NodeSchedulerRepository(config, configRepo);

  // Dual-mode Auto-Closure Config Repository
  const fileAutoClosureConfigRepo = new FileAutoClosureConfigRepository();
  const relationalAutoClosureConfigRepo = db ? new RelationalAutoClosureConfigRepository(db) : undefined;
  const autoClosureConfigRepo: AutoClosureConfigRepository = relationalAutoClosureConfigRepo
    ? (process.env.NODE_ENV === 'production'
      ? relationalAutoClosureConfigRepo
      : new DualAutoClosureConfigRepository(relationalAutoClosureConfigRepo, fileAutoClosureConfigRepo))
    : fileAutoClosureConfigRepo;

  // Dual-mode Auto-Closure Audit Repository
  const fileAutoClosureAuditRepo = new FileAutoClosureAuditRepository();
  const relationalAutoClosureAuditRepo = db ? new RelationalAutoClosureAuditRepository(db) : undefined;
  const autoClosureAuditRepo: AutoClosureAuditLogRepository = relationalAutoClosureAuditRepo
    ? (process.env.NODE_ENV === 'production'
      ? relationalAutoClosureAuditRepo
      : new DualAutoClosureAuditRepository(relationalAutoClosureAuditRepo, fileAutoClosureAuditRepo))
    : fileAutoClosureAuditRepo;

  const datePlanning = new DatePlanningService();

  const githubClient = new GitHubClient({
    get token() { return currentGitHubToken; },
    get org() { return config.githubOrg || process.env.GITHUB_ORG; },
    apiUrl: config.githubApiUrl,
    get userSuffix() { return config.githubUserSuffix ?? process.env.GITHUB_USER_SUFFIX ?? '_bflghec'; },
  });

  const createTasks = new CreateTasksUseCase(workItemRepo, journalRepo, lockRepo, config);
  const planTasks = new PlanTasksUseCase(workItemRepo, config, planTokenRepo);
  const executeTasks = new ExecuteTasksUseCase(workItemRepo, journalRepo, planTokenRepo, lockManager, config);
  const exploreTasks = new ExploreTasksUseCase(workItemRepo, config);
  const getMemberTasks = new GetMemberTasksUseCase(workItemRepo, config);
  const getStatus = new GetSystemStatusUseCase(
    workItemRepo,
    config,
    undefined,
    undefined,
    () => currentAzurePat
  );
  const configUseCases = new ConfigUseCases(configRepo, config, {
    secretManager,
    onCredentialChange: (provider, value) => {
      if (provider === 'azure_devops') currentAzurePat = value;
      else currentGitHubToken = value;
    },
  });
  const repairRelations = new RepairRelationsUseCase(workItemRepo, journalRepo, lockRepo);
  const policyEngine = options.policyEngine || new VerifiedAutoClosurePolicyEngine();
  const azureDataRepo: IAzureDataRepository = options.azureDataRepo || new SqliteAzureDataRepository();

  const closeDailyTasks = new CloseDailyTasksUseCase(
    config,
    workItemRepo,
    datePlanning,
    githubClient,
    configRepo,
    journalRepo,
    lockRepo,
    autoClosureConfigRepo,
    autoClosureAuditRepo,
    policyEngine
  );
  const activateDailyTasks = new ActivateDailyTasksUseCase(
    config,
    workItemRepo,
    datePlanning,
    githubClient,
    configRepo,
    journalRepo,
    lockRepo
  );

  // Legacy scheduler callbacks remain registered for status/diagnostics, but no
  // unattended path may bypass the reviewed stored-plan protocol.
  const rejectLegacySchedulerWrite = async (): Promise<never> => {
    throw new Error('PLAN_REQUIRED: scheduled provider writes require a claimed stored plan and durable occurrence.');
  };
  schedulerRepo.setScheduleFunction(rejectLegacySchedulerWrite);
  schedulerRepo.setAutoActiveFunction(rejectLegacySchedulerWrite);
  schedulerRepo.setAutoCloseFunction(rejectLegacySchedulerWrite);

  // Scheduler enablement remains configuration-only until the W15 occurrence engine is active.

  return {
    config,
    createTasks,
    planTasks,
    executeTasks,
    exploreTasks,
    getMemberTasks,
    getStatus,
    configUseCases,
    repairRelations,
    closeDailyTasks,
    activateDailyTasks,
    githubClient,
    journal: journalRepo,
    scheduler: schedulerRepo,
    autoClosureConfig: autoClosureConfigRepo,
    autoClosureAudit: autoClosureAuditRepo,
    db,
    planTokenRepo,
    lockManager,
    policyEngine,
    secretManager,
    azureDataRepo,
    configRepo,
  };
}

export type {
  CreateTasksInput,
  CreateTasksOutput,
  ProgressEvent,
  PlanTasksInput,
  PlanTasksOutput,
  ExecuteTasksInput,
  ExecuteTasksOutput,
  ExploreTasksInput,
  ExploreTasksOutput,
  SystemStatusOutput,
  CloseDailyTasksInput,
  CloseDailyTasksOutput,
};
