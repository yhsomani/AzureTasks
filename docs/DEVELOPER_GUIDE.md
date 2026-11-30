# Developer Guide

| Field | Value |
|---|---|
| Document status | Descriptive map of the checked-out implementation |
| Reviewed | 2026-11-29 |
| Authority | Non-normative; use `SSOT.md` for target behavior and `CURRENT_STATE_AUDIT.md` for observed gaps |

This guide explains where responsibilities live and how a behavior normally travels through the application. It is an implementation map, not approval to change product behavior. The maintained documentation phase and its source-code approval gate are described in [`README.md`](./README.md) and [`VALIDATION_AND_READINESS.md`](./VALIDATION_AND_READINESS.md).

## 1. Repository layout

| Path | Responsibility |
|---|---|
| `new-app/src/index.ts` | Node.js CLI entry point; loads configuration, builds the app, and composes the HTTP server or CLI/scheduler command. |
| `new-app/src/container.ts` | Composition root; creates infrastructure adapters, repositories, application use cases, scheduler, and shared services. |
| `new-app/src/domain/` | Entities, value objects, services, and ports/interfaces for business rules and external capabilities. |
| `new-app/src/application/use-cases/` | Application workflows, including planning, execution, activation, closure, configuration, and read models. |
| `new-app/src/infrastructure/` | Azure/GitHub clients, persistence, configuration/journal adapters, auth, locks, scheduler, logging, security, and telemetry. |
| `new-app/src/presentation/api/` | Express server, middleware, request validation, and routers that adapt HTTP requests to use cases. |
| `new-app/src/presentation/web/src/` | React/TypeScript SPA: app shell, hash navigation, four workspaces, shared components, hooks, API client, and client-side types. |
| `new-app/src/presentation/web/public/` | Static browser entry and public assets copied into the build output. |
| `new-app/scripts/` | Operational and read-only preflight utilities; some scripts also write local database/state files. See [`SCRIPT_REFERENCE.md`](./SCRIPT_REFERENCE.md). |
| `new-app/tests/` | Unit, integration, adversarial, E2E, acceptance, and Playwright coverage. |
| `new-app/chart/`, `new-app/Dockerfile` | Container and Helm packaging assets; deployment support remains subject to the open deployment decision. |
| `docs/` | Product SSOT, evidence audit, readiness gates, and implementation references. |

