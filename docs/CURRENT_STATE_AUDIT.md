# Current-State Product Audit

**Evidence date:** 2026-11-27  
**Source baseline:** `80ea80c6e804b21d06274d5bd94746248e66f4c9`  
**Scope:** Read-only repository inspection.  
**Status:** Evidence baseline, not an implementation or production certification.

## 1. Audit method and limits

The assessment inspected the source at the baseline SHA above, application composition, frontend workspaces and routes, HTTP routes, persistence schemas, security middleware, tests/CI configuration, package scripts, and existing documentation. At inspection time, uncommitted repository changes were the user's documentation consolidation; no source/runtime files were changed by this assessment. Tests/builds were not run. Private credential values, employee records, database contents, live Azure DevOps/GitHub, persisted automation, deployments, and live tenants were not inspected or exercised.

This audit distinguishes three evidence classes:

- **Observed:** directly supported by the checked-out source/configuration structure.
- **Partial:** source exists, but reachability, completeness, or safety is unproven.
- **Target:** specified in [SSOT.md](./SSOT.md), not claimed as current behavior.

Archive documents are retained for provenance, not used as proof of runtime behavior.

## 2. Current product shape

### 2.1 Product surface

The application is a work-operations product with four primary UI workspaces:

| Workspace | Observed capability | Primary limitation / target disposition |
|---|---|---|
| Daily | My work, active-task review, morning activation, end-of-day closure preview, ad-hoc task entry, deliverables, live logs | Preserve the daily loop; bind review to an immutable stored plan and expose durable run/recovery state. |
| Team | Member-scoped planning, selected-scope preview, plan execution, people management, a calendar-capacity view | Complete calendar/capacity semantics, complete incomplete routes, and replace client-only preview identity with a server-owned plan. |
| Delivery | Azure project summary, build/pipeline/release/test/teams and unassigned-work views backed by Azure telemetry | Keep read-only delivery intelligence; add explicit freshness/completeness, project scoping, pagination, and no fabricated empty states. |
| Manage | Scheduler controls, governance/logs, journal search, settings/session/system-health presentation | Separate policy configuration from enablement, make outcomes durable, and add attributable identity and operational recovery. |

The checked-out frontend is a React 19 and TypeScript SPA. It uses hash navigation, four workspace components, shared UI primitives, hooks, relative `/api` requests, responsive layouts, theme state, modal focus handling, and Server-Sent Events for logs. Navigation exposes a subset of destinations; hash parsing also accepts `burndown`, `lifecycle`, and `sprint-progress`. `burndown` and `lifecycle` render the Explorer-style team view, while `sprint-progress` falls through to the combined delivery view; these are not dedicated implemented screens. The planner, Explorer, people, and calendar surfaces also share a single large team workspace.

### 2.2 Backend and application shape

