import { matchesPerson, type Person } from '../entities/person.js';
import type { WorkItem } from '../entities/task.js';

/**
 * Verified Auto-Closure Policy Engine
 * Enforces verifiable GitHub pull request or commit deliverables before automated task closure can proceed.
 * Flag unverified tasks for human review and requires Admin/Lead role for manual override.
 */

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  roles: string[];
  tenantId: string;
}

export interface GitHubPrItem {
  id?: number;
  number?: number;
  title?: string;
  state?: string;
  created_at?: string;
  merged_at?: string;
  isDraft?: boolean;
  commitsCount?: number;
  user?: { login?: string; id?: number };
  [key: string]: any;
}

export interface GitHubCommitItem {
  sha?: string;
  commit?: {
    author?: { name?: string; email?: string; date?: string };
    message?: string;
  };
  [key: string]: any;
}

export interface DeliverableEvidence {
  username?: string;
  sourceDate?: string;
  pullRequests: GitHubPrItem[];
  commits?: GitHubCommitItem[];
  rateLimited?: boolean;
  repoNotFound?: boolean;
  error?: string;
  isToday?: boolean;
}

export type PolicyClosureStatus =
  | 'AUTO_CLOSE_ELIGIBLE'
  | 'NEEDS_REVIEW'
  | 'EXEMPT_LEAVE'
  | 'EVALUATION_DEFERRED';

export interface ManualOverrideDetails {
  allowed: boolean;
  overrideRole?: string;
  reason?: string;
  operatorEmail?: string;
}

export interface ClosureDecision {
  status: PolicyClosureStatus;
  reason: string;
  taskState?: string;
  retryNextCycle?: boolean;
  warningLogged?: boolean;
  taskClosed: boolean;
  deliverables?: {
    pullRequests: GitHubPrItem[];
    commits: GitHubCommitItem[];
  };
  manualOverride?: ManualOverrideDetails;
}

export interface PolicyEvaluationContext {
  targetDate?: string;
  timezone?: string;
  isLeave?: boolean;
  autoCloseEnabled?: boolean;
  requirePrEvidence?: boolean;
}

export type LifecycleActionKind = 'create' | 'activate' | 'close';

export interface TenantLifecycleTransition {
  fromStates: string[];
  toState: string;
  requiredFields: string[];
  setRemainingWorkToZero: boolean;
}

