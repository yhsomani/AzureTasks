/**
 * Activate Daily Tasks Use Case
 * Transitions today's eligible tasks from New to Active at 5:30 PM,
 * updates task description with GitHub PR evidence, and leaves already active/closed tasks intact.
 */

import {
  AppConfig,
  WorkItemRepository,
  JournalRepository,
  LockRepository,
  ConfigRepository,
  IGitHubClient,
} from '../../domain/ports/repositories.js';
import {
  Person,
  parseWorkItemTaskDate,
  parseTitleDate,
  matchesTaskSeries,
  isUserStoryOrParentContainer,
  extractWorkItemPlannedStartDate,
  extractWorkItemRecordedDate,
  DatePlanningService,
  matchesPerson,
} from '../../domain/index.js';
import type { FieldPatchOperation } from '../../domain/services/task-services.js';
import { logger } from '../../infrastructure/logging/logger.js';
import {
  assertLifecycleTransitionEvidence,
  requireTenantLifecycleTransition,
} from '../../domain/services/policy-engine.js';

export interface ActivateDailyTasksInput {
  personKeys?: string[];
  asOf?: string; // Optional target date override, format YYYY-MM-DD
  dryRun?: boolean;
}

export interface ActivatedTaskResult {
  personKey: string;
  personName: string;
  taskId: number;
  taskTitle: string;
  previousState: string;
  newState: string;
  plannedStartDate?: string;
  actualStartDate?: string;
  githubUsername?: string;
  prCount: number;
  prSourceDate: string;
  isTodayPr: boolean;
  htmlDescription: string;
  summaryText: string;
  patchOperations: FieldPatchOperation[];
  status: 'activated' | 'simulated' | 'already_active' | 'already_closed' | 'failed';
  error?: string;
  auditWarning?: string;
  verified?: boolean;
}

export interface ActivateDailyTasksOutput {
  targetDate: string;
  timezone: string;
  dryRun: boolean;
  totalFound: number;
  totalActivated: number;
  totalAlreadyActive: number;
  totalAlreadyClosed: number;
  totalFailed: number;
  results: ActivatedTaskResult[];
}

export class ActivateDailyTasksUseCase {
  constructor(
    private readonly config: AppConfig,
    private readonly workItemRepo: WorkItemRepository,
    private readonly datePlanning: DatePlanningService,
    private readonly githubClient: IGitHubClient,
    private readonly configRepo?: ConfigRepository,
    private readonly journalRepo?: JournalRepository,
    private readonly lockRepo?: LockRepository
  ) {}