- **Runtime:** Node.js, TypeScript ESM, Express 5.
- **Architecture:** ports/adapters-oriented domain, application use cases, infrastructure adapters, and presentation routes are present, but the serve composition uses a mixture of file/relational and optional dual repositories, and some dependencies are not wired into the live API.
- **Integrations:** Azure DevOps work-item reads/writes, GitHub read-only evidence, and an optional read-only Azure telemetry database/export path are represented.
- **Persistence:** Drizzle schemas exist for SQLite and PostgreSQL variants. Schema entities include settings, organizations/departments, projects, canonical identities/aliases, teams/members, calendars/exceptions, work items/revisions, plan tokens, journal entries, closure rules/audits, locks, and sync metadata. Their reachability and operational authority vary.
- **Database startup:** `createDatabase()` defaults to `data/workops.db` relative to the app working directory, creates the parent directory if absent, opens SQLite, and initializes/evolves the schema. The inspected path does not document strict owner-only permissions or the target's fail-closed behavior for corrupt/future-schema databases.
- **Provider credentials:** Azure PAT is read from the process environment; GitHub credentials may come from local config or environment. Values were not inspected. The target replaces these sources with the local `integration_credentials` table.
- **Local database hygiene:** `new-app/.gitignore` currently excludes `data/`, database files and WAL/SHM sidecars, and common backups. The target keeps the user-selected `new-app/data/workops.db` location and adds a tracked-index/CI guard so force-added or renamed database artifacts are detected.
- **Operations:** health/readiness routes, metrics/tracing hooks, structured logging, scheduler controls, lock abstractions, and audit/export endpoints exist. Presence is not evidence of a deployed or correctly configured control plane.
- **Authentication (current source only):** OIDC/Entra and shared HTTP Basic operator/viewer paths are represented. These are legacy application-user controls, not the target product direction. The target is a single local OS user with no app login/roles and a hard loopback-only service boundary.
- **Plan/run reachability:** `PlanTasksUseCase` issues and persists signed snapshots; `ExecuteTasksUseCase` consumes them. However, `src/index.ts` omits `executeTasks` when constructing `AppServer`, while `useTeamPlanning` submits a `planToken`. The mounted `/tasks/execute` handler therefore returns 500 for the UI's token path. Its legacy no-token branch instead calls `CreateTasksUseCase` directly. The use case's direct tests do not prove this serve composition path.
- **Session presentation (legacy):** `useSession` treats a failed `/api/session` request as an authenticated admin-like local operator. The target removes this login/session flow; the implementation migration must replace it with local database/loopback readiness and must not rely on the current role-based guards.

### 2.3 Current entry points and route families

Observed HTTP families include:

- session, liveness, readiness, status, configuration and calendar;
- member task planning, plan execution, ad-hoc creation, relation repair, activation and closure;
- Explorer/search, journal/activity, journal export and live logs;
- scheduler configuration/toggle/manual triggers;
- GitHub identity and daily PR evidence;
- identity resolution/diagnostics;
- Azure telemetry projects, overview, builds, pipeline runs, releases, tests, teams, unassigned work, and sprints;
- auto-closure configuration, run, audit and audit export routes;
- OIDC login/callback/logout and Prometheus-style metrics.

The auto-closure router is mounted under `/api/auto-closure`, and activation dependencies are passed by the serve composition. The concern is not route absence: configured closure rules are stored through their repository, while the active closure decision is made by a separate `VerifiedAutoClosurePolicyEngine` using evidence and `autoCloseEnabled`; direct enforcement of those stored rules is not demonstrated. Target writes must converge on one stored-plan/durable-run protocol; incompatible legacy write paths must be disabled or adapted, not retained as parallel authorities.

## 3. Capability disposition