export interface TenantLifecycleMappingOwner {
  tenantLifecycleMapping?: unknown;
  lifecycleMapping?: unknown;
  tenantMappings?: { lifecycle?: unknown; [key: string]: unknown };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function asStateList(value: unknown): string[] {
  if (typeof value === 'string' && value.trim()) return [value.trim()];
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
    .map(entry => entry.trim());
}

export function requireTenantLifecycleTransition(
  owner: TenantLifecycleMappingOwner,
  action: LifecycleActionKind,
): TenantLifecycleTransition {
  const root = asRecord(owner.tenantLifecycleMapping ?? owner.lifecycleMapping ?? owner.tenantMappings?.lifecycle);
  const transitions = asRecord(root?.transitions);
  const states = asRecord(root?.states);
  const rawAction = asRecord(root?.[action] ?? transitions?.[action]);
  const toStateValue = rawAction?.toState ?? rawAction?.state ??
    (action === 'create' ? states?.create ?? states?.new : action === 'activate' ? states?.activate ?? states?.active : states?.close ?? states?.closed);
  const fromValue = rawAction?.fromStates ?? rawAction?.fromState ??
    (transitions?.[action] && !rawAction ? transitions[action] : undefined);
  const toState = typeof toStateValue === 'string' ? toStateValue.trim() : '';
  const fromStates = action === 'create' ? [] : asStateList(fromValue);
  const requiredFields = asStateList(rawAction?.requiredFields);

  if (!root || !toState || (action !== 'create' && fromStates.length === 0)) {
    throw new Error(`TENANT_MAPPING_MISSING: Approved tenant lifecycle mapping for ${action} is missing.`);
  }

  return {
    fromStates,
    toState,
    requiredFields,
    setRemainingWorkToZero: action === 'close' && rawAction?.setRemainingWorkToZero === true,
  };
}

export function assertLifecycleTransitionEvidence(
  planned: WorkItem,
  current: WorkItem,
  person: Person,
  transition: TenantLifecycleTransition,
  action: Exclude<LifecycleActionKind, 'create'>,
): void {
  const plannedRevision = planned.rev;
  if (!Number.isInteger(plannedRevision) || plannedRevision <= 0) {
    throw new Error(`LIFECYCLE_REVISION_MISSING: Planned ${action} evidence for #${planned.id} has no valid revision.`);
  }
  if (!Number.isInteger(current.rev) || current.rev !== plannedRevision) {
    throw new Error(`LIFECYCLE_REVISION_CHANGED: Task #${planned.id} changed since its ${action} preview (expected revision ${plannedRevision}, found ${current.rev ?? 'unknown'}).`);
  }
  const currentState = String(current.fields['System.State'] || '').trim();
  const allowedStates = new Set(transition.fromStates.map(state => state.trim().toLowerCase()));
  if (!allowedStates.has(currentState.toLowerCase())) {
    throw new Error(`LIFECYCLE_TRANSITION_BLOCKED: State "${currentState || 'unknown'}" is not an approved ${action} source state.`);
  }
  if (!matchesPerson(current.fields['System.AssignedTo'], person)) {
    throw new Error(`LIFECYCLE_ASSIGNMENT_CHANGED: Task #${planned.id} is not assigned to ${person.name}.`);
  }
  for (const field of transition.requiredFields) {
    const value = current.fields[field];
    if (value === undefined || value === null || value === '') {
      throw new Error(`REQUIRED_EVIDENCE_MISSING: Azure tenant mapping requires a verified value for "${field}" before ${action}.`);
    }
  }
}

export interface IAutoClosurePolicyEngine {
  evaluateClosure(
    task: any,
    evidence: DeliverableEvidence,
    context?: PolicyEvaluationContext
  ): Promise<ClosureDecision>;