The sole `package.json` and `package-lock.json` are in `new-app/`; use that directory for npm commands. `npm start` executes compiled output and requires `npm run build` first. See the [startup and command reference](./SCRIPT_REFERENCE.md#1-working-directory-and-startup).

## 2. Backend request and dependency flow

```text
src/index.ts
  -> buildApp() in src/container.ts
  -> application use case
  -> domain service/entity and domain port
  -> infrastructure adapter (Azure, SQLite, file, GitHub, etc.)
  -> result returned through API/CLI
```

For HTTP traffic, `AppServer` in `src/presentation/api/server.ts` installs access/security middleware and mounts `createApiRouter()` from `src/presentation/api/routes.ts`. Route handlers validate request scope and call application use cases; they should not duplicate domain rules or call a provider adapter directly. The live dependencies are supplied by the `serve` branch in `src/index.ts`, so use-case presence in `container.ts` alone does not prove that an API route works in the running app.

For CLI operations, `src/index.ts` dispatches commands to application use cases after the same container is built. Scheduler jobs are composed in `src/container.ts` and use the scheduler/infrastructure adapters. CLI and scheduler entry points must be considered separately when changing a workflow; an HTTP-only fix must not silently change their behavior.

## 3. Web UI flow and extension points

```text
main.tsx -> App.tsx -> AppShell.tsx
                       -> Navigation.tsx
                       -> workspace component
                          -> feature hook
                             -> api/client.ts
                                -> /api route -> use case
```

The React shell currently uses four workspace components:

| Workspace | Main component | Common hook(s) | Visible navigation destinations |
|---|---|---|---|
| Work | `DailyWorkflowWorkspace.tsx` | `useDailyWorkflow.ts` | `mywork`, `dashboard` |
| Team | `TeamPlanningWorkspace.tsx` | `useTeamPlanning.ts` | `planner`, `explorer`, `people`, `calendar` |
| Delivery | `AzureIntelligenceWorkspace.tsx` | `useAzureData.ts` | `azure-overview`, `azure-builds`, `azure-teams`, `unassigned` |
| Manage | `GovernanceWorkspace.tsx` | `useGovernance.ts`, `useLogStream.ts` | `journal`, `scheduler`, `logs`, `settings` |

`AppShell.tsx` owns hash-to-workspace mapping, page titles/copy, global toast notifications, session/theme state, and workspace selection. `Navigation.tsx` owns the visible workspace tree. `types/index.ts` defines `WorkspaceId` and `SubViewId`; direct hash mappings, navigation entries, and page copy must stay aligned. Existing hash routes and navigation gaps are documented in the [current-state audit](./CURRENT_STATE_AUDIT.md#41-product-and-ux).

`api/client.ts` is the shared fetch boundary. It provides typed `get`, `post`, `put`, and `delete` helpers, a 10-second GET cache, cache invalidation, timeouts, and HTTP error conversion. Feature hooks own loading/error/data state and call the API client; workspace components render those states and surface user feedback through `onNotify`. The cache is GET-only; do not use it as evidence that a write succeeded or as a fresh read-back after a mutation.

## 4. Feature integration checklist

For a material behavior change, first get the relevant target contract and reviewer approvals recorded. Then keep the implementation aligned across these seams:

1. **Target and scope:** Update the approved SSOT requirement/journey/screen/edge-case/work-package mapping before changing behavior. Do not treat an observed implementation or this guide as product authority.
2. **Domain:** Add or reuse a domain entity/service/port when the behavior needs a business invariant or external capability. Keep provider and persistence details out of domain policy.
3. **Application:** Implement the workflow in a use case and test business rules and failure states independently from HTTP/React.
4. **Infrastructure:** Implement or reuse the adapter behind its domain port. Keep Azure writes, filesystem mutation, and database access explicit and bounded.
5. **API composition:** Add request validation and route handling under `src/presentation/api/`; wire the use case through `src/container.ts` and the real server composition in `src/index.ts`. Update test/preview harnesses that construct `AppServer`, such as `scripts/rebuild-preview.mjs`, if the dependency contract changes.
6. **Web integration:** Add or update client response types in `presentation/web/src/types/`, API calls in `api/client.ts` where shared behavior is needed, feature state in a hook, and user-facing behavior in the appropriate workspace. Update `SubViewId`, `AppShell.tsx`, `Navigation.tsx`, and page copy together when adding a destination.
7. **States and accessibility:** Cover loading, ready, empty, partial/stale, validation error, permission denied, and recoverable failure states where applicable. Keep focus, keyboard, mobile, and screen-reader behavior consistent with shared components.
8. **Tests and docs:** Add domain/use-case, route/composition, and UI integration tests at their respective boundaries. Update this guide or the script reference only when implementation facts change; update the current audit with evidence, not unsupported claims.

## 5. Planner preview-to-execution seam

The current intended flow is:

1. `TeamPlanningWorkspace.tsx` calls `runPlanPreview()` from `useTeamPlanning.ts`.
2. The hook sends the selected scope to `POST /api/tasks/plan`.
3. `PlanTasksUseCase` returns a signed token and persisted snapshot.
4. The UI keeps that result as `pendingPlan`.
5. The user selects **Execute Approved Plan**; the hook sends the saved `planToken` and confirmation to `POST /api/tasks/execute`.
6. The API should pass the saved token to `ExecuteTasksUseCase`, which consumes that stored snapshot and records outcomes.

On the audited source, the `serve` composition omits `app.executeTasks`, the route has a direct-create path when no token is supplied, and the token branch does not enforce `confirm: true` before calling the use case. The use case also accepts a `confirm` field without enforcing it. Therefore, unit tests of the use case or mocked UI tests alone do not prove that the live serve composition executes the reviewed plan safely. See A02 and the plan/run findings in [`CURRENT_STATE_AUDIT.md`](./CURRENT_STATE_AUDIT.md).

The planned correction is gated by the documented approvals: wire the executor in the actual composition, require a stored token and explicit confirmation for live API execution, reject a missing token rather than recomputing a new plan, and retain safe dry-run behavior. Keep the pending preview on recoverable errors and show success only after the server confirms the operation. Do not validate this path with live Azure writes; use mocked/local dependencies.

## 6. Focused validation map

Run commands from `new-app/` only after classifying their side effects in the current command manifest. GAP-058–061 block default Vitest/E2E/Playwright evidence until private state is isolated. Replace the focused-test placeholder below with an explicit safe file name; do not copy an angle-bracket token into a shell.

| Change area | Focused validation |
|---|---|
| Domain/use-case behavior | Select an explicit fixture-safe file, e.g. `npm test -- tests/integration/immutable-plan.test.ts`, only after confirming it does not touch private/default state |
| API route and composition | `tests/integration/api-routes.test.ts`, `tests/integration/immutable-plan.test.ts`, and composition-specific tests |
| React hook/workspace | `tests/integration/react-workspaces.test.tsx` and relevant UI integration tests |
| Source/test types | `npm run typecheck` and, when test types change, `npm run typecheck:tests` |
| Build output and web bundle | `npm run build`, followed by appropriate local smoke/browser coverage |
| Script-only changes | Matching `node --test` script suite or `npm run test:azure-export` |

The current assistant shell lacks `npm`; no build/test result is asserted by this guide. A local test result proves only the exact code revision and test scope that ran.

## 7. AI-Agent Development Environment (ECC + EGM + Gravitas)

Repository-level AI-agent operating instructions for the unified 3-repository ecosystem (`265` skills, `85` Copilot / `86` Claude agents, `20` Copilot prompts, `112` Claude commands) live in [`../AGENTS.md`](../AGENTS.md), [`./ai-agent-environment/README.md`](./ai-agent-environment/README.md), [`./ai-agent-environment/GRAVITAS_INTEGRATION_GUIDE.md`](./ai-agent-environment/GRAVITAS_INTEGRATION_GUIDE.md), and [`./ai-agent-environment/UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md`](./ai-agent-environment/UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md). These developer-environment guides are non-normative and never override [`SSOT.md`](./SSOT.md) or bypass the [`README.md`](./README.md) phase gate.

| Repository seam | Primary EGM, Gravitas & ECC workflows / skills | Specialist agents & verification |
|---|---|---|
| `docs/` (`SSOT.md`, `CURRENT_STATE_AUDIT.md`, `VALIDATION_AND_READINESS.md`) | EGM `/egm-brainstorm`, `/egm-draft`, `/egm-review`, `/egm-resolve`, `/egm-drift-report`; Gravitas `/gravitas-contract` (`gravitas decide`); ECC `living-docs-governance`, `docs-governance` | Isolated Goldfish reviewers (`egm-zoom-out`, `egm-design`, `egm-implementation-readiness`, `egm-codebase-details`), `doc-updater` |
| `new-app/src/domain/` | Gravitas `allowed_write_scope` + Read-Before-Write; ECC `hexagonal-architecture`, `typescript-patterns`, `/tdd` (`tdd-workflow`) | `architect`, `type-design-analyzer`, `tdd-guide`; pure unit tests in `new-app/tests/unit/` |
| `new-app/src/application/use-cases/` | Gravitas `gravitas context`, `gravitas repro`, `gravitas resolve-failure`; ECC `hexagonal-architecture`, `backend-patterns`, `error-handling`, `/tdd`, `/egm-lite` | `tdd-guide`, `gravitas-investigator`, `silent-failure-hunter`; mutation-state unit & integration tests |
| `new-app/src/infrastructure/` | Gravitas `/gravitas-highstakes`; ECC `postgres-patterns`, `database-migrations`, `security-review`, `/tdd` | `database-reviewer`, `security-reviewer`, `gravitas-impact-auditor`; mocked/local adapter tests (no live Azure writes) |
| `new-app/src/presentation/api/`, `src/container.ts`, `src/index.ts` | Gravitas `/gravitas-highstakes`, `gravitas context --depth subsystem`; ECC `api-design`, `web-perimeter-owasp-2025-audit`, `/code-review`, `/orch-review` | `typescript-reviewer`, `security-reviewer`, `gravitas-impact-auditor`; `api-routes.test.ts` & `serve`/CLI/scheduler wiring checks |
| `new-app/src/presentation/web/src/` | ECC `react-patterns`, `react-performance`, `frontend-a11y`, `design-system`, `react-testing` | `react-reviewer`, `a11y-architect`, `react-build-resolver`; `react-workspaces.test.tsx` & Playwright |
| `new-app/tests/` & release readiness | Gravitas `gravitas edge-cases`, `gravitas validator`, `/gravitas-verify` (`gravitas verify`); ECC `/test-coverage`, `e2e-testing`, `/quality-gate` (`verification-loop`, `delivery-gate`, `production-audit`), `santa-method` | `gravitas-test-adversary`, `gravitas-verifier`, `tdd-guide`, `e2e-runner`, `pr-test-analyzer`, EGM Phase 4 isolated Goldfish diff review |