| Capability | Evidence | Assessment | Required target treatment |
|---|---|---|---|
| Daily task presence/coverage | Present | Core and useful, but completeness/identity/date semantics remain sensitive | Preserve and harden through canonical daily keys, complete-read metadata, and explicit blocked/unknown states. |
| Reviewed plan preview | Present | Partial; signed plan token and persisted snapshot exist, but the live serve composition omits `ExecuteTasksUseCase`; UI plan execution is consequently not reachable through its intended token branch. A direct legacy branch still recomputes via task creation. | Wire and test actual composition; use persisted immutable plans/actions and one execution authority for every entry point. |
| Task creation/ad-hoc creation | Present | Core, with read-back and validation paths | Route all entry points through the same domain and durable run engine. |
| Activation and closure | Present and route-wired | Activation preserves descriptions/recorded fields and closure preserves Completed Work/actual dates, but activation shares the closure opt-in; closure sets Remaining Work to zero and tenant semantics remain unresolved. Durable reviewed plans and revision-bound writes are absent. | Preserve truthful fields; explicitly approve `RemainingWork=0` semantics per tenant; add separate consent, version/revision checks, and durable plans/runs. |
| Calendar/capacity | Partial | Some calendar/config data exists; UI and remote estimate behavior are incomplete | Complete versioned effective calendar and explicit capacity policy; never infer completed effort. |
| Team/member identity | Present/partial | Alias and roster logic exists; guessed or overloaded identity matching is hazardous | Use verified identities, collision handling, actor/account separation, and exact scoped matches. |
| Azure delivery telemetry | Present | Useful read-only dashboard/export-backed capability | Preserve; expose source/snapshot/freshness/completeness and isolate it from operational writes. |
| GitHub evidence | Present/partial | Useful as optional context, not completion proof | Treat unavailable/partial/unverified states distinctly; no productivity scoring. |
| Automation/scheduling | Present/partial | Local timers and persisted settings/checkpoints exist; fresh defaults are off, but activation reuses `autoCloseEnabled`; durable unique occurrence records are absent. | Keep off by default, separate policy kinds/consents, persist occurrences, and prevent blind catch-up/replay. |
| Audit/activity/logs | Present | Large and visible, but durability/attribution/scale claims need verification | Durable append-only audit, cursor pagination, actor/run linkage, retention controls, restricted exports. |
| Auto-closure policy subsystem | Mounted but partial/inconsistent | `/api/auto-closure` routes and repositories are wired; stored rules are not shown to control the separate evidence policy engine used for closure decisions. | Consolidate configuration, simulation, scheduling, and execution behind one enforceable versioned authority. |
| Multi-tenancy/enterprise identity | Schema/infrastructure present, runtime scope unclear | Not part of the local single-operator target; do not infer support from schema/middleware | Keep one configured project and loopback-only access. Any future hosted/shared mode requires a new approved authentication and tenant-isolation design. |
| AI assistance | Not evidenced as a product capability | Opportunity, not a dependency | Add decision support only: explain blocked rows, recommend review order, summarize runs. No autonomous Azure write or invented facts. |

## 4. Critical gaps and inconsistencies

### 4.1 Product and UX

- Navigation exposes a subset of the hash-routed destinations. Legacy/direct hashes include `burndown`, `lifecycle`, and `sprint-progress`, but currently map to shared/combined workspaces rather than dedicated screens.
- "Burndown," "sprint progress," and similar labels risk implying historical/complete metrics when the current data is snapshot-based.
- Filter, empty, loading, stale, partial, and error states are not uniformly represented.
- Audit/activity and telemetry lists need cursor pagination, bounded client memory, and explicit freshness.
- Thursday/planning-window behavior is not sufficiently explained in the UI and must become configuration-driven Planning Window language.
- React integration, Playwright, E2E, and accessibility harnesses are present. Static inventory does not establish that the target screen/state matrix is covered; these suites were not run in this audit.
- Person identity, member selection, loading/error patterns, and toast behavior are duplicated rather than governed by shared contracts.
- `useSession` converts a failed session request into an authenticated admin-like UI state. `useTeamPlanning` also converts calendar and Explorer read failures into default/empty values, which can hide unavailable or partial data. These are legacy presentation fallbacks; current server guards remain necessary until replacement, while the target relies on the local-only boundary and honest data completeness.
- The browser GET cache has a 10-second TTL but no maximum entry count or connection/session key. Delivery summary calculations can also produce zero-valued totals before source freshness/completeness is known.

### 4.2 Planning and safety

- Preview must describe exactly the actions a later execution performs; a recomputed selector is not acceptable confirmation identity.
- The UI submits the persisted `planToken`, but the server composition does not inject `executeTasks`; the intended stored-plan execution branch is therefore not reachable in the normal serve path. The alternate no-token branch recomputes through `createTasks`.
- Ambiguous provider writes require an uncertain state and reconciliation, never blind replay.
- Read caches cannot be reused to verify a just-completed remote mutation.
- Multi-entry-point rules for plan, ad-hoc, activation, closure, repair, scheduler, CLI and HTTP must be identical.
- Missing policy, consent, calendar, capability, revision or source information must deny an unattended write.
- Activation and closure are route-wired, but activation uses the same member `autoCloseEnabled` flag as closure. Stored auto-closure rules are not demonstrated to drive the separate policy engine's decision; UI/API enablement must not be interpreted as proof of consistent enforcement.

### 4.3 Data and architecture