  async execute(input: ActivateDailyTasksInput = {}): Promise<ActivateDailyTasksOutput> {
    const isDryRun = Boolean(input.dryRun);
    const targetDate = input.asOf || this.datePlanning.getTodayIso(this.config.timezone);
    const nowUtc = new Date().toISOString();
    const runId = `activate-${Date.now()}`;

    // Concurrency lock for non-dry-run operations
    if (!isDryRun && this.lockRepo) {
      if (!this.lockRepo.acquire()) {
        throw new Error('Another execution is already running. Please wait for it to complete.');
      }
    }

    try {
      logger.info(`Starting daily task activation for date: ${targetDate} (dryRun=${isDryRun})...`);

      // 1. Resolve eligible team members
      const activeConfig = this.configRepo ? await this.configRepo.load() : this.config;
      const activationMapping = requireTenantLifecycleTransition(activeConfig, 'activate');
      let selectedPeople = activeConfig.people
        .filter(p => p.enabled !== false)
        .map(p => new Person(p));

      if (input.personKeys !== undefined) {
        if (!Array.isArray(input.personKeys) || input.personKeys.length === 0) {
          throw new Error('Task activation requires at least one member when personKeys is provided.');
        }
        const keys = new Set(input.personKeys.map(k => k.trim().toLowerCase()));
        selectedPeople = selectedPeople.filter(p => keys.has(p.key.toLowerCase()));
        if (selectedPeople.length !== keys.size) {
          throw new Error('Task activation selected unknown or disabled members. Refresh the team list.');
        }
      } else {
        const excluded = selectedPeople.filter(p => !p.autoActivateEnabled).map(p => p.name);
        if (excluded.length > 0) {
          logger.info(`Auto-activation: excluding ${excluded.length} member(s) without explicit activation consent: ${excluded.join(', ')}`);
        }
        selectedPeople = selectedPeople.filter(p => p.autoActivateEnabled);
      }

      if (selectedPeople.length === 0) {
        logger.warn('No enabled people found for daily task activation.');
        return {
          targetDate,
          timezone: activeConfig.timezone,
          dryRun: isDryRun,
          totalFound: 0,
          totalActivated: 0,
          totalAlreadyActive: 0,
          totalAlreadyClosed: 0,
          totalFailed: 0,
          results: [],
        };
      }

      // 2. Discover candidate work items for the team
      const candidateWorkItems = await this.workItemRepo.findCandidateTasks(
        activeConfig.project,
        activeConfig.workItemType,
        activeConfig.titlePrefix,
        targetDate,
        targetDate,
        Array.from(new Set(selectedPeople.flatMap(p => [p.assignedTo, p.name].filter(Boolean) as string[])))
      );

      // 3. Match work items to each person for the target date
      const matchedTasks: Array<{ person: Person; item: any }> = [];
      const seenTaskIds = new Set<number>();

      for (const item of candidateWorkItems) {
        if (seenTaskIds.has(item.id)) continue;
        if (isUserStoryOrParentContainer(item)) continue;
        const assignedToVal = item.fields['System.AssignedTo'];
        const title = String(item.fields['System.Title'] || '');

        for (const p of selectedPeople) {
          if (matchesPerson(assignedToVal, p)) {
            let itemDate = '';
            const personPrefix = p.titlePrefix || activeConfig.titlePrefix;

            // Check if matches person or default series prefix
            const matchesSeries = matchesTaskSeries(title, personPrefix);
            const isNonPipe = !p.titlePrefix && !title.includes('|');

            // If task belongs to series or is a valid non-pipe task, consider Planned Start Date
            if (matchesSeries || isNonPipe) {
              const plannedDate = extractWorkItemPlannedStartDate(item, activeConfig.timezone);
              if (plannedDate) {
                // Verify title does not contradict planned date (if title has a date, month/day must match)
                const titleParsed = parseTitleDate(title, personPrefix, isNonPipe);
                if (!titleParsed.isValid || titleParsed.isoDate.slice(5) === plannedDate.isoDate.slice(5)) {
                  itemDate = plannedDate.isoDate;
                }
              }
            }

            if (!itemDate && matchesSeries) {
              const parsed = parseWorkItemTaskDate(item, personPrefix, activeConfig.timezone, true);
              if (parsed.isValid) itemDate = parsed.isoDate;
            } else if (!itemDate && isNonPipe) {
              const titleParsed = parseTitleDate(title, undefined, true);
              if (titleParsed.isValid) {
                const recorded = extractWorkItemRecordedDate(item, activeConfig.timezone);
                if (recorded && recorded.isoDate.slice(5) === titleParsed.isoDate.slice(5)) {
                  itemDate = recorded.isoDate;
                } else {
                  itemDate = titleParsed.isoDate;
                }
              }
            }

            if (itemDate === targetDate) {
              seenTaskIds.add(item.id);
              matchedTasks.push({ person: p, item });
              break;
            }
          }
        }
      }

      const results: ActivatedTaskResult[] = [];
      let totalActivated = 0;
      let totalAlreadyActive = 0;
      let totalAlreadyClosed = 0;
      let totalFailed = 0;

      for (const { person, item } of matchedTasks) {
        const currentState = String(item.fields['System.State'] || 'New');
        const taskId = item.id;
        const taskTitle = String(item.fields['System.Title'] || `Task #${taskId}`);
        const stateLower = currentState.trim().toLowerCase();

        // 1. Check if already closed
        const isClosedState = ['closed', 'done', 'resolved', 'completed'].includes(stateLower) ||
          Boolean(item.fields['Microsoft.VSTS.Common.ClosedDate']);
        if (isClosedState) {
          totalAlreadyClosed++;
          results.push({
            personKey: person.key,
            personName: person.name,
            taskId,
            taskTitle,
            previousState: currentState,
            newState: currentState,
            prCount: 0,
            prSourceDate: targetDate,
            isTodayPr: false,
            htmlDescription: String(item.fields['System.Description'] || ''),
            summaryText: 'Task is already closed; state left unchanged.',
            patchOperations: [],
            status: 'already_closed',
          });
          continue;
        }

        // 2. Check if already Active
        if (stateLower === activationMapping.toState.toLowerCase()) {
          totalAlreadyActive++;
          results.push({
            personKey: person.key,
            personName: person.name,
            taskId,
            taskTitle,
            previousState: currentState,
            newState: currentState,
            plannedStartDate: String(item.fields['Custom.PlannedStartDate'] || item.fields['Custom.PlannedStartdate'] || ''),
            actualStartDate: String(item.fields['Custom.ActualStartDate'] || item.fields['Custom.ActualStartdate'] || ''),
            prCount: 0,
            prSourceDate: targetDate,
            isTodayPr: false,
            htmlDescription: String(item.fields['System.Description'] || ''),
            summaryText: 'Task is already in Active state; state left unchanged.',
            patchOperations: [],
            status: 'already_active',
          });
          continue;
        }

        // 3. Task requires a fresh, revision-bound mapped transition to Active.
        try {
          const current = await this.workItemRepo.getWorkItem(taskId, { fresh: true });
          if (current.id !== taskId) {
            throw new Error(`LIFECYCLE_ASSIGNMENT_CHANGED: Fresh evidence for #${taskId} returned a different work item.`);
          }
          assertLifecycleTransitionEvidence(item, current, person, activationMapping, 'activate');

          // Resolve GitHub username
          let githubUser = person.githubUsername;
          if (!githubUser) {
            githubUser = (await this.githubClient.resolveUserByEmail(person.assignedTo, activeConfig.githubUserSuffix)) || undefined;
          }

          let prDeliverables;
          if (githubUser) {
            try {
              prDeliverables = await this.githubClient.getPrDeliverablesForDate(
                githubUser,
                targetDate,
                activeConfig.timezone,
                {
                  org: activeConfig.githubOrg,
                  role: person.role,
                  repositories: person.githubRepositories,
                  branches: person.githubBranches,
                }
              );
            } catch (ghErr: any) {
              logger.warn(`GitHub evidence retrieval failed for ${person.name} (${githubUser}): ${ghErr.message}. Continuing with fallback task description.`);
              prDeliverables = {
                username: person.name,
                sourceDate: targetDate,
                isToday: false,
                pullRequests: [],
                htmlDescription: `<div><p>Task activated on ${targetDate}. Work in progress.</p></div>`,
                summaryText: 'GitHub evidence temporarily unavailable.',
              };
            }
          } else {
            prDeliverables = {
              username: person.name,
              sourceDate: targetDate,
              isToday: false,
              pullRequests: [],
              htmlDescription: `<div><p>Task activated on ${targetDate}. Work in progress.</p></div>`,
              summaryText: 'GitHub evidence unavailable.',
            };
          }

          const plannedStart =
            item.fields['Custom.PlannedStartdate'] ||
            item.fields['Custom.PlannedStartDate'] ||
            item.fields['Microsoft.VSTS.Scheduling.StartDate'] || '';
          const actualStart =
            item.fields['Custom.ActualStartdate'] ||
            item.fields['Custom.ActualStartDate'] || '';

          const ops: FieldPatchOperation[] = [
            { op: 'test', path: '/rev', value: item.rev },
            { op: 'add', path: '/fields/System.State', value: activationMapping.toState },
            {
              op: 'add',
              path: '/fields/System.History',
              value: `Task activation requested at ${nowUtc}. Existing description and recorded work values preserved.`,
            },
          ];

          let auditWarning: string | undefined;
          let verified = false;

          if (!isDryRun) {
            await this.workItemRepo.patchWorkItem(taskId, ops, { bypassRules: false });

            logger.info(`Activated task #${taskId} for ${person.name}; preserved recorded fields.`);
            totalActivated++;

            try {
              const current = await this.workItemRepo.getWorkItem(taskId, { fresh: true });
              verified = current.id === taskId &&
                String(current.fields['System.State'] || '').trim().toLowerCase() === activationMapping.toState.toLowerCase() &&
                matchesPerson(current.fields['System.AssignedTo'], person);
              if (!verified) auditWarning = `Azure accepted activation of #${taskId}, but final state was not confirmed Active.`;
            } catch (readbackError) {
              auditWarning = `Azure accepted activation of #${taskId}, but read-back check failed: ${readbackError instanceof Error ? readbackError.message : String(readbackError)}`;
            }

            if (auditWarning) logger.warn(auditWarning);

            if (this.journalRepo) {
              try {
                await this.journalRepo.record({
                  runId,
                  timestamp: nowUtc,
                  personKey: person.key,
                  personName: person.name,
                  assignedTo: person.assignedTo,
                  targetIsoDate: targetDate,
                  title: taskTitle,
                  sourceTaskId: taskId,
                  createdWorkItemId: taskId,
                  fieldCopyStatus: 'SUCCESS',
                  relationCopyStatus: 'SUCCESS',
                  verified,
                  action: 'ACTIVATED',
                  taskId,
                  error: verified ? undefined : 'Activation accepted; independent read-back incomplete.',
                });
              } catch (jErr: any) {
                const journalWarning = `Azure task #${taskId} was activated, but recording the local audit journal failed: ${jErr instanceof Error ? jErr.message : String(jErr)}`;
                auditWarning = auditWarning ? `${auditWarning} ${journalWarning}` : journalWarning;
                logger.warn(auditWarning);
              }
            }
          }

          results.push({
            personKey: person.key,
            personName: person.name,
            taskId,
            taskTitle,
            previousState: currentState,
            newState: activationMapping.toState,
            plannedStartDate: String(plannedStart),
            actualStartDate: String(actualStart),
            githubUsername: githubUser,
            prCount: prDeliverables.pullRequests.length,
            prSourceDate: prDeliverables.sourceDate,
            isTodayPr: prDeliverables.isToday,
            htmlDescription: prDeliverables.htmlDescription,
            summaryText: prDeliverables.summaryText,
            patchOperations: ops,
            status: isDryRun ? 'simulated' : 'activated',
            auditWarning,
            verified: isDryRun ? false : verified,
          });
        } catch (err: any) {
          totalFailed++;
          logger.error(`Failed to activate task #${taskId} for ${person.name}: ${err.message}`);
          results.push({
            personKey: person.key,
            personName: person.name,
            taskId,
            taskTitle,
            previousState: currentState,
            newState: currentState,
            prCount: 0,
            prSourceDate: targetDate,
            isTodayPr: false,
            htmlDescription: '',
            summaryText: 'Failed to activate task',
            patchOperations: [],
            status: 'failed',
            error: err.message,
          });
        }
      }

      return {
        targetDate,
        timezone: activeConfig.timezone,
        dryRun: isDryRun,
        totalFound: matchedTasks.length,
        totalActivated: isDryRun ? matchedTasks.length - totalAlreadyActive - totalAlreadyClosed - totalFailed : totalActivated,
        totalAlreadyActive,
        totalAlreadyClosed,
        totalFailed,
        results,
      };
    } finally {
      if (!isDryRun && this.lockRepo) {
        this.lockRepo.release();
      }
    }
  }
}