  evaluateManualOverride(
    decision: ClosureDecision,
    operator: AuthenticatedUser,
    reason: string
  ): ClosureDecision;
}

export class VerifiedAutoClosurePolicyEngine implements IAutoClosurePolicyEngine {
  /**
   * Evaluate task closure against verifiable deliverables and policy constraints.
   */
  public async evaluateClosure(
    task: any,
    evidence: DeliverableEvidence,
    context: PolicyEvaluationContext = {}
  ): Promise<ClosureDecision> {
    const currentState = String(task?.fields?.['System.State'] || task?.state || 'Open');

    // 1. Leave exemption check
    if (context.isLeave) {
      return {
        status: 'EXEMPT_LEAVE',
        reason: 'Member is on approved calendar leave for the target date',
        taskState: currentState,
        taskClosed: false,
      };
    }

    // 2. Upstream GitHub rate limiting (HTTP 429) -> postpone evaluation
    if (evidence.rateLimited || evidence.error?.includes('429') || evidence.error?.includes('Rate limit exceeded')) {
      return {
        status: 'EVALUATION_DEFERRED',
        reason: 'GitHub API rate limit exceeded; evaluation deferred to next cycle',
        taskState: currentState,
        retryNextCycle: true,
        taskClosed: false,
      };
    }

    // 3. Upstream repository missing / 404 Not Found -> fails safe to review
    if (evidence.repoNotFound || evidence.error?.includes('404') || evidence.error?.includes('Not Found')) {
      return {
        status: 'NEEDS_REVIEW',
        reason: 'GitHub repository not found or inaccessible; work evidence unverified',
        taskState: currentState,
        warningLogged: true,
        taskClosed: false,
      };
    }

    const prs = evidence.pullRequests || [];
    const commits = evidence.commits || [];
    const workDate = context.targetDate || evidence.sourceDate || '';
    const tz = context.timezone || 'UTC';

    // 4. Validate PR date freshness and draft status
    const validPrs: GitHubPrItem[] = [];
    for (const pr of prs) {
      if (pr.created_at && workDate) {
        const prLocalDate = this.getLocalDate(pr.created_at, tz);
        if (prLocalDate !== workDate) {
          // Stale deliverable: PR created on different calendar date
          continue;
        }
      }

      // Empty draft PR with zero commits does not satisfy work verification
      if (pr.isDraft && (pr.commitsCount === 0 || pr.commitsCount === undefined)) {
        continue;
      }

      validPrs.push(pr);
    }

    // 5. Validate commits matching target date
    const validCommits: GitHubCommitItem[] = [];
    for (const commit of commits) {
      const commitDateStr = commit.commit?.author?.date;
      if (commitDateStr && workDate) {
        const commitLocalDate = this.getLocalDate(commitDateStr, tz);
        if (commitLocalDate === workDate) {
          validCommits.push(commit);
        }
      } else {
        validCommits.push(commit);
      }
    }

    // 6. Check deliverable count
    if (validPrs.length === 0 && validCommits.length === 0) {
      let specificReason = 'Zero verified deliverables (PRs or commits) found for target work date';
      if (prs.length > 0) {
        const firstPr = prs[0];
        if (firstPr.created_at && workDate && this.getLocalDate(firstPr.created_at, tz) !== workDate) {
          specificReason = 'Stale deliverable: PR created on different calendar date';
        } else if (firstPr.isDraft && (firstPr.commitsCount === 0 || firstPr.commitsCount === undefined)) {
          specificReason = 'Draft PR with zero commits does not satisfy work verification';
        }
      }

      return {
        status: 'NEEDS_REVIEW',
        reason: specificReason,
        taskState: currentState,
        warningLogged: true,
        taskClosed: false,
        deliverables: { pullRequests: validPrs, commits: validCommits },
      };
    }

    // 7. Evidence is verified, but explicit member consent remains mandatory.
    if (context.autoCloseEnabled !== true) {
      return {
        status: 'NEEDS_REVIEW',
        reason: 'Explicit member closure consent is required before automated closure.',
        taskState: currentState,
        warningLogged: true,
        taskClosed: false,
        deliverables: { pullRequests: validPrs, commits: validCommits },
      };
    }

    // 8. Deliverables and consent verified -> eligible for automated closure
    return {
      status: 'AUTO_CLOSE_ELIGIBLE',
      reason: `Verified ${validPrs.length} pull request(s) and ${validCommits.length} commit(s) for ${workDate}`,
      taskState: 'Closed',
      taskClosed: true,
      deliverables: { pullRequests: validPrs, commits: validCommits },
    };
  }

  /**
   * Manual override of a flagged task requiring Admin or Lead authorization.
   */
  public evaluateManualOverride(
    decision: ClosureDecision,
    operator: AuthenticatedUser,
    reason: string
  ): ClosureDecision {
    if (!operator || !operator.roles || operator.roles.length === 0) {
      throw new Error('Manual override requires authenticated operator identity');
    }

    const hasAdminOrLead = operator.roles.some((r) => r === 'Admin' || r === 'Lead');
    if (!hasAdminOrLead) {
      throw new Error("Manual override policy requires role 'Admin' or 'Lead'");
    }

    if (!reason || !reason.trim()) {
      throw new Error('Manual override requires an attributed justification reason');
    }

    return {
      ...decision,
      status: 'AUTO_CLOSE_ELIGIBLE',
      taskClosed: true,
      reason: `Manual override by ${operator.email} (${operator.roles.join(', ')}): ${reason.trim()}`,
      manualOverride: {
        allowed: true,
        overrideRole: operator.roles.find((r) => r === 'Admin' || r === 'Lead'),
        reason: reason.trim(),
        operatorEmail: operator.email,
      },
    };
  }

  private getLocalDate(isoDateStr: string, timeZone: string): string {
    try {
      const date = new Date(isoDateStr);
      return new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(date);
    } catch {
      return isoDateStr.slice(0, 10);
    }
  }
}