- The repository contains both legacy/file concepts and relational schema/adapters. One authoritative operational store must be selected for each deployment and no dual independent writers are allowed.
- The Azure export/analytics database is a read model. It must not become an accidental write-through source of truth for task operations.
- Configuration and policy resources require versions, optimistic concurrency, effective dates and invalidation of pending plans.
- Current SQL schemas are implementation inputs, not the final target schema. The SSOT model adds durable plans, actions, runs, events, occurrences, reconciliation and notification outbox semantics.
- Single-host assumptions, file state, local locks, timers and the scheduler must not be represented as distributed/high-availability capabilities.
- The work-item cache is already bounded (1,000 entries/30 seconds), with `fresh: true` bypass and PATCH invalidation. It is keyed only by numeric work-item ID; add connection scoping before one adapter instance spans multiple Azure connections.
- Journal `record()` now awaits a serialized atomic-file write and surfaces errors. File fsync/rename is present, but directory durability and transactional run/action/event guarantees are not established. Do not retain the obsolete claim that the current promise returns before a timed flush.
- Relation-copy failure is not retried as individual writes: the service returns an unverified/failed result, and repair reads the target fresh. The remaining target need is durable uncertainty and a reviewed operation-scoped repair, not removal of a currently observed blind fallback.

### 4.4 Security, privacy and governance

- Current Basic/OIDC credentials and app roles are legacy source behavior; the target has no app login or user-level permissions and is safe only when bound to loopback for one trusted local OS user.
- Azure DevOps/GitHub integration tokens are stored in the local database by user decision, with restrictive OS file permissions only. Database/sidecar/backup files must not be tracked; token values are write-only in UI/API and absent from logs/plans/audits/exports.
- Export, logging, journal and telemetry content may include employee data and must have scoped access, retention, redaction and legal-hold controls.
- Loopback binding, Host/Origin/Fetch Metadata/CSRF checks and rate limits must be validated on real routes. A reverse proxy or remote/network-accessible topology is out of target scope.
- `tenantGuard` is mounted, but `REQUIRE_TENANT` is optional and target tenant can be selected from a request header/query or authenticated context; the current code permits Admin cross-tenant selection. The target should use only saved local connection IDs, not request-selected tenant identity; no application role model is needed.
- `server.ts` requires `API_AUTH_TOKEN` in production even when OIDC is configured and binds configurable hosts. Both are incompatible with the local no-login target; implementation must remove app authentication only together with enforced loopback-only binding and origin/CSRF checks. Current code must not be exposed remotely.
- `createDatabase()` defaults to `data/workops.db` relative to the app working directory and creates the parent directory; `new-app/.gitignore` excludes `data/`, database files and WAL/SHM sidecars. The inspected open path does not itself document/check owner-only file permissions. No database contents were read.
- Readiness does not prove write permission, restore capability, certificate trust, credential rotation, scheduler safety or backup recovery.

### 4.5 Documentation conflicts

The archived material contains conflicting or stale statements including, but not limited to:

- current frontend described as vanilla JS/HTML while the checked-out product contains React 19 components;
- claimed current relational or distributed behavior inconsistent with host-local/file or partially wired paths;
- completed/security/production claims without exact release SHA and external operational evidence;
- master-plan target requirements that were previously mixed with implementation history;
- historical performance, test-count, accessibility, database, and release evidence not tied to a current approved artifact.

These contradictions are resolved by authority, not by choosing the newest claim: [SSOT.md](./SSOT.md) is target authority; this audit is current evidence; archived files are historical only.

## 5. User and business reassessment

### Target persona

**Local Operator:** one person running the application under their local OS account. They have the same complete application access for connection/token settings, roster/calendar/policies, planning, reviewed Azure operations, activity, exports, backups and recovery. The app does not distinguish an administrator, viewer, engineer, auditor, or other application user. Azure roster members and organizational roles are task/team data only, not application accounts or permissions.

### Product promise

The product should answer, safely and truthfully:

1. Which eligible daily tasks should exist?
2. Which reviewed changes are safe to perform?
3. What did each attempted operation actually change?

