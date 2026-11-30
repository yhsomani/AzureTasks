import type { SubViewId, WorkspaceId } from '../types/index.js';

export type ScreenContractId = `S${
  | '01'
  | '02'
  | '03'
  | '04'
  | '05'
  | '06'
  | '07'
  | '08'
  | '09'
  | '10'
  | '11'
  | '12'
  | '13'}`;

export type NavigationGroup = 'observe' | 'change' | 'automate' | 'manage' | 'investigate' | 'delivery';

export interface ScreenDefinition {
  readonly id: ScreenContractId | `X${string}`;
  readonly route: string;
  readonly aliases: readonly string[];
  readonly title: string;
  readonly subtitle: string;
  readonly workspace: WorkspaceId;
  readonly subView: SubViewId;
  readonly navGroup: NavigationGroup;
  readonly navLabel: string;
  readonly navigable: boolean;
}

export const screenRegistry: readonly ScreenDefinition[] = [
  {
    id: 'S01',
    route: 'setup',
    aliases: ['connect'],
    title: 'Connect workspace',
    subtitle: 'Inspect local connection, schema, identity, and source readiness.',
    workspace: 'governance',
    subView: 'settings',
    navGroup: 'manage',
    navLabel: 'Setup',
    navigable: false,
  },
  {
    id: 'S02',
    route: 'overview',
    aliases: ['dashboard'],
    title: 'Overview',
    subtitle: 'Review current delivery exceptions, coverage, and recent activity.',
    workspace: 'daily',
    subView: 'dashboard',
    navGroup: 'observe',
    navLabel: 'Overview',
    navigable: true,
  },
  {
    id: 'S03',
    route: 'mywork',
    aliases: ['my-work'],
    title: 'My work',
    subtitle: 'Inspect one roster member, date scope, task state, and recorded evidence.',
    workspace: 'daily',
    subView: 'mywork',
    navGroup: 'observe',
    navLabel: 'My work',
    navigable: true,
  },
  {
    id: 'S04',
    route: 'explorer',
    aliases: ['task-explorer'],
    title: 'Task explorer',
    subtitle: 'Inspect exact member and date coverage without changing remote work items.',
    workspace: 'planning',
    subView: 'explorer',
    navGroup: 'observe',
    navLabel: 'Task explorer',
    navigable: true,
  },
  {
    id: 'S05',
    route: 'effort-coverage',
    aliases: ['burndown', 'effort'],
    title: 'Effort & coverage',
    subtitle: 'Compare recorded effort and coverage with unknown values kept explicit.',
    workspace: 'planning',
    subView: 'burndown',
    navGroup: 'observe',
    navLabel: 'Effort & coverage',
    navigable: true,
  },
  {
    id: 'S06',
    route: 'planner',
    aliases: ['plan-create', 'plan'],
    title: 'Plan & create',
    subtitle: 'Review an exact, bounded scope before any task is created.',
    workspace: 'planning',
    subView: 'planner',
    navGroup: 'change',
    navLabel: 'Plan & create',
    navigable: true,
  },
  {
    id: 'S07',
    route: 'lifecycle',
    aliases: ['activate', 'close'],
    title: 'Task lifecycle',
    subtitle: 'Review activation or closure changes with required evidence and exact scope.',
    workspace: 'planning',
    subView: 'lifecycle',
    navGroup: 'change',
    navLabel: 'Lifecycle',
    navigable: true,
  },
  {
    id: 'S08',
    route: 'team',
    aliases: ['people'],
    title: 'Team',
    subtitle: 'Maintain roster identities, source mappings, capacity, and separate consents.',
    workspace: 'planning',
    subView: 'people',
    navGroup: 'manage',
    navLabel: 'Team',
    navigable: true,
  },
  {
    id: 'S09',
    route: 'calendar',
    aliases: ['work-calendar'],
    title: 'Calendar',
    subtitle: 'Inspect and version workdays, leave, holidays, and effective capacity.',
    workspace: 'planning',
    subView: 'calendar',
    navGroup: 'manage',
    navLabel: 'Calendar',
    navigable: true,
  },
  {
    id: 'S10',
    route: 'automation',
    aliases: ['scheduler'],
    title: 'Automation',
    subtitle: 'Review separate create, activate, and close policies before enabling them.',
    workspace: 'governance',
    subView: 'scheduler',
    navGroup: 'automate',
    navLabel: 'Automation',
    navigable: true,
  },
  {
    id: 'S11',
    route: 'activity',
    aliases: ['journal', 'audit'],
    title: 'Activity',
    subtitle: 'Inspect durable runs, outcomes, recovery, and original audit evidence.',
    workspace: 'governance',
    subView: 'journal',
    navGroup: 'investigate',
    navLabel: 'Activity',
    navigable: true,
  },
  {
    id: 'S12',
    route: 'logs',
    aliases: ['console'],
    title: 'Logs',
    subtitle: 'Inspect bounded, sanitized diagnostic events with explicit connection state.',
    workspace: 'daily',
    subView: 'logs',
    navGroup: 'investigate',
    navLabel: 'Logs',
    navigable: true,
  },
  {
    id: 'S13',
    route: 'settings',
    aliases: ['configuration'],
    title: 'Settings',
    subtitle: 'Manage versioned local configuration and read-only connection checks.',
    workspace: 'governance',
    subView: 'settings',
    navGroup: 'manage',
    navLabel: 'Settings',
    navigable: true,
  },
  {
    id: 'X01',
    route: 'projects-health',
    aliases: ['azure-overview'],
    title: 'Projects & health',
    subtitle: 'Inspect read-only Azure project and delivery telemetry.',
    workspace: 'intelligence',
    subView: 'azure-overview',
    navGroup: 'delivery',
    navLabel: 'Projects & health',
    navigable: true,
  },
  {
    id: 'X02',
    route: 'builds-pipelines',
    aliases: ['azure-builds'],
    title: 'Builds & pipelines',
    subtitle: 'Inspect pipeline runs and build health with source freshness.',
    workspace: 'intelligence',
    subView: 'azure-builds',
    navGroup: 'delivery',
    navLabel: 'Builds & pipelines',
    navigable: true,
  },
  {
    id: 'X03',
    route: 'connected-teams',
    aliases: ['azure-teams'],
    title: 'Connected teams',
    subtitle: 'Inspect Azure team metadata and connected ownership.',
    workspace: 'intelligence',
    subView: 'azure-teams',
    navGroup: 'delivery',
    navLabel: 'Connected teams',
    navigable: true,
  },
  {
    id: 'X04',
    route: 'unassigned',
    aliases: ['unassigned-work'],
    title: 'Unassigned work',
    subtitle: 'Find work items that need an explicit owner.',
    workspace: 'intelligence',
    subView: 'unassigned',
    navGroup: 'delivery',
    navLabel: 'Unassigned work',
    navigable: true,
  },
  {
    id: 'X05',
    route: 'sprint-progress',
    aliases: [],
    title: 'Sprint progress',
    subtitle: 'Inspect delivery progress for the selected sprint.',
    workspace: 'intelligence',
    subView: 'sprint-progress',
    navGroup: 'delivery',
    navLabel: 'Sprint progress',
    navigable: false,
  },
];

export const navigationScreens = screenRegistry.filter((screen) => screen.navigable);

export function resolveScreen(route: string): ScreenDefinition | undefined {
  const normalized = route.replace(/^#/, '').trim().toLowerCase();
  return screenRegistry.find((screen) => screen.route === normalized || screen.aliases.includes(normalized));
}

export function resolveScreenBySubView(subView: SubViewId): ScreenDefinition | undefined {
  return (
    navigationScreens.find((screen) => screen.subView === subView) ??
    screenRegistry.find((screen) => screen.subView === subView && screen.id !== 'S01')
  );
}