It must not claim attendance, hours worked, employee productivity, or task completion from schedule, task presence, GitHub activity, or planned estimates alone.

## 6. Prioritized redesign

| Priority | Change | Why |
|---|---|---|
| P0 | One stored-plan and durable-run protocol for all mutations | Prevents scope drift, duplicate replay, lost outcomes and inconsistent behavior. |
| P0 | Exact identity, date, source, calendar and tenant capability gates | Prevents wrong-tenant/wrong-person/wrong-day writes. |
| P0 | One authoritative automation policy path; default denied/off | Prevents dormant controls or configuration mismatches from becoming unsafe permissions. |
| P0 | Durable, attributable audit and reconciliation with explicit uncertain state | Required for trustworthy operations and recovery. |
| P0 | Exact release SHA plus tenant/deployment/security/restore evidence | Local tests alone cannot establish production readiness. |
| P1 | Complete screen/state system and all advertised journeys | Removes dead ends and inconsistent workflow behavior. |
| P1 | Cursor pagination, freshness/completeness, shared errors and bounded streaming | Makes dashboards, activity and telemetry reliable at scale. |
| P1 | Calendar/availability and capacity policy shared by UI, API, CLI and scheduler | Prevents inconsistent planning and fabricated estimates. |
| P0 | Local-only deployment boundary and OS-user database protection | No app login/roles in v1 is acceptable only with hard loopback binding, same-origin/CSRF checks, owner-only DB/token permissions and no hosted/remote access. |
| P2 | Read-only AI assistance, scoped notifications and governed exports | Useful automation without granting autonomous mutation authority. |
| P3 | Multi-host, multi-project or multi-region scale | Enterprise enhancement; must be separately validated and is not implied by existing schemas. |

## 7. Evidence references

Primary current-source evidence:

- [package scripts and dependency manifest](../new-app/package.json)
- [application composition](../new-app/src/index.ts) and [dependency container](../new-app/src/container.ts)
- [API route composition and stored-plan/legacy execution branches](../new-app/src/presentation/api/routes.ts)
- [HTTP middleware, current Basic/OIDC setup, and tenant guard mounting](../new-app/src/presentation/api/server.ts)
- [React shell and hash routing](../new-app/src/presentation/web/src/components/layout/AppShell.tsx), [navigation](../new-app/src/presentation/web/src/components/layout/Navigation.tsx), and [legacy session hook](../new-app/src/presentation/web/src/hooks/useSession.ts)
- [team planning data and plan submission](../new-app/src/presentation/web/src/hooks/useTeamPlanning.ts)
- [plan use case](../new-app/src/application/use-cases/plan-tasks.ts), [execute use case](../new-app/src/application/use-cases/execute-tasks.ts), [activation](../new-app/src/application/use-cases/activate-daily-tasks.ts), and [closure](../new-app/src/application/use-cases/close-daily-tasks.ts)
- [SQLite/PostgreSQL schemas](../new-app/src/infrastructure/persistence/schema/), [database setup](../new-app/src/infrastructure/persistence/database.ts), [file journal](../new-app/src/infrastructure/journal/file-journal-repo.ts), and [atomic writer](../new-app/src/infrastructure/persistence/atomic-file-writer.ts)
- [Azure work-item adapter](../new-app/src/infrastructure/azure/work-item-service.ts), [scheduler](../new-app/src/infrastructure/scheduler/node-scheduler-repo.ts), [RBAC](../new-app/src/infrastructure/auth/rbac.ts), and [tenant guard](../new-app/src/infrastructure/auth/tenant-guard.ts)
- Existing tests include [immutable plan integration coverage](../new-app/tests/integration/immutable-plan.test.ts) and [journal durability unit coverage](../new-app/tests/unit/journal-durability.test.ts); they were inspected but not run.
- Both [root CI](../.github/workflows/ci.yml) and [application-local CI](../new-app/.github/workflows/ci.yml) are present. Their commands and coverage differ; neither was executed in this assessment.

Private state, secrets, journal contents, database contents and live external data were deliberately excluded from this audit.
