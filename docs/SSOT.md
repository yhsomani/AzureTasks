# 3in1 Task Studio (Working Title) — Single Source of Truth

| Field | Value |
|---|---|
| Document ID | SSOT-001 |
| Product | 3in1 Task Studio (working title) / AzureTasks |
| Plan version | 2.3 |
| Reassessment date | 2026-11-30 |
| Status | DEC-002/003/007/011/014 are accepted for the first-release direction in ADR-0001–0005. Package-specific activation, evidence commands, remaining security/privacy/tenant decisions, and release approval are still required. This is not a release certification. |

This document defines the target product and its requirements. On 2026-11-30, the requesting user approved the first-release direction for DEC-002 (OS-native provider-secret vault), DEC-003 (one local SQLite WAL operational store using `better-sqlite3` on the Node 22 baseline), and DEC-011 (local single-operator, loopback-only operation); the dated records are in [the ADR index](./adr/README.md). Plaintext database token storage is not approved. The single-project/connection envelope (DEC-007) and runtime/framework baseline (DEC-014) are accepted in ADR-0004–0005. Package-specific activation, exact-SHA evidence, remaining security/privacy/tenant decisions, and cross-functional/release approvals still gate implementation and release claims. The source audit is in [CURRENT_STATE_AUDIT.md](./CURRENT_STATE_AUDIT.md), and validation/approval gates are in [VALIDATION_AND_READINESS.md](./VALIDATION_AND_READINESS.md). Historical reports remain under [archive/](./archive/) as non-normative evidence.

All implementation-status statements in this file are historical or target-labeled observations, never a release claim. Test counts, screenshots, local checks, and implementation reports are valid only for the exact artifact and scope that produced them. Local release acceptance requires the gates in section 20.

### Authority summary

| Artifact | Authority |
|---|---|
| This file | Normative product, behavior, architecture, data, API, security, UX, quality, operations and implementation sequence |
| `CURRENT_STATE_AUDIT.md` | Evidence about the inspected revision; does not redefine the target |
| `VALIDATION_AND_READINESS.md` | Documentation validation and pending approvals; does not prove deployment readiness |
| `archive/` | Historical context only |

Historical implementation checkpoints are retained in section 28 as evidence snapshots. They do not authorize implementation during this documentation phase.

> **2026-11-29 audit note:** [PROJECT_GAP_REGISTER.md](./PROJECT_GAP_REGISTER.md) records contradictions that require reconciliation without changing target behavior implicitly. GAP-001–006 and GAP-074–075 identify JSON-vs-SQL evidence, credential restoration, profile assumptions, duplicate canonical contracts, and incomplete shared/notification branches. ADR-0001–0003 now resolve only the DEC-002/003/011 direction; the factual corrections, remaining decisions, and compatibility evidence are still tracked separately.

## 1. Authority and Evidence

This document is the single source of truth for target product behavior, scope, architecture, interaction contracts, implementation order, and acceptance criteria. The current codebase is a migration input, not a normative specification. Historical completion reports, performance multipliers, and accessibility claims do not establish acceptance.

[section 28](#28-historical-release-evidence-and-profile-specific-release-gates) remains the evidence register for historical status and profile-specific release gates, not a competing product specification. Target startup and local operations are in [section 27](#27-runtime-startup-and-local-operations-contract); legacy commands and setup procedures are archived. If a supporting document conflicts with this plan, change it or record an explicit versioned exception here before implementation. Never turn a plan requirement into an implemented claim without evidence.

Evidence labels used throughout:

| Label | Meaning |
|---|---|
| Observed | Behavior or structure inspected in the checked-out source |
| Locally tested | Reproducible offline command passed during this assessment |
| Target | Required future behavior, not a claim about present capability |
| External gate | Requires approved tenant metadata or local installation/OS evidence |

Assessment is offline. Do not read private credentials or employee records, start persisted automation, or mutate Azure DevOps/GitHub to complete this plan. No production-readiness claim follows from documentation, static checks, or fixtures alone.

### 1.1 Reading and Implementation Order

Everything required for the target experience is specified in this file. No separate journey or page-content document is required to understand the intended product. Sections 3-5 define purpose and invariant rules; sections 6-8 define the shared experience; sections 9-17 define technical guarantees; sections 18-21 define delivery and evidence. The detailed implementation specifications are:

- Section 22: complete journey steps, decisions, recovery, and handoffs for J01-J14.
- Section 23: information architecture, exact page content, controls, layouts, dialogs, Local Operator responsibilities, and backend responsibilities for S01-S13.
- Section 24: shared content, interaction, accessibility, and state vocabulary.
- Section 25: fast initial load, shared fetches, bounded caching, progressive results, refresh, provider limits, and performance tests.
- Section 26: frontend/backend delivery mapping, acceptance scenarios, and release slicing.

Sections 22-26 elaborate the earlier requirements; they do not bypass local-boundary, policy, scope, or local-release gates. Target endpoints, new screens, optimizations, and content are requirements to implement, not features claimed to exist today. Legacy operational references are archived for provenance, not instructions for the target product.

## 2. Target Design Recommendations and Invariants

The recommendations below are the accepted first-release design baseline. DEC-002/003/007/011/014 are recorded in dated ADRs; package activation and the ADR evidence gates still apply. The scope/privacy invariants in items 2-4 and 10 remain required.

1. **Architecture recommendation:** retain Node.js 22+, TypeScript, Express 5, ports/adapters, and pure domain rules; refactor incrementally rather than rewrite the backend wholesale. Confirm stack/module support under DEC-014 and platform/runtime support under DEC-003/DEC-011.
2. Preserve explicit scope, independent remote read-back, conservative date/identity matching, safe relation copying, and non-replay of ambiguous remote writes.
3. Use a server-owned, versioned plan and durable execution/reconciliation workflow for every mutation entry point.
4. Make automatic creation, activation, and closure separate, disabled-by-default policies. Missing, invalid, or unavailable policy never grants permission.
5. **UI recommendation:** retain the existing UI as a migration shell; modularize it around explicit screen states and a shared accessible component contract before considering a framework migration.
6. **Deployment decision (DEC-011, accepted 2026-11-30):** the first release is a local, single-operator install with a loopback-only HTTP service. Hosted, shared, or non-loopback access requires a new approved authentication, authorization, privacy, and operations design.
7. Under the approved local profile, one Local Operator has all application functions; there are no app accounts or role tiers. OS identity is not individual audit attribution. Shared access requires a separate target design.
8. **Credential decision (DEC-002, accepted 2026-11-30):** store provider secrets in an OS-native credential store and only opaque references/status in the operational database. Do not silently fall back to plaintext database, JSON, `.env`, or browser storage. Supported vault platforms and all recovery/failure evidence remain release gates.
9. **Storage decision (DEC-003, accepted 2026-11-30):** use one `better-sqlite3` SQLite WAL operational database per local installation on the approved Node 22 baseline. On first run create it if absent; when present, open and migrate that exact database. Never silently replace, reset, or fall back from a corrupt/incompatible database. Database files, sidecars, and backups must never be committed or pushed.
10. Prefer honest unknown/partial/stale results over fabricated zeroes, productivity scores, or inferred working hours.

## 3. Product Vision and Boundaries

### 3.1 Purpose

Give engineering teams a trustworthy answer to three questions: which daily tasks should exist, what changes are safe to make, and what actually happened? The product is an inspectable work-operations console, not an attendance tracker or an autonomous judge of employee output.

The proposed primary persona is the **Local Operator**: the person running the application under their own OS account. This persona and single-user access model are pending DEC-011; if shared/hosted access is required, define its personas, authentication, authorization, privacy, and accountability before implementation. Roster members and organizational roles such as Developer are Azure work-item/team data, not automatically application users or permission levels.

### 3.2 Outcomes and Measurement

| Outcome | Definition and target |
|---|---|
| Correct coverage | Eligible member/series/workday combinations with exactly one matching task divided by all eligible combinations; display denominator, exclusions, unknowns, and snapshot time |
| Unintended changes | Zero changes outside the reviewed immutable plan and local policy/scope checks; any incident stops unattended execution |
| Duplicate prevention | Zero duplicates caused by retrying the same operation; unresolved remote ambiguity is investigated, never replayed |
| Traceability | Every attempted mutation has a durable intent and outcome attributed to the local installation operator, even after a crash; no per-human identity claim |
| Routine efficiency | Target median under two minutes from scope selection to reviewed submission for a 20-member week; validate through usability sessions |
| Recovery | Unknown outcomes visible immediately; operator can identify next safe action without reconstructing raw logs |

Coverage is not completion. Completed tasks are not verified hours worked. PR/commit activity is evidence of repository events, not a productivity score. Targets are release criteria, not measured current achievements.

### 3.3 Proposed Scope (Approval Pending)

The following is a bounded first-release recommendation, not an approved scope. Confirm deployment/operator model in DEC-011 and project/member scale in DEC-007 before implementation.

- Proposed first release: one organization/project per installation, one OS user/operator, loopback-only browser service, up to 100 enabled roster members; normal interactive scope 20 members by 31 days. Split larger scopes explicitly and preserve completeness metadata.
- Preserve daily series copying, planned work dates, per-person sources, selected relation copying, ad-hoc tasks, lifecycle transitions, GitHub evidence, optional automation, audit, exports, CLI, and read-only preflights.
- Add calendar exceptions, per-member planned hours, tenant capability mapping, immutable plans, durable recovery, policy management, and scoped notifications.
- Under the accepted local profile, hosted/shared use, remote browser access, and multi-host operation are excluded. If any is required, define an authenticated deployment architecture before exposure. No native mobile app, ML forecasting, bidirectional GitHub/Jira sync, binary attachment copying, child-item cloning, or unattended deletion is included in the proposed first release.
- Responsive web is the mobile product. Do not retain desktop-only critical workflows.

## 4. Current-State Assessment

### 4.1 Method and Limits

Assessment inspected composition/startup, HTTP routes/security, domain entities, planning/exploration/creation/lifecycle use cases, Azure adapters, scheduler, journal, UI structure/controller, test and CI configuration, and supporting documentation. The source baseline inspected for this reassessment is commit `80ea80c6e804b21d06274d5bd94746248e66f4c9`; the existing uncommitted changes at that point were the documentation consolidation only. This is system-level coverage, not an assertion that every line or every branch was independently reviewed. Private configuration, credentials, personal journals, live tenant behavior, and visual browser rendering were deliberately not inspected. No tests, builds, live checks, or persisted automation were run. Referenced paths are repository evidence, not proof of deployed behavior.

Source findings describe the exact source baseline above, not a frozen release artifact or deployment. Revalidate A01-A18 and rerun the required checks against the implementation-start SHA before treating any defect as still open. Keep the target safety requirements even when a later fix resolves an observed symptom.

### 4.2 Previously Reported Baseline (2026-10-28; Not Re-run)

The following results are reproduced from historical project documentation, not from this reassessment. They have no verified source SHA in this record and must not be used as evidence for the inspected source baseline.

| Check | Result | Interpretation |
|---|---|---|
| `npm run typecheck` | Passed | Source compilation only |
| `npm run typecheck:tests` | Failed: 10 errors in four files | Obsolete `bypassRules` input, private fixture access, implicit callback types, missing journal `personKey` fixtures |
| `npm run lint` | Exit 0; 23 warnings | Not acceptable to Linux CI's `--max-warnings=0` gate |
| `npm test -- --reporter=dot` | 719 tests passed in 48 suites | Fixture behavior, including some undesirable legacy expectations, not product acceptance |
| Browser, coverage, dependency audit, build | Not rerun in initial assessment | Do not reuse historical results as fresh evidence |
| Tenant, HTTPS, credential rotation, restore rehearsal | Not performed | External release gates remain open |

Tests asserting invented fallback dates/hours must change with the product contract; preserve valid regression intent, not incorrect expected values.

### 4.3 Preserve / Improve / Replace / Rebuild Register

| ID | Surface and observed implementation | Decision and reason | Priority |
|---|---|---|---|
| A01 | Express/TypeScript ports/adapters; [../src/container.ts](../new-app/src/container.ts) | Preserve layered backend; remove infrastructure coupling from use cases through typed ports | P1 |
| A02 | Separate `PlanTasksUseCase` and `CreateTasksUseCase` remain. A signed/persisted token execution use case exists, but the serve composition in [index.ts](../new-app/src/index.ts) does not inject `app.executeTasks`; the UI submits that token and the route returns 500 when the dependency is absent. The no-token route branch instead calls `createTasks` directly. | Make every mutation entry point use the same stored reviewed plan; wire and test actual composition; remove alternate recomputation. | P0 |
| A03 | Shared date/title and identity helpers exist in [task.ts](../new-app/src/domain/entities/task.ts) and [person.ts](../new-app/src/domain/entities/person.ts); not every use case has a single versioned canonical identity/series contract. | Preserve conservative matching, require complete scoped reads and verified identity; block ambiguous legacy records. | P0 |
| A04 | Current closure builds a patch setting Remaining Work to zero and state to Closed, preserves existing Completed Work and actual dates, and uses Azure `validateOnly` when available. It does not currently synthesize actual dates or copy an estimate into Completed Work. Whether zero Remaining Work is valid is tenant-dependent (DEC-001). | Specify tenant-mapped transition semantics; require reviewed evidence for mandatory fields and never infer actual effort or attendance. | P0 |
| A05 | Activation uses shared `matchesPerson` identity matching and patches state/history while preserving the existing description and recorded work fields. All-member activation eligibility nevertheless reuses `autoCloseEnabled`; per-member activation and closure consent are not independent. There is no fresh revision precondition in the transition request. | Keep the current preservation safeguards; add independent action consent and revision-bound reviewed transitions. | P0 |
| A06 | Activation is registered in `createApiRouter`, and `index.ts` passes `app.activateDailyTasks` to `AppServer`. The HTTP path is reachable in the normal serve composition; route-level role, scope, dry-run, and explicit-confirmation checks exist. | Keep composition coverage; converge activation with the target plan/run protocol and test the actual server wiring. | P0 |
| A07 | The auto-closure router is mounted at `/api/auto-closure`; configuration/audit repositories and the close use case are passed from the serve composition. The separate `VerifiedAutoClosurePolicyEngine` evaluates evidence and the member `autoCloseEnabled` flag; the rule records in `autoClosureConfigRepo` are not shown to drive that decision. | Make one versioned policy engine authoritative for configuration, simulation, scheduling, and execution; do not treat the current route as unavailable or its rules as enforced without a direct binding test. | P0 |
| A08 | `FileJournalRepository.record()` awaits a serialized flush, propagates write failures, and removes entries from its pending buffer only after the atomic write. `AtomicFileWriter` fsyncs the temporary file and renames it, but does not fsync the containing directory; the journal rewrites JSON rather than committing run/action/event transactions. | Preserve the awaited atomic-write baseline; prove/document supported crash guarantees and migrate to transactional durable run/audit storage before claiming the target recovery contract. | P0 |
| A09 | `workItemCache` is bounded to 1,000 entries with a 30-second TTL; `getWorkItem(..., { fresh: true })` bypasses it and PATCH paths invalidate the item. The cache key is only the numeric ID, which is not sufficient if one service instance later spans separate Azure connections. | Retain bounds/fresh-read behavior; key by connection/project and relevant revision when expanding scope, and test freshness at every verification path. | P0 |
| A10 | Relation copying sends one batched PATCH; a failure is reported as unverified/failed and is not replayed as individual PATCHes. Repair reads the target fresh and verifies required links before updating the journal. | Preserve no-replay behavior; make remote ambiguity and repair intent durable and operation-scoped through the plan/run protocol. | P0 |
| A11 | Azure transport has bounded request handling; [client.ts](../new-app/src/infrastructure/azure/client.ts) | Preserve no-write-replay behavior and verify every application-level fallback/reconciliation path against the same rule | P0 |
| A12 | Scheduler timers/checkpoints are process-local/config-backed; fresh configuration defaults `autoClose` and `autoActive` false. Per-member activation still shares `autoCloseEnabled`, and no durable occurrence ledger is present. | Preserve off-by-default behavior; split permissions and persist unique policy-version occurrences before dispatch. | P0 |
| A13 | Current server code includes Basic operator/viewer credentials, Entra/OIDC middleware, origin/TLS checks, security headers, and a tenant guard. The frontend `useSession` catch path sets an authenticated admin-like session. These are legacy implementation facts; deployment behavior is unverified. | Accepted local target: single operator, no app login/roles, hard loopback-only binding, strict request-class/Fetch Metadata/CSRF checks, and no public ingress. ADR-0001 selects this boundary, but existing controls are removed only after W08 replacement tests; shared/non-loopback requires a separate design. | P0 |
| A14 | Rate limits are IP-based and in-memory. The current auth limiter covers `/auth`, login, and callback paths (not `/api/session`); bulk limiting uses an explicit POST route set plus `bulk`/`batch` path matching. | Remove login-failure/account quotas with the login system; retain bounded request/concurrency/operation limits against local runaway loops and validate origin/host boundary. | P0 |
| A15 | React 19/TypeScript SPA has four workspace components and hash routing. Navigation lists a subset; direct hash routes also accept `burndown`, `lifecycle`, and `sprint-progress`. `burndown`/`lifecycle` render the Explorer-style team view, and `sprint-progress` falls through to the combined delivery view rather than a dedicated screen. Browser GET cache has a 10-second TTL but no size or connection/database bound. | Preserve useful current workspace behavior; implement the target screen contracts or remove noncanonical destinations, add bounded/scope-keyed caching, and explicitly test states. | P1 |
| A16 | GitHub PR/commit fetching and identity resolution; [../src/infrastructure/github/github-client.ts](../new-app/src/infrastructure/github/github-client.ts) | Preserve read-only evidence; explicit identity verification, bounded paging, separate degraded state | P1 |
| A17 | Restore/preflight scripts and multiple CI workflows exist; the root workflow runs test typechecking in its Windows/macOS matrix, while the app-local workflow also has a Linux test-typecheck step. Their gates differ; [root CI](../.github/workflows/ci.yml), [app CI](../new-app/.github/workflows/ci.yml), [backup script](../new-app/scripts/state-backup.mjs) | Consolidate release authority; preserve preflights, expand backup coverage for the new store, and add real serve-composition tests | P0 |
| A18 | Historical parallel closure sources/backups were reported, but the reassessed checkout contains only the maintained `close-daily-tasks.ts` source path; archived variants must not be treated as active | Confirm reachability/fixture parity at implementation-start SHA; keep any removed history in version control, not competing live source | P1 |

### 4.4 Complete Capability Inventory and Target Disposition

| Capability | Current evidence | Target |
|---|---|---|
| Connection/readiness, schema/identity/work-item preflight | Routes/scripts observed | Separate liveness, connectivity, schema compatibility, identity and write permission gates |
| Dashboard/insights/status/PR tracking | UI and fetch functions observed | Actionable exception queue with source, freshness and completeness; no fabricated KPI |
| My Work | Member-specific UI observed | Remember non-sensitive member selection; honest empty/degraded states; scoped task details |
| Explorer matrix/list, presets, search, person/date inspection | UI/use case observed | Shared eligibility, date filters in URL, duplicate/unknown/calendar reasons; table and mobile list parity |
| Burndown/recorded hours/status charts | UI/use case observed | Rename to Effort & Coverage until historical snapshots prove a true burndown; retain raw recorded values |
| Planning/date windows/series/source selection/gap detection | Domain and use cases observed | One immutable plan engine for every entry point; source revisions and conflict reasons |
| Bulk, row/cell, ad-hoc creation and verification | Routes/use cases observed | Same plan/confirm/run protocol; exact dates cannot silently expand to planner window |
| Task activation and EOD | Use cases/UI/routes are wired; serve path has role/scope/confirmation gates. Activation shares the closure opt-in; its independent revision-bound plan/run path is absent. | Tenant-mapped explicit transitions, truthful fields, separate consent and verification |
| Relation recovery | Use case/journal observed | Plan only missing allowed links; operation-scoped repair, never recreate an accepted item |
| Team/roster/source/series/GitHub scope | Model/UI/config observed | Unique verified identity, independent activation/closure flags, work schedule and effective dates |
| Scheduler creation/activation/closure/run now | Timers/status/routes observed | Independent policies, explicit member scope/limits, durable occurrence records and pause controls |
| Auto-closure rule config/audit/export | Router and repositories are mounted. The closure use case uses a separate evidence policy engine; configuration-rule-to-decision enforcement is unproven. | Bind policy editing/simulation to the same enforced, versioned use-case policy before exposing enabled status |
| Audit journal/archive/export, live/recent logs and console | Implementation observed | Durable structured operations, cursor paging, redacted streaming, append-only repair events |
| Credentials/tenant settings/theme/mobile navigation | Implementation observed | Secure connection setup, capability mapping, session status, no browser token persistence |
| CLI serve/plan/run/daemon/repair/close-today/help | Parser observed | Strict argument errors, same policies and outcomes as API; activation CLI added only with safe lifecycle support |
| Holiday/leave/per-member hours | Not represented in inspected person model | Add shared eligibility service and planned capacity; no inferred actual effort |
| Sprint assignment, CSV roster import, snapshots, notifications | Not established as end-to-end capabilities | Add in later work packages with previews, validation, versioning and delivery evidence |
| Login/roles, hosted access, multiple projects, distributed jobs | Current login/role code exists; accepted ADR-0001 does not retain app roles | DEC-011 selects local access and DEC-007 selects one connection/project. Do not remove login/roles without the tested replacement boundary. |

## 5. Non-Negotiable Domain Contract

### 5.1 Identity, Series and Workday

- Mutation identity is an active, uniquely resolved Azure ID/descriptor and exact canonical account, scoped to the configured project. Display names, email substrings and guessed GitHub suffixes cannot authorize a change.
- Canonical daily key: `(connectionId, projectId, memberId, seriesId, workDate)`. `memberId` is the stable local roster ID bound to one uniquely verified Azure identity in that connection/project. Duplicate means more than one eligible non-removed remote record with that key. Do not auto-delete duplicates.
- `workDate` is a validated Gregorian `YYYY-MM-DD` in one connection's IANA work timezone. Store event timestamps in UTC and display timezone explicitly. Never infer workday by slicing UTC strings.
- Use explicit mapped work-date metadata where supported; otherwise use reconciled full-year title plus configured scheduling fields. Contradictions or yearless ambiguity are `NEEDS_REVIEW`, not a guessed mutation target. Human resolution records evidence, actor and revision without rewriting remote history automatically.
- A source must match project/type/verified owner/series, be visible in a complete read, and carry a revision. Disabled members, absent sources, unsupported tenant fields, and permission failures block affected planned changes.
- Preserve existing Thursday CURRENT/FOLLOWING/stop-day settings through a versioned planning-window policy; show exact inclusive start/end dates. New UI says Planning Window rather than hardcoding Thursday everywhere. Live creation cannot target past workdays; historical inspection is read-only.

### 5.2 Calendar and Capacity

Eligibility order is: disabled/outside employment dates; non-working weekday; company or regional holiday; approved full-day leave; member availability override. Safety exclusions win; the Local Operator may explicitly add a working-day exception, but cannot override disabled identity or unresolved ownership. Every exclusion returns a reason code and effective policy version.

- Connection timezone is authoritative for v1; regional calendars are attached explicitly. Per-member timezones are deferred until cross-zone workday ownership is designed.
- Leave uses inclusive local dates; overlapping entries coalesce for calculation but retain audit history. Partial-day leave reduces planned capacity; full-day leave produces no expected task. Existing remote tasks on leave are shown as exceptions and never silently deleted or closed.
- Planned hours are decimal 0-24 per date, with at most two decimal places. Precedence: dated member override, weekly member schedule, project default. Full leave yields 0; partial leave cannot exceed scheduled hours. Unknown schedule blocks capacity-derived estimates, not read-only inspection.
- Original Estimate/Remaining Work may be populated only from the reviewed planned-hours policy or explicitly approved source-copy policy. Completed Work and actual dates are never derived from planned capacity, PR counts or clock time.
- Calendar/config changes invalidate unexecuted plans and future occurrences; completed runs retain the original versions.

### 5.3 Lifecycle and Field Truth

Tenant metadata defines allowed states, required fields and transitions; do not assume New/Active/Closed names exist universally. All mutation builders live in the domain and are used unchanged by HTTP, CLI and scheduler.

- Activate changes only the reviewed transition and explicit approved fields. Preserve description and recorded actual data. No implicit GitHub description replacement or fabricated 17:30 history if the action occurred at another time.
- Close changes state through tenant rules. Remaining Work=0 requires explicit reviewed policy; preserve recorded Completed Work. If tenant demands missing actual dates, description or hours, return `REQUIRED_EVIDENCE_MISSING` with fields the authorized operator must supply and repreview. Never manufacture compliance data.
- GitHub evidence is optional linked context. An unavailable GitHub integration must not be reported as zero activity, and cannot prove completion. Publishing a generated evidence section is a separate previewed opt-in preserving user text.
- A task in an unexpected or terminal state is skipped/blocked according to tenant transition metadata. Date, assignee, series or revision changes between preview and execution require a fresh plan.
- Automatic policy disabled, missing, corrupt, expired, or not resolvable means no unattended write. Per-member auto-activation and auto-closure flags are distinct and default false.

## 6. End-to-End Journeys

| ID | Journey and ordered flow | Success and recovery contract |
|---|---|---|
| J01 | Open the approved app origin -> initialize/open the approved local store -> configure connection/credentials -> read-only schema/identity checks -> roster/source review -> Explorer | Database bootstrap fails closed on corruption/migration errors; optional GitHub can be skipped; no scheduler starts during setup. Use the accepted loopback origin and local credential boundary once W01/W05 implement and test them. |
| J02 | Overview exception -> Explorer member/date filters -> inspect task/source/date evidence -> choose exact gaps -> preview | Unknown data cannot render as missing; zero selection is a deliberate empty selection |
| J03 | Planner scope/window -> fetch complete source/duplicates -> immutable plan -> field/link review -> confirm -> run -> results | Execute exactly approved ready actions; no silent expansion; partial/uncertain rows link to recovery |
| J04 | Explorer empty cell -> ad-hoc source/title/estimate review -> single-action plan -> confirm -> read-back | Exactly one person/date; existing duplicate or source change blocks; failed submission preserves edits |
| J05 | Lifecycle destination -> activate/close mode -> member/date selection -> read-only preview -> required fields -> repreview -> confirm | Local operator has the same controls for all roster members; live date is current configured workday; no missing work evidence is synthesized |
| J06 | Team add/edit -> identity validation -> source/series verification -> calendar/capacity assignment -> versioned save | Conflict shows current vs edited values; disabling affects future actions, never deletes remote records |
| J07 | Calendar month/list -> holiday/leave draft -> impact preview -> save effective version -> regenerate affected plans | Existing tasks flagged for review; planned exclusions propagate consistently to coverage and automation |
| J08 | Automation policy -> job/member scope/limits -> policy simulation -> next-occurrence preview -> explicit enable -> observe occurrence | Fresh install off; restart cannot replay unknown writes; pause prevents new attempts, not undo in-flight requests |
| J09 | Run partial/unknown -> fresh remote reconciliation -> verified outcome or unresolved evidence -> selected repair plan -> confirm | Never re-create a remotely accepted task to fix links/audit; preserve original intent and add follow-up events |
| J10 | Activity filters -> run detail -> event timeline -> reviewed local export | Export matches reviewed scope; secrets excluded; formula-safe CSV; retention cannot silently erase evidence |
| J11 | Settings connection/schema/token change -> sanitized validation -> impact summary -> versioned save -> recheck | Scope changes invalidate plans and pause automation until revalidated; stored tokens remain local and are never returned by read APIs |
| J12 | Notification channel configure -> synthetic test -> consent/scope -> run outcome -> queued send -> delivery status | No employee evidence sent by default; delivery failure never reruns an Azure operation |
| J13 | CLI plan -> inspect JSON/text plan -> explicit scope/confirm -> execute existing plan -> machine-readable outcome | Same identity/policy/date enforcement as browser; unknown flags fail; interrupted session can inspect run by ID |
| J14 | Maintenance pause -> drain runs -> protected local backup -> restore to empty local staging -> integrity/reconciliation -> explicit resume | Database/sidecars/backups stay outside Git tracking; restored uncertain runs cannot replay automatically |

## 7. Information Architecture and Screen Specifications

### 7.1 Navigation and Shared Shell

Keep current hash routes as redirects while introducing canonical destinations: Overview, My Work, Explorer, Planner, Lifecycle, Calendar, Automation, Team, Activity, Logs, Settings, and Setup when required. Rename Daily Burndown to Effort & Coverage; Audit Log becomes Activity with Runs and Events tabs. Preserve deep links and browser back/forward. Console is optional secondary telemetry, not the only result surface.

Header shows product name, connection/project, work timezone, local data status, freshness and contextual refresh. Global mutation shortcuts route to scoped Lifecycle/Planner, never execute. Sidebar groups Observe, Change, Automate, Manage and Investigate. On narrow screens it is a modal navigation drawer with backdrop, Escape and focus return. There is no sign-in, user selector, role badge or role-dependent navigation.

### 7.2 Screen Contracts

| ID | Screen | Required content and controls | Specific states and acceptance |
|---|---|---|---|
| S01 | Local setup/connection health (accepted DEC-011 profile) | Database status, Azure/GitHub connection metadata, credential-vault configured/edit/delete controls, schema map, read-only identity/source checks | Database absent/creating/ready/corrupt, vault unavailable/locked, unconfigured, checking, incompatible, denied, ready, GitHub degraded; retry failed step without restarting validated steps |
| S02 | Overview (`dashboard`) | Compact health strip; exceptions sorted by blocked/unknown/duplicate/missing; reviewed next action; recent runs; secondary activity totals | Each metric has date/scope/source and completeness; clicking an exception preserves filters; no hero illustration or unsupported insight |
| S03 | My Work (`mywork`) | Member selector, workday/range, task state/links, date evidence, recorded hours, PR context | No selection, disabled member, empty, stale, upstream failure; selected roster member is a data scope, not an application login |
| S04 | Explorer (`explorer`) | Presets/custom dates, searchable member selection, matrix/list mode, status/series filters, freshness, selected-gap count | Complete/partial/unknown cells, duplicate expansion, holiday/leave indicators; keyboard-operable task details; review gaps carries exact cells |
| S05 | Effort & Coverage (`burndown` redirect) | Month/member filters, recorded estimate/remaining/completed table, chart alternative, completeness counts | Missing hours are null; no invented daily history from current snapshots; a true burndown requires stored historical observations |
| S06 | Planner (`planner`) | Scope -> plan -> review -> result steps; source/revision, dates, fields, links, blocked reasons, totals; ad-hoc entry | Draft/loading/ready/empty/blocked/expired/submitting/running/partial/unknown; selections change invalidates confirmation; reload can reopen run |
| S07 | Lifecycle (new; existing EOD/active dialogs redirect) | Activate/close segmented mode; current workday; scoped tasks; before/after fields; required evidence inputs | Already-state, incompatible, policy denied, revision conflict; live transition requires explicit reviewed rows and reason; dry-run has no remote mutation |
| S08 | Team (`people`) | Search/list, enabled state, verified Azure identity, series/source, organizational pod/job-role metadata, GitHub scope, calendar/hours, separate automation consents | Add/edit/disable, invalid/duplicate identity, unresolved source, dirty/version conflict; organizational metadata never gates the Local Operator's app access |
| S09 | Calendar (new) | Month/list tabs; project/regional holidays, member leave, availability, capacity and effective dates; impact preview | Overlap, partial leave, invalid range, zero-capacity day, existing-task exception; identical eligibility reasons in all dependent screens |
| S10 | Automation (`scheduler` redirect) | Global pause; separate create/activate/close policies; member scope, calendar, schedule/timezone, max actions, next occurrences, attempt history | Disabled/unvalidated/enabled/paused/running/missed/failed/unknown; separate save and enable; run-now requires fresh manual plan |
| S11 | Activity (`journal` redirect) | Runs/events tabs, actor/type/member/date/outcome filters, cursor pagination, export; run detail timeline and recovery actions | Empty/corrupt/unavailable/redacted/partial/unknown; original and repair evidence visible together; remote outcome and audit status separate |
| S12 | Logs (`logs`) and console | Level/search/run filters, pause/resume, connection state, bounded history, auto-follow toggle, download sanitized scope | Reconnecting/app offline/truncated stream; scroll position retained when paused; new-event count; logs not used as audit authority |
| S13 | Settings (`settings`) | Connections/schema, planning defaults, credential-vault add/replace/delete, deployment-boundary status, notifications, retention policy/backups, display preferences | Validation, unsaved, saving, conflict, failed validation; connection changes pause affected automation; stored token values are write-only and never returned; destructive retention controls stay unavailable until DEC-005 is approved |

### 7.3 Overlay and Detail Mapping

Current `dateInspectModal` becomes cell/date detail with task links, duplicates, recorded date provenance and eligibility reasons. `userInspectModal` becomes member coverage detail. `confirmModal` becomes shared immutable-plan confirmation. `personModal` remains team editing, upgraded to full-height sheet on mobile. `adHocModal` remains a compact single-task editor. `eodModal` and `activeModal` become Lifecycle preview/detail, not independent engines. `executionDrawer` remains a log panel linked to a persistent run-detail page.

Add only genuinely needed dialogs: unsaved-changes decision, calendar exception editor, automation enable confirmation, configuration conflict, and credential replacement/deletion confirmation. A retention-purge dialog is deferred until DEC-005 defines and approves its policy. Avoid nested dialogs. An overlay has a title, initial focus, close control, Escape handling, focus containment, inert background, and return target. Long tables use a detail page/sheet instead of compressing an entire workflow into a small modal.

### 7.4 Universal Screen State Machine

Every data region implements `idle -> loading -> ready | empty | partial | error`; ready data may also be stale. Mutating regions add `validating -> confirming -> submitting -> running -> terminal`. Terminal outcomes are verified, accepted-unverified, uncertain, blocked, failed-before-write, cancelled-before-write, or partial aggregate.

- Initial loading: dimension-stable skeleton and `aria-busy`; never a misleading 0 count.
- Refresh: keep existing data labeled stale with last-successful timestamp; sequence/cancel requests so old filters cannot overwrite new results. Cached fallback must retain the error and cannot enable writes.
- Empty: distinguish no roster, no selection, no eligible dates, no matching tasks, no missing tasks, and no activity.
- Partial: identify affected members/dates and failed source; disable any action depending on incomplete discovery, while allowing unrelated read-only inspection.
- Error: plain-language cause, safe retry action, correlation ID and preserved inputs. If the local database or loopback safety boundary is unavailable, suspend new writes; do not simulate a login or silently grant an application role.
- During write: disable repeated submission, show stable row progress and run ID. Closing the overlay or navigating away does not cancel an in-flight remote call.
- Cancellation: cancel not-yet-started actions only. Explain remaining in-flight/unknown outcomes. No generic Undo for remote creation or state transitions.
- Results: count verified/accepted-unverified/unknown/blocked/skipped separately; “completed” never means every remote mutation verified.

## 8. Design System and Interaction Contract

### 8.1 Visual Direction

Use a quiet operations workspace with white/neutral surfaces, charcoal typography, emerald actions, blue informational states and amber/red exceptions. Preserve dark preference but use neutral charcoal rather than navy panels. Remove orbital motifs, editorial headings, nested cards and explanatory marketing text. Use unframed page sections, dividers and dense semantic tables. Cards are for repeated entities and true framed tools, not every page region.

| Token | Light | Dark | Contract |
|---|---|---|---|
| Canvas | `#f6f7f8` | `#151719` | Low-contrast neutral background |
| Surface | `#ffffff` | `#202326` | Primary readable surface |
| Text | `#202529` | `#f3f5f6` | Body text |
| Muted text | `#536068` | `#b5bfc5` | Still meets 4.5:1 on its actual background |
| Action | `#006644` | `#8ce9c0` | Light on-action white; dark on-action `#10372b` |
| Information | `#175da8` | `#9ac8ff` | Not interchangeable with primary action |
| Warning | `#795200` | `#f2cd72` | Icon + label, never color alone |
| Danger | `#b42318` | `#ffb4a9` | Verify foreground/background pairs |
| Border | `#c6cdd2` | `#657078` | Test interactive boundaries at 3:1 |

Tokens are target seeds; automated contrast checks on each actual text/control pair are release gates. Do not claim compliance from hex substitution alone.

- Fonts: self-host Public Sans for UI and IBM Plex Mono for identifiers/numeric logs, with safe local fallbacks. Body 14px/20px, labels 13px/18px, page heading 24px/32px, section heading 18px/24px; 16px form inputs on mobile. Letter spacing 0; no viewport-scaled fonts.
- Spacing scale 4/8/12/16/24/32px; 4px control and 8px maximum card/dialog corner radius. Fixed icon boxes, reserved loading space, stable table tracks and chart aspect ratios prevent layout shift.
- Controls: labeled inputs/selects, segmented controls for matrix/list or lifecycle mode, toggles for binary policy, checkboxes for selection, numeric inputs for hours, menus for row actions. Use installed/self-hosted Lucide icons with accessible names and tooltips; do not hand-draw a parallel icon family.
- One clear primary action per context. Use explicit command labels such as Review 12 Changes and Confirm Creation; never ambiguous Run on a destructive transition.

### 8.2 Micro-Interactions

| Interaction | Required behavior |
|---|---|
| Filter editing | Apply for server-heavy scopes; local text search debounced 200ms; visible loading and result count; selection retained |
| Selection | Checkbox state and selected count update immediately; deselect-all never means all; batch scope enumerated at confirmation |
| Validation | Validate on submit and after touched-field blur; summary links to field, error text linked with `aria-describedby`; preserve values |
| Confirmation | Show connection, exact members/dates/IDs, before/after patch, skipped/blocked counts, plan expiration and irreversible nature |
| Submission | Immediate pressed/busy feedback, stable button width, duplicate click suppressed; server idempotency remains authoritative |
| Save | Dirty indicator; spinner only within action; persistent success/version and inline failure; no optimistic policy-enable state |
| Row details | Restore focus to originating row; action menu Escape closes menu first; no hover-only critical actions |
| Toast | Success 5s, informational 8s, failure persistent until dismissed; pause on hover/focus; durable result also remains on screen |
| Progress | Announce start and meaningful completion summaries, not every log line; rows remain inspectable |
| Motion | 120ms opacity and 160ms panel transition; no decorative loading animation; reduced-motion disables movement |
| Live stream | Auto-follow only when already at end; pause keeps position and provides count of new events; bounded reconnect backoff |
| Theme | Respect system initially, persist explicit preference locally; repaint charts from existing data without refetch or layout shift |

### 8.3 Responsive and Accessibility Acceptance

Target WCAG 2.2 AA. At 375, 768, 1024 and 1440px, all screens, dialogs and failure states must be operable. Below 768px filters collapse into a sheet and primary tables offer a structured list; true matrices scroll in a named region with sticky row/date headers and a list alternative. No page-wide horizontal scroll or sticky control obscuring focused content.

- Semantic landmarks, one h1 per screen, real links for navigation, buttons for commands, active `aria-current`, visible skip link and heading focus on route change.
- All controls keyboard reachable in logical order; no clickable nonsemantic cells; select native table semantics unless a full keyboard grid is implemented and tested.
- Focus indicator minimum 2px with sufficient contrast; target size 44px for touch controls, never below WCAG minimum without applicable exception; 200% zoom and 320 CSS-pixel reflow pass.
- Text contrast >=4.5:1; large text and non-text controls >=3:1; statuses also have text/icon. Accessible charts have equivalent data table and units; missing data is not connected as a zero point.
- Dialog focus trap/restoration, Escape, inert background; navigation drawer and console exclude hidden controls from focus.
- Screen reader tests with VoiceOver/Safari and NVDA/Firefox or Chrome; keyboard-only, reduced motion, forced colors and genuine errors. Automated axe checks supplement rather than replace these sessions.

## 9. Target Architecture

### 9.1 Deployment and Module Boundaries

```mermaid
flowchart TD
	UI[Modular web UI] --> API[Express API and actor boundary]
	CLI[Strict CLI] --> APP[Application commands and queries]
	API --> APP
	JOB[Scheduler occurrences] --> APP
	APP --> DOMAIN[Plan, eligibility, identity and patch policies]
	APP --> STORE[Transactional run and policy ports]
	APP --> AZ[Azure read and command ports]
	APP --> GH[GitHub read-only evidence port]
	STORE --> DB[Single-host SQLite WAL]
	AZ --> REMOTE[Azure DevOps]
	GH --> GREMOTE[GitHub]
	APP --> OUTBOX[Notification outbox]
```

Remain a modular monolith. Domain has no filesystem, HTTP, UI or concrete GitHub client imports. Application coordinates typed ports with injected clock, ID generator and `local_operator` context; there is no app authorization context or role decision. Infrastructure handles transport/storage. Presentation validates transport shape and local loopback/origin safety; it does not decide different domain rules. Build/container tests must prove every exposed feature is actually reachable.

Target modules: local database/bootstrap, connections/capabilities, integration credentials, roster/identity, calendar/capacity, planning, execution/reconciliation, lifecycle, automation, audit, evidence, notifications and local settings/maintenance. Keep use cases small by responsibility, not arbitrary line counts. Replace duplicate source files only after reachability tests. No microservices or framework migration in foundation work.

### 9.2 Storage Decision

Accepted local default under ADR-0003: use `new-app/data/workops.db` as the per-install operational source of truth, subject to the W05 compatibility, migration, restore, and supported-platform evidence gates. At startup, check whether this file exists: create/initialize it with safe defaults when absent; if present, open that exact file and apply supported forward migrations. If the main file is absent but WAL/SHM, backup, or migration artifacts exist, stop and preserve them for recovery rather than initializing an empty database. Never silently replace, reset, or fall back from an existing unreadable database. SQLite WAL uses a maintained Node 22-compatible driver, prepared statements, schema migrations, foreign keys, transactions and busy timeout. Select/pin the supported driver and OS envelope in W05 after installation, migration, and restore tests. Do not use experimental runtime SQLite APIs silently. Under the local profile, one writer service only; no NFS/shared-volume SQLite, hosted storage, or second scheduler process.

Reason: durable intents, idempotency, indexed runs, versioned policy, credential references and outbox need transactions that independently rewritten JSON arrays cannot provide. Before migration, export/import only approved non-secret configuration; never put tokens in JSON, and never run dual independent writers.

### 9.3 Data Contracts

| Model | Required fields and invariants |
|---|---|
| Connection | ID, organization/project IDs, HTTPS endpoint allowlist, timezone, capability revision, token configured/status flags, health timestamps; contains no token value |
| IntegrationCredentialReference | Connection ID, provider (`azure_devops|github|notification_channel`), opaque OS-vault reference, configured/status flags, created/updated timestamps and actor. Unique per connection/provider/name. The database contains no secret value; the OS credential store is the secret authority under DEC-002. |
| Member | Stable key, verified Azure identity ID/account, display name, enabled/effective dates, organizational pod/role, series mapping, independent automation consent, GitHub identity verification state |
| TaskSeries | ID, connection/type, source selection/override, full-year naming policy, date field mapping, allowed copied fields/relations, revision |
| Calendar/Availability | ID/version, region, work weekdays, holiday dates, member leave/partial capacity, effective interval, actor/change reason |
| Plan | UUID, constant actor `local_operator`, action kind, explicit member/date/task IDs, connection/config/calendar/policy versions, fetched revisions, complete-read proof, actions/diffs/reasons, createdAt, expiresAt, content hash |
| PlanAction | Stable action ID, canonical daily key, source/task revision, safe patch/link diff, eligibility result; ready/blocked/skipped and reason code |
| Run/RunAction | Run ID, plan ID/hash, actor=`local_operator`, trigger, idempotency key, occurrence ID, before snapshot, intent timestamp, remote ID/request ID, outcome, verification/audit statuses, error class |
| AuditEvent | Immutable UUID/sequence, run/action/config reference, actor=`local_operator`, UTC timestamp, type, sanitized payload, previous event reference; corrections append rather than overwrite |
| AutomationPolicy | Version, job kind, exact member scope, timezone/schedule, effective dates, max actions, allow/deny rules, Local Operator confirmation, enabled/paused status, next occurrence |
| Occurrence | Unique policy/version/local-workday/job key, scheduled UTC time, checkpoint, attempt/result; unresolved occurrence cannot dispatch again |
| NotificationDelivery | Event/run ID, channel reference, minimized payload hash, attempt count, delivery status and retryAt; separate from Azure success |

Typed enums distinguish `remoteOutcome`, `verificationStatus` and `auditStatus`; avoid encoding closure as a creation record or one misleading success boolean. Database uniqueness prevents concurrent local submissions of the same canonical action, but is not a guarantee of remote exactly-once behavior.

## 10. Plan, Execute and Recover Protocol

### 10.1 Immutable Plan

1. Enforce the accepted deployment trust boundary (loopback plus exact Host, request-class Origin, Fetch Metadata, and CSRF checks) and explicit operation scope; writes never expand omitted/empty lists to all. The no-login/no-role target applies under ADR-0001 after its replacement boundary passes.
2. Resolve identity, tenant capability, eligibility and source/date evidence. Fetch all expected IDs; truncation or missing read-back coverage blocks the affected plan.
3. Generate one deterministic action list for UI, CLI and scheduler. Plans expire after five minutes by default, sooner on configuration/policy changes or workday rollover.
4. Persist the plan and hash server-side. Confirmation sends plan ID/hash, explicit selected ready action IDs, and idempotency key, not client-reconstructed patch bodies.
5. Under execution ownership, recheck loopback/origin safety, plan integrity, policy eligibility, versions, current local workday, duplicate key and fresh remote revisions. Any changed precondition yields 409 and a new preview; never silently execute a revised plan.

### 10.2 Durable Execution

Persist run/action intent before each remote mutation. If intent cannot commit, no remote call. Dispatch a write once; read-back bypasses cache and verifies identity, project/type, date/title, requested fields and allowed links. Persist outcome and verification separately before reporting completion.

```text
ready -> intent_committed -> dispatching -> accepted -> verified
																			-> accepted_unverified
																			-> uncertain -> reconciliation_required
												 -> rejected_before_commit
ready -> blocked | skipped | cancelled_before_dispatch
```

A crash after `dispatching` is uncertain until reconciled. A committed request followed by audit failure is not safe to resubmit. Do not claim an atomic transaction spans SQLite and Azure. Return the run ID as soon as durably created; subsequent polling/SSE exposes progress. A run can be partial without losing successful rows.

### 10.3 Retry and Reconciliation

- Retry only replay-safe GET and read-only WIQL SELECT with bounded exponential jitter, provider Retry-After and overall deadline. Classify requests by semantics, not HTTP method alone.
- Never auto-replay create/PATCH after timeout, connection loss, 429 or ambiguous 5xx, including service-level relation fallbacks and lifecycle recovery. A definite rule rejection allows correction only through a new reviewed plan.
- Reconcile against fresh exact key/ID, owner/date/revision and planned fields. One proven remote result may resolve the action; zero results after an ambiguous create does not prove the request cannot commit later. Keep uncertain until operator-approved resolution.
- Relation repair computes missing allowed links from a fresh target and never blindly appends every source link. Do not copy child hierarchy, binary attachments or computed attributes. Verify target after repair.
- Cancellation stops undispatched work; unexpected ownership loss stops new writes. No automatic rollback/delete/reopen. Compensating actions require a separately authorized plan.

## 11. API and CLI Contracts

Introduce `/api/v2` behind a feature flag. Existing routes remain adapters only until migrated; they must not retain an alternate unsafe write path. Once v2 write support is enabled, legacy writes are disabled or translated to the same stored-plan protocol, never independently executed.

| Endpoint | Contract |
|---|---|
| `GET /api/health`, `/api/ready` | Loopback-only liveness/readiness; no login. Readiness reports local database and Azure/GitHub integration state separately; optional GitHub does not block Azure readiness. |
| `GET /api/v2/local-status` | Local database/schema state, loopback boundary status, configured connection/token status and scheduler state; no user account, role, session, or token value |
| `GET /api/v2/connections`, `POST /api/v2/connections` | List saved local connections; create a local connection draft from organization URI, project ID, timezone and work-item type only. No provider token or remote mutation in create. |
| `GET/PUT /api/v2/connections/:id` | Read or version-update a saved local connection; updates require `If-Match`, invalidates plans, and pauses affected policies |
| `GET /api/v2/connections/:id/capabilities` | Read-only tenant mapping/validation and reasoned incompatible states |
| `PUT/DELETE /api/v2/connections/:id/integrations/{azure-devops,github}/token`; `POST /api/v2/connections/:id/integrations/{provider}/check` | Add/replace/delete token or explicitly perform a read-only provider check; responses contain status only, never token values |
| `GET /api/v2/coverage` | Connection/member/date/series scope; rows and cursor; snapshot/freshness/completeness metadata |
| `POST /api/v2/plans` | Read-only with respect to Azure; persists a local preview for create/ad-hoc/activate/close/repair and returns blockers, hash and expiry |
| `POST /api/v2/runs` | Plan ID/hash/action IDs plus explicit confirmation; `Idempotency-Key` required; 202 run resource |
| `GET /api/v2/runs/:id`, `/events` | Durable outcome and loopback/origin-checked SSE progress; reconnect by event sequence |
| `POST /api/v2/runs/:id/reconcile` | Loopback/origin-checked read-only remote reconciliation; no replay of mutations |
| `POST /api/v2/runs/:id/cancel` | Cancel only undispatched actions; result enumerates in-flight actions |
| `GET/PUT /api/v2/connections/:id/{members,calendars,series,policies,settings}` | Versioned local resources; PUT requires If-Match, validates references and records `local_operator` |
| `POST /api/v2/policies/:id/simulate` | Read-only occurrence/scope/deny-reason preview |
| `POST /api/v2/policies/:id/enable`, `/pause` | Explicit policy version and confirmation from the Local Operator; business policy checks remain mandatory |
| `GET /api/v2/activity`, `/activity/export` | Filtered cursor results; local operator can export, with format/scope validated and large exports bounded/queued |
| `GET /api/v2/evidence` | Explicit verified identity/repository/date scope, complete/partial/unavailable states |
| `POST /api/v2/connections/:id/check` | Read-only tenant diagnostics, loopback/Host/Origin protected despite being nonmutating |

Success response: `data`, `meta.requestId`, snapshot time, completeness and next cursor where applicable. Error response: stable `code`, safe `message`, field errors, `requestId`, retry guidance and run ID if dispatched. 400 malformed, 403 rejected non-loopback/foreign-origin/unsafe-host request, 404 unknown, 409 stale/conflict, 422 domain/policy/capability block, 429 throttled with Retry-After, 502 upstream read failure, 503 unavailable/durability failure. There is no 401 login flow or user-role 403. Redact provider internals and tokens; keep sanitized detail in protected local logs.

Input limits: JSON <=1MiB; member lists <=100, interactive actions <=200 per run, default date range <=31 days and hard limit 92; titles <=255 characters subject to lower tenant limit; description <=64KiB sanitized/validated; list page 50 default/200 maximum; server-defined cursor, not arbitrary offsets. Reject duplicate keys, invalid dates/timezones, nonfinite/negative numeric data, unknown writable fields and unsupported export formats. Validate upstream responses too.

CLI target: `plan --kind ... --person ... --from ... --to ... --json`; `execute --plan <id> --hash <hash> --yes`; `run-status`, `reconcile`, `policy simulate`, `policy enable`, existing read-only verification commands. No implicit all for writes; `--all` enumerates/snapshots scope. Unknown commands/options fail. Exit 0 verified/no-op, 1 blocked/input, 2 partial/uncertain, 3 dependency/durability failure; document compatibility changes. Never auto-start automation for plan/help/verification or module import.

## 12. Automation and Policy Semantics

- Separate create/activate/close policy records, per-member consent and schedule. Unattended eligibility requires enabled policy AND enabled member AND action consent AND calendar eligibility AND validated capability AND bounded action count. This is business policy, not app-user authorization.
- Deny rules override allow rules. No rules means denied. Reference IDs are authoritative; unresolved team/role membership blocks policy enabling. Organizational `pod` is not proof of Azure team membership. Rule simulator shows matched IDs and effective reasons per member.
- Manual lifecycle is available to the Local Operator regardless of unattended opt-in, but must display that opt-out, require explicit selected tasks and preserve any mandatory policy deny. No implicit override through all-members mode.
- Deterministic local schedule converted to UTC with an injected clock. For DST, skip a nonexistent local occurrence and record it; use the first occurrence of an ambiguous time once. Preview next seven occurrences with timezone offsets.
- Persist occurrence before dispatch. One attempt per occurrence; failure/empty result does not cause heartbeat repeats. Manual run-now creates a separately approved run, not a hidden reset of checkpoint.
- Missed windows are logged and skipped, not caught up automatically. Resume starts at the next future occurrence after validation. Pause persisted policy before timers stop; failed persistence must surface actual state. Global emergency pause blocks new dispatch immediately even if policy persistence subsequently fails.
- Replace randomized closure timing with deterministic configured windows; load spreading, if needed, uses a persisted occurrence time bounded by the approved window.
- Config/source/calendar/identity changes pause affected automation; revalidation and Local Operator re-enable required. Fresh installs and migrated ambiguous settings start paused. Migration never silently enables a job because a boolean was absent.

## 13. Security, Privacy and Governance

### 13.1 Accepted Local Operator and Access Model

This is the accepted first-release profile under ADR-0001. Do not remove the current access controls or ship a no-login server until the selected replacement boundary is implemented and tested atomically.

- In the local profile, the sole application persona is Local Operator. There is no app login, application user table, session, password, viewer/admin/lead/developer access role, role matrix, per-user permission, or role-gated navigation in the target.
- The Local Operator can inspect all configured project data, manage the roster/calendar/policies, add/replace/delete integration tokens, create/activate/close/repair tasks through the reviewed plan/run process, inspect/export local audit data, and maintain backups.
- Domain safety rules still apply uniformly to every operation: explicit scope, immutable plan, version/revision checks, confirmation, policy/consent rules for unattended jobs, no ambiguous-write replay, and durable audit. These are operation/data safeguards, not user roles.
- Under that profile, every local operation is attributed to the constant actor `local_operator` and the local installation ID. Do not claim individual human attribution or use Azure organizational job roles, pod, or team membership as application permissions.
- This model is valid only for one trusted local OS user on one machine. Other OS users must use separate installations/databases. The app binds only to `127.0.0.1`; remote, shared, hosted, or non-loopback access is not supported. Any such requirement needs a separately approved authenticated deployment design before implementation.

### 13.2 Required Local-Only Controls

These controls apply to the accepted DEC-011 local-only profile. They are not a substitute for an authenticated design if a future shared or remote profile is approved.

- Bind only to numeric IPv4 loopback `127.0.0.1`; reject wildcard, LAN, public, proxy-forwarded, or non-loopback binding. Do not expose an ingress, tunnel, or remote desktop port as a supported deployment. A future remote mode requires a new security design with authentication before it can ship.
- Enforce the canonical request-class contract in §32.11: bootstrap and public static assets use the narrow exact-Host/same-origin Fetch Metadata exceptions required to load the application; protected JSON/SSE requests use the process nonce and accepted Origin behavior for forbidden/omitted browser headers; all state-changing browser requests require `X-Local-CSRF`. Deliver the nonce only in the same-origin bootstrap response, never in a URL or persistent browser storage. Disable CORS and reject foreign-site/foreign-host requests. The UI and API remain available only from the same local origin, with no application login.
- Under accepted ADR-0003, keep operational state at `new-app/data/workops.db`. Create `new-app/data/` with owner-only permissions (POSIX mode 0700); create database, WAL, SHM, temporary files, backups and exports with owner-only permissions (POSIX mode 0600). On Windows, apply an ACL restricted to the current OS user. Verify permissions at startup and fail closed if they cannot be secured.
- Store Azure DevOps, GitHub, and notification-provider secrets in the OS-native credential store behind a typed credential-vault port. The operational database stores only opaque references and non-secret status. There is no plaintext database/JSON/`.env`/browser-storage fallback. If the OS credential store is unavailable or locked, dependent integrations remain unavailable and writes are blocked. Confirm supported OS/keychain behavior and recovery under DEC-002 before implementation.
- Approve operational-data at-rest protection under DEC-012. The recommended baseline is enforced OS full-disk encryption plus owner-only file access, and encrypted backup/export handling with documented key recovery. Do not claim that SQLite file permissions alone provide encryption; do not ship backup/restore behavior until the selected scheme and recovery path are tested.
- Token add/replace is write-only: input is sent once over the approved local origin, value is stored in the OS credential store, and subsequent reads show only `configured`, provider, last-updated time, and non-sensitive validation status. The operator can replace or delete a token. Never return the stored value, log it, export it, put it in a URL, or include it in a plan/audit payload. Revoke lost/replaced provider tokens.
- Git must never track `workops.db`, `*.db-wal`, `*.db-shm`, local token/config databases, backups, dumps, or exports. Ignore rules and CI/index checks are required implementation acceptance criteria; do not rely on a filename convention alone.
- Startup checks whether the database exists. If absent, create the directory/database, initialize the current schema, and seed only safe defaults (no token, automation disabled). If present, open that exact database and apply only supported forward migrations. On bad permissions, corruption, future schema version, or migration failure, stop with recovery guidance; never delete, replace, silently reset, or fall back to an empty/file-based database.
- Schema-validate API/provider payloads; sanitize rendered HTML and restrict link schemes. Use tenant-specific field allowlists and encode WIQL values safely. Verify TLS for all Azure/GitHub connections.
- Restrict configurable API/webhook endpoints to explicit HTTPS allowlists; reject loopback/private/link-local/metadata destinations and unsafe redirects for outbound integrations. Protect against SSRF and DNS rebinding in diagnostics/notifications.
- Keep bounded general and operation-class rate/concurrency limits. Add login/account controls if required by the approved shared-access profile; bound request bodies, log subscriptions, caches and violation tracking; close timers/listeners on shutdown/SSE disconnect.
- Self-host scripts/fonts/icons/chart assets; tighten CSP to eliminate unsafe inline styles/scripts as UI migration proceeds.
- Audit actor (`local_operator`), action, scope, policy/config version, and outcomes. Append-only application records are not tamper-proof against a person with OS-level file access. The local OS account and file permissions are the v1 security boundary.
- Retention and deletion remain explicit, previewed, locally audited operations. Do not expose destructive purge until DEC-005 approves retention, legal-hold, backup, and restore semantics. Do not silently prune journal backups. No leave-reason free text is collected. Hosted compliance retention is out of the proposed local profile.

## 14. Performance and Scalability

### 14.1 Target Budgets

Reference local load: 100 configured roster members, interactive scope 20 x 31 days, 10,000 indexed work-item observations, 100,000 audit events, one Local Operator with at most 10 concurrent local read operations (UI/background refresh), one serialized mutation, and 2 vCPU/4GiB RAM. Benchmark synthetic provider latency (100ms median) and separately record approved tenant/proxy results.

| Metric | Target and measurement |
|---|---|
| UI response to local interaction | p95 <100ms; no normal render task >50ms without yielding/virtualization |
| First usable shell | <=2s on defined mid-tier mobile test; compressed initial JS+CSS <=250KiB excluding deferred charts |
| Warm read API | p95 <300ms excluding explicitly reported upstream work |
| Cold scope/plan | p95 <=5s for reference scope/provider fixture; show progress after 1s; job resource after 10s rather than an indefinitely hanging screen |
| Durable run submission | <=500ms local acknowledgment; never weaken disk durability to meet latency |
| Verification | Begin fresh read immediately after accepted write; unresolved after 30s marked accepted-unverified, with bounded reconciliation task |
| Memory | RSS <512MiB at reference load, stable after 60-minute soak; no unbounded cache/listener growth |
| Local startup/readiness | p95 <=3s for the reference local database; corrupt/incompatible DB or unsafe permissions stop startup before any provider mutation. This is not a hosted availability SLA. |

### 14.2 Implementation Rules

- Batch reads by provider limit and deduplicate requests; validate exact expected ID coverage. Bounded read concurrency default 4, writes serialized for v1, configurable lower under tenant throttling. Stop dispatch on provider throttling, do not fan out retries.
- Source discovery uses explicit work-date fields/indexed observations where trustworthy. Retain the current 5,000-candidate fail-closed guard until safe query partitioning proves exhaustive results. Do not solve performance by silently truncating.
- Server read cache maximum 1,000 items with 30s TTL initially, keyed by connection/project/type/identity/revision; coalesce in-flight reads. Mutation invalidates affected keys. Verification, duplicate recheck and reconciliation always request fresh data.
- UI cache maximum 50 scope entries, 30s TTL, connection/version keys, clear on local database/connection/scope changes; never store secrets. Cached provider error fallback must show stale/degraded state.
- SQL indexes on connection/member/workdate/series, run timestamps/outcomes, occurrence uniqueness and audit sequence. Cursor-page activity and exports, do not read all archives for every request.
- Lazy-load chart assets, reuse chart instances, render visible table windows with accessible pagination fallback, cancel obsolete requests and release view resources on navigation.
- Measure real latency/call counts/event-loop lag; historical 10x/1000x claims are not baselines. Buffered memory enqueue latency is not durable write latency.

### 14.3 Scale Gates

Hosted, shared, multi-host or non-loopback operation is outside the product target. Any future proposal must first replace the local trust boundary with an approved authenticated architecture, then validate PostgreSQL, transactional job claims/fencing, scheduler leadership, shared rate limits, and connection-scoped identity/cache/data isolation. Do not simply add replicas. No initial Kubernetes/microservice dependency.

## 15. Reliability and Local Operations

- Local-profile health separates process alive, local storage ready, Azure ready and optional GitHub/channel degraded. Cache readiness briefly; bind only to loopback and do not expose a public health endpoint.
- Structured logs include request/run/action/occurrence IDs, action kind, latency, provider request ID and sanitized outcome. Metrics track unknown writes, blocked policies, audit commit failures, queue age, rate limits, completeness failures and reconciliation age.
- Surface a persistent local warning on audit durability failure or unknown write; pause relevant automation. Alert on repeated provider-token failures, schema drift, missed occurrence, backup overdue and unhealthy readiness. Dashboard links to the affected run, not only raw logs.
- Graceful shutdown: reject new writes -> persist pause/drain state -> stop new schedule dispatch -> finish/mark in-flight actions -> commit audit/outbox -> close SSE/timers/storage. SIGKILL and power-loss tests prove restart reconciliation, not merely `close()` behavior.
- Release artifacts include built assets, exact SHA, schema version, dependency lock/SBOM, migration command and rollback instructions. Never bundle `workops.db`, its WAL/SHM sidecars, backups, token exports, live journals, or `.env`.
- Before local backup/restore, stop the application and scheduler; use SQLite's online backup API rather than copying only the main file while WAL is active. Store user-created backups under the same OS-user-only permissions; no automatic off-host upload is in v1. Target local committed-run RPO is 0 for process crash; human-managed backup cadence and restore time are documented as Local Operator responsibilities, not availability guarantees.
- Restore the operational database into a new local path, validate checksums/schema/event counts/file permissions, validate each opaque credential reference against the separately restored OS vault, leave automation paused, and reconcile unfinished/post-backup remote outcomes before atomic promotion or resumption. Database restore never restores token values or erases Azure changes, and it never proves duplicate absence.
- Rollback code only when schema compatible; otherwise restore to new state directory and reconcile all writes since backup before resuming. No destructive directory deletion or git checkout rollback recipe as the operational standard.
- Configuration migrations are explicit, versioned and reversible through preserved export; policy rollback creates a new revision and fresh preview, not historical time travel.

## 16. Edge-Case and Failure Matrix

| ID | Scenario | Required behavior and test |
|---|---|---|
| E01 | Empty/unknown/disabled member scope | No scope expansion; block write, explicit empty read state |
| E02 | Same display name/different UPN, substring overlap, inactive identity | No mutation; exact verified identity regression cases across create/activate/close/repair |
| E03 | Yearless December/January title, leap day, conflicting recorded date | Needs review with evidence; no guessed creation/transition |
| E04 | DST gap/fold, UTC midnight, timezone config change | One documented local date/occurrence; invalidate old plan |
| E05 | Weekend/holiday/leave, overlapping/partial leave, existing task on leave | Consistent exclusion/capacity, no auto-delete or fabricated missing task |
| E06 | No source, wrong owner/project/type, source changed/deleted | Block affected actions; never substitute another member's task |
| E07 | Zero/one/many duplicates, removed item, repeated title in another series | Canonical scoped key; flag duplicates, don't create additional task |
| E08 | WIQL bound, missing batch item, malformed upstream JSON, page cap | Incomplete state, no false empty/coverage and no dependent write |
| E09 | Double click, two tabs, CLI vs scheduler race | Same idempotency key gives same run; local ownership/unique key prevents concurrent dispatch |
| E10 | Plan expired, config/calendar/policy/revision changed, workday rolled | 409 with repreview; no silent new patch/scope |
| E11 | Create/PATCH committed but response lost | Uncertain; fresh reconcile, never blind retry or fallback |
| E12 | Relation batch timeout or partial verification | No individual replay until proven safe new repair plan; no new work item |
| E13 | Disk full/permission failure before intent | No remote dispatch; health fails and automation pauses |
| E14 | Disk/audit failure after Azure accepted | Preserve remote outcome, accepted-unverified/audit warning, emergency reconciliation; no retry-as-create |
| E15 | Timer flush failure, corrupt file/archive, shutdown mid-write | No silent dropped acknowledged entries; preserve evidence and surface failure |
| E16 | Azure requires missing actual dates/hours/description | Block for approved evidence; no synthetic tenant-rule recovery |
| E17 | GitHub not configured, guessed username, 403/429/search truncation | Separate unavailable/unverified/partial state; no fabricated empty work evidence |
| E18 | External edit during transition or repair | Revision test fails safely; new preview, preserve operator-authored fields |
| E19 | Browser reload/network disconnect/local app or database unavailable during run | Reopen run by ID after restart; remote state not inferred from browser/network connectivity |
| E20 | Scheduler restart, missed window, failed checkpoint, empty run | No surprise catch-up or repeated attempt; one durable occurrence |
| E21 | Non-loopback/foreign-origin request or spoofed host/forwarded header calls a local mutation | Reject before route dispatch; do not trust proxy headers; no user role/auth check exists |
| E22 | DNS rebinding, CSRF, SSRF endpoint, XSS in task title | Reject unsafe Host/Origin/Fetch Metadata, require CSRF token, encode/sanitize; outbound endpoints allowlisted |
| E23 | Formula CSV cell, export too large, unauthorized export | Neutralize spreadsheet controls, bounded export, deny before reading sensitive scope |
| E24 | Multiple pods/roles, rule conflict, missing reference, disabled policy | Deny wins; missing references block enable; simulator and execution agree |
| E25 | Restore old state after remote writes, migrated missing opt-ins | Paused and reconcile; never replay historical jobs or enable missing flags |
| E26 | Late UI fetch from old member/theme/navigation, stale cache | Latest request wins; no cross-screen plan overwrite; error freshness remains visible |
| E27 | No eligible days or missing metric denominator | Display not applicable, not 100% success or 0 hours |
| E28 | Notification timeout/duplicate delivery/channel revoked | Outbox retry independent of task action; delivery ID dedupe where supported; disclose at-least-once delivery |
| E29 | Duplicate import rows, partial validation, unknown columns | Entire config import staged; no partial apply without explicit reviewed accepted subset |
| E30 | Legal hold/retention purge/concurrent export | Hold wins; audited authorized purge and stable export snapshot |

## 17. Testing and Verification Strategy

### 17.1 Layers

1. Pure domain tests: identity/date/calendar/capacity/rule precedence, deterministic plans, field/link allowlists, transition invariants and reason codes. Property-based tests cover date ranges/unique keys and no out-of-scope actions.
2. Adapter contracts: response schema, exact batch/pagination coverage, cancellation/timeouts, retry classification, cache bypass, error mapping, schema capabilities and prepared storage operations.
3. Use-case integration: fresh plan/confirm/run, stale revisions, duplicate submission, journal failure before/after remote acceptance, crash boundary injection, policy enforcement from every entry point.
4. Composition tests: instantiate real application wiring with injected fake providers/temp state; assert activation and policy APIs are reachable and guarded by local operation/policy checks. No dependency placeholder allowed to masquerade as enabled feature.
5. HTTP safety: enforce the selected deployment trust model; for local-only, loopback bind, Host/Origin/Fetch Metadata/CSRF and rejection of foreign origins/non-loopback hosts. All profiles require body/schema bounds, operation-class rate limits, unknown-route JSON, safe errors/exports and SSE cleanup. Role/session tests follow the approved model.
6. Browser: all screens/states, navigation/back/deep links, stale-response races, scope selection/confirmation, partial/uncertain results, dirty-state conflicts, local database/token settings, mobile/keyboard/dialog focus and accessible charts. No login/session-expiry flow exists.
7. Process tests: child-process crash at each durable boundary, concurrent CLI/server, stale lock, scheduler DST/restart/missed window, database rollback and restore. Use isolated temp directories and injected clocks.
8. Performance/soak: reference dataset, provider delays/throttles, bounded memory/caches, event-loop lag, pagination and frontend layout. Retain raw measurements with environment/SHA.
9. Authorized staging: read-only schema/identity/date comparison first; then separately approved one-member/one-date create/transition/repair, independent read-back and retry/reconciliation checks. No CI production secrets.

### 17.2 CI Gate

```bash
cd new-app
npm run typecheck
npm run typecheck:tests
npm run lint -- --max-warnings=0
npm test
npm run test:coverage
npm run test:schema
npm run test:identities
npm run test:workitems
npm run build
node --check src/presentation/web/public/app.js
```

Run the browser suite only after isolating its server config/state and guaranteeing automation off; its current harness inherits environment and does not by itself prove startup cannot activate persisted jobs. Pin browser tooling in dev dependencies, add repeatable browser/a11y scripts, and run Chromium/Firefox/WebKit where supported. Current browser file is a starting point, not comprehensive visual certification.

Target changed safety modules >=90% branch coverage and all P0 invariants explicitly covered; overall >=85% statements and >=80% branches after realistic exclusions are reviewed. Composition/startup must not disappear from coverage without integration substitutes. Coverage never substitutes for failure tests. Tests must not contact external APIs by default; deny external network in CI except controlled dependency/audit installation steps.

### 17.3 Definition of Done

Every work package requires linked requirement/edge IDs, implementation and migration, positive/negative/error tests, accessible UI states if applicable, updated documentation, passing exact-SHA gates, and no accidental secrets/state changes. Release additionally requires environment evidence and operator approval. Do not close tickets on source presence alone.

Before W02, create a machine-readable acceptance register with fields `requirementId`, `workPackage`, `testFile`, `testName`, `artifact`, `sha`, `status`, and `owner`; CI rejects missing P0 mappings. Put lifecycle truth tests in dedicated create/activate/close domain and integration suites, asserting exact outbound patch fields as well as preserved original values. Register test results and changed-module branch coverage against each E-ID; names alone are not proof.

W03 crash protocol: run the real temporary-file adapter in a child process; instrument commit boundaries; acknowledge to the parent only after write, file fsync, atomic rename, and supported directory durability steps complete. Parent sends SIGKILL after acknowledgment, restarts an independent reader, and asserts the exact entry count/content. Inject write/fsync/rename failures before acknowledgment and verify caller rejection, retained recoverable batch, no remote dispatch and no unhandled timer rejection. Repeat at least 100 seeded boundary schedules on Linux/macOS, with equivalent supported termination and filesystem tests on Windows. Document platform guarantees and distinguish process-crash proof from a real power-loss/storage durability claim. The 500ms submission budget is a target, never a durability timeout that permits premature acknowledgment.

## 18. Delivery Roadmap and Work Packages

Priorities: P0 prevents unsafe changes/data loss or unreliable release; P1 completes core usable product; P2 adds operational leverage; P3 is gated scale. Effort estimates are engineering days, not promises, exclude external approvals, and require recalibration after phase 0. Suggested ownership is responsibility, not invented staffing.

This roadmap is partially activated: DEC-002/003/007/011/014 are accepted by dated ADRs. Runtime package work remains gated on the implementation-start SHA, exact package allowlist, named failing tests, validators, and relevant security/operations/QA approval. Changing the accepted envelope/stack requires superseding the applicable ADR and revising dependent packages before activation.

### Phase 0: Establish Trustworthy Baseline

| WP | Owner / effort | Ordered implementation and dependency | Acceptance |
|---|---|---|---|
| W00 / P0 | Tech lead + QA / 2-3d | Adopt plan, record source SHA and baseline; inventory reachable routes/CLI; fix baseline test types/lint; create acceptance register; isolate browser server in temp config/state with sanitized environment and automation disabled | Source/test typechecks and zero-warning lint pass; all original failures accounted for without suppressions; harness cannot load real config/secrets or dispatch provider writes; no live data changes |
| W01 / P0 | Backend + security / 3-5d | Add global write pause and explicit boot-mode contract; inventory the already-mounted lifecycle/auto-closure routes and restrict or adapt each legacy entry point to the common policy boundary; review defaults without editing private state | Serve/read-only tests cannot start mutations; absent create/activate/close consent denies dispatch; mounted legacy routes cannot bypass the policy boundary; J01/E20/E25 covered |
| W02 / P0 | Backend + QA / 4-6d | Define tenant-mapped lifecycle transitions and actual-evidence requirements; preserve existing descriptions/completed work/actual dates; separate activation consent from closure consent; remove inferred planning estimates where source values are absent; depends W01 | E02/E03/E16/E18 fail safely across HTTP/CLI/scheduler; no fabricated actual values; `RemainingWork=0` is applied only under the approved tenant policy; explicit estimates remain distinguishable from defaults |

Exit: a deployable safety patch with automation paused by default and truthful lifecycle behavior. Do not enable a newly wired route merely to satisfy reachability while its safety contract is incomplete.

### Phase 1: Durable and Reviewable Execution

| WP | Owner / effort | Ordered implementation and dependency | Acceptance |
|---|---|---|---|
| W03 / P0 | Backend / 3-5d | Preserve the current awaited, serialized atomic-file baseline; document and prove the supported crash guarantees (including rename/directory durability) and failure retention before migrating audit/run state | Awaited record survives the explicitly tested process-crash boundary; disk errors reject caller; no dropped batch; power-loss claims are not made without filesystem evidence; E13-E15 |
| W04 / P0 | Backend / 3-4d | Verify fresh-read bypass and mutation invalidation across every path; retain bounded cache; test relation failure reconciliation without replay; add connection-scoped cache keys before multi-connection support; depends W02 | E11/E12/E18; verification hits provider; unknown batch results do not trigger fallback writes |
| W05 / P0 | Storage + QA / 5-8d | Under accepted ADR-0002/0003 after W03/W04 and package activation, create/open the selected operational store with versioned schema, safe first-run initialization, forward migrations, and import dry-run/manifests. Add an OS-credential-vault adapter and persist references/status only; migrate approved non-secret config/policy/runs/events atomically; never import provider tokens from env/JSON | On first run, absent store is initialized with safe defaults; existing store is reused; sidecar-only/corruption/future-schema/permission failure stops startup without reset/fallback. The approved OS/keychain platforms and recovery behavior are verified. Token add/replace/delete works without readback; no DB/WAL/SHM/backup or token artifact is tracked by Git; count/hash reconciliation and restore round-trip pass. |
| W06 / P0 | Domain/backend / 6-9d | Merge plan logic; persist version/hash/revisions/expiry; exact action scope; depends W02/W04/W05 | J02-J05; API/CLI/scheduler plans identical given same inputs; E01/E06-E10 |
| W07 / P0 | Backend + QA / 6-9d | Durable run engine, idempotency, fresh read-back, uncertain state, reconciliation/cancel APIs; depends W06 | Crash at every boundary; repeated key same run; no auto replay; J09/E11-E15/E19 |
| W08 / P0 | API/security / 4-6d | Typed DTO/schema errors, strict loopback/origin/CSRF boundary, local-operator audit context, operation-class limits, v2 adapter and composition tests; depends W01/W07 | Non-loopback/foreign-origin calls are rejected; no login/role API; token CRUD never returns token values; E21-E23 |

Exit: safe manual create/ad-hoc/activate/close/repair loop and durable recovery, even before UI polish. A local release candidate remains blocked on local OS/database, tenant, and reviewer acceptance evidence.

### Phase 2: Complete Daily Operations Experience

| WP | Owner / effort | Ordered implementation and dependency | Acceptance |
|---|---|---|---|
| W09 / P1 | Frontend + design / 5-8d | Modular API/store/router/view files, shared state/error/dialog/table/form primitives and tokens; preserve old route redirects | S01-S13 shell, two themes, responsive/focus tests; no stale request overwrites; no framework rewrite |
| W10 / P1 | Frontend/backend / 6-9d | Planner/Lifecycle/ad-hoc exact scope review + durable run-detail/recovery; depends W07/W08/W09 | J03-J05/J09; every terminal outcome visible after reload; confirmation never expands scope |
| W11 / P1 | Domain/backend / 5-7d | Eligibility/calendar/capacity models, effective versions and APIs; depends W05/W06 | E04/E05/E27; same expected cells/hours across Explorer/Planner/Lifecycle |
| W12 / P1 | Frontend + QA / 5-8d | Team/Calendar editors, identity/source validation and import preview; depends W08/W09/W11 | J06/J07; overlaps/disabled identities handled; save conflict and dirty state tested |
| W13 / P1 | Frontend/backend / 5-7d | Explorer/My Work/Overview/Effort & Coverage, metadata and list alternatives; depends W09/W11 | S02-S05, unknown vs missing, correct eligible denominator, no invented burndown |
| W14 / P1 | Frontend/backend / 3-5d | Activity cursor/filter/export, logs/console subscriptions and recovery linkage; depends W07/W09 | S11/S12; bounded memory, accessible stream, filtered export consistency |

Exit: full manual product usable on desktop/mobile and keyboard; documented field/capability/data states; no orphan controls.

### Phase 3: Controlled Automation and Useful Extensions

| WP | Owner / effort | Ordered implementation and dependency | Acceptance |
|---|---|---|---|
| W15 / P1 | Backend/security / 5-8d | Complete A07 by binding the already-mounted auto-closure configuration/API to one enforced policy engine; add rule simulator, independent consents, deterministic occurrences, durable attempt, pause/resume; depends W05 policy schema/import plus W07/W08/W11 | J08/E20/E24/E25; API policy changes affect the real decision path; missing policy denies; legacy routes are adapters to this same engine, never a second authority |
| W16 / P1 | Frontend/QA / 3-5d | Automation screen including next occurrences, max actions and deny reasons; depends W09/W15 | S10; save vs enable separated; run-now goes through reviewed plan |
| W17 / P2 | Integrations / 3-5d | Verified GitHub identity/evidence panel, optional preserved-text publication and scoped outbox Slack/Teams webhooks; depends W07/W08 | J12/E17/E28; no secret/PII leak, no Azure retry on channel failure; recipient test approved |
| W18 / P2 | Backend/frontend / 3-5d | Active sprint mapping and configuration snapshots; depends W06/W11 | Map by workday/project/team dates; zero/multiple matching sprint blocks assignment unless reviewed fallback; config rollback new version |
| W19 / P2 | Backend/frontend / 3-5d | Bounded CSV roster/calendar import, schema/template, preview/diffs/duplicate validation; depends W12 | E29; atomic validated apply, formula-safe export, no spreadsheet upload triggers task writes |
| W26 / P2 optional | AI + security/privacy / estimate after discovery | Read-only explanation and review-order suggestions from an allowlisted evidence slice; depends on W08/W14 and explicit DEC-008 approval; not on the first-release critical path | REQ-16; disabled unless approved, cited evidence IDs, adversarial/prompt-injection tests, no write tools, no secrets, human review and approved retention |

Exit: manual-loop acceptance completed before enabling any unattended policy; calendar and consent enforced identically by scheduled work.

### Phase 4: Release Acceptance for the Approved Profile

| WP | Owner / effort | Ordered implementation and dependency | Acceptance |
|---|---|---|---|
| W20 / P0 release gate | Security/ops/QA / 5-8d + approvals | Threat model for the approved deployment profile; for local profile, loopback-only binding, same-origin/CSRF, DB/WAL/backup permissions, OS credential-vault behavior and Git ignore/index guard, token rotation, backup/restore, observability and dependency review; depends all release-selected packages | Dated evidence in ledger; deployment boundary matches DEC-011; no database/sidecar/token artifact in Git; no unresolved unsafe mutation/audit issue |
| W21 / P0 release gate | QA + accountable operator / 4-7d + tenant access | Cross-platform/browser/a11y/performance/chaos; read-only preflights then separately authorized, bounded staging writes | Exact SHA, all applicable REQ/J/S/E requirements linked to artifacts; no fixture-as-tenant proof |
| W22 / P1 | Product + QA / 2-3d | Package startup/update/rollback/backup/restore guidance for the approved profile. If local-only is approved, include a local installer and single-OS-user pilot without a hosted canary. | Reproducible install on supported OSes; credential, data-protection, database and access-boundary checks pass; emergency pause and recovery are documented. |

### Phase 5: Enterprise/Scale, Separate Approval

W23 / P3: Under accepted local-only DEC-011, future hosted/shared/non-loopback deployment requires a separately approved authentication/authorization and token-at-rest design. W24 / P3: multiple connections/projects with strict scope isolation. W25 / P3: PostgreSQL, job claims/fencing, leader election and shared rate limits before any multi-host rollout. Each requires a separate threat model, migration rehearsal, isolation tests and load acceptance; do not bundle them into the proposed first release.

### 18.1 Dependency and Sequencing Rules

Critical path: W00 -> W01 -> W02 -> W03/W04 -> W05 -> W06 -> W07 -> W08 -> W10 -> W15/W16 -> W20/W21 -> W22. W09 can proceed against typed fixtures after API contracts stabilize; W11 and W12 must complete before enabling calendar-dependent automation. Read-only UI work and design assets can run in parallel with storage work. Never parallelize two independent rewrites of the same lifecycle or plan engine.

A practical first backlog is W00, W01, W02, W03 and W04. Do not start new analytics, integrations or visual overhaul while uncertain-write replay or evidence fabrication remains open. Estimates are planning ranges; no claim that all work fits a one-week sprint or an eleven-minute agent run.

## 19. Migration and Compatibility Plan

1. Tag baseline and export supported configuration with credentials excluded; retain original private files untouched. Audit imports offline, not through runtime startup.
2. Ship safety patch with explicit migration notice: automation paused until policy approval; describe changes to activation/closure behavior and missing-evidence blocks.
3. Fix JSON durability and drain old runs; verify backups before replacing adapter. Inventory active/archived task journal plus standalone auto-closure config/audit files; current backup tool does not establish coverage of future state.
4. Import into versioned SQLite staging database: preserve original entries with source-file hash/ordinal, assign the documented `local_operator` actor when historical actor is unknown, never invent operation kind or verification. Do not migrate provider tokens from environment/config exports; Local Operator re-enters them through Settings. Import existing schedules as disabled draft policies requiring review.
5. Validate counts/checksums and sample remote IDs read-only. Validate duplicates/conflicting policies/ambiguous dates into an exception report; do not silently merge or drop them. Switch one storage adapter atomically during maintenance, no dual write.
6. Roll out v2 queries then safe manual writes; old hash routes redirect and old APIs emit deprecation guidance. Disable alternate legacy write routes when v2 is active. Update scripts and browser tests before removing compatibility adapters.
7. Expand calendar/capacity and target screens, then policy automation. Existing full-day task estimates are not retroactively rewritten when calendars/hours change.
8. Remove reachable dead variants/backups from runtime source only after tests prove parity; archive historical docs as references with clear authority banners. Keep version control history and original audit records.

## 20. Release Acceptance and Traceability

### 20.1 Go/No-Go Checklist

- All P0 work in selected release scope done, source and test types pass, lint has zero warnings, tests/build/coverage/security gates pass on exact release SHA.
- Every migrated legacy write entry point uses new domain/run contract or is disabled; composition tests cover reachable routes, CLI and scheduler.
- No fabricated hours/actual dates, weak mutation identity matching, stale verification, ambiguous write replay or acknowledged-but-undurable audit remains.
- S01-S13 and J01-J14 pass applicable desktop/mobile/keyboard/error-state tests; manual accessibility findings resolved or formally accepted without misclaiming WCAG conformance.
- Rotated least-privilege provider tokens, approved credential custody, data-at-rest/backup protection, and dependency review have dated evidence. For accepted DEC-011, prove strict loopback/Host/Origin/CSRF controls and no non-loopback listener; shared/hosted is outside this release and requires a separate boundary.
- Read-only tenant identity/schema/source/date verification complete; bounded staging create/repair/activate/close explicitly authorized and independently verified, with no production writes implied.
- Crash/restart/scheduler missed-window/restore drills pass; recovery owner and emergency pause documented; rollback reconciles post-backup writes.
- Performance budgets measured, optional GitHub/notification degradation honest, metrics and alerts operational; no unsupported 10x claims.
- Release deployment and operator model follow accepted ADR-0001. Any shared, hosted or non-loopback deployment remains a no-go until a separately approved authentication, authorization, token-protection and deployment design is implemented.
- Record accountable operator/reviewer signoff for the selected deployment profile, SHA, build/artifact hashes, database schema/version, origin, test/CI links, restore report and exceptions in the release ledger. Any unresolved safety/data-loss blocker means no-go.

### 20.2 Requirement-to-Evidence Register

Each implementation ticket and release ledger row uses `requirement ID -> work package -> automated test -> environment evidence -> status/owner`. Minimum mappings:

| Requirement group | IDs | Work packages | Required proof |
|---|---|---|---|
| Scope/identity/date truth | A02-A05, E01-E10, J02-J05 | W02/W06/W11 | Domain + use-case + staging identity/date checks |
| Durable outcomes and recovery | A08-A11, E11-E15/E19/E25 | W03-W07/W14 | Crash injection + restart + restore + bounded remote read-back |
| Access boundary and reachable features | A06/A07/A13/A14, E21-E24 | W01/W08/W15/W20 | Composition + approved-profile authentication/authorization or loopback/Host/Origin/CSRF/rate-limit tests + storage evidence |
| Screen/interaction/accessibility | S01-S13, J01-J14, E26/E27 | W09-W16/W21 | Browser state matrix + keyboard/screen-reader + viewport artifacts |
| Calendar/capacity | E04/E05/E27, J06/J07 | W11-W13 | Shared eligibility tests + impact preview + user acceptance |
| Automation and optional features | E17/E20/E24/E28/E29, J08/J12 | W15-W19 | Clock/policy/outbox/import tests + approved channel/tenant checks |
| Release profile | REQ-01/11/13/15, J14, E13-E15/E21-E25/E30 | W20-W22 | Exact-SHA gates + approved access/credential/data-protection checks + restore + accountable operator signoff |

For every S-screen, test initial/loading/ready/empty/partial/error/stale plus the loopback/local-operator safety boundary. For every mutation, test before-dispatch block, accepted verified, accepted-unverified, uncertain, cancellation and reload. A state may be inapplicable only with a documented reason, not because it was omitted from implementation.

## 21. Decisions, Risks and Change Control

The following decisions are open unless an approval record is added with approver, date, scope, rationale, and affected requirements. Proposed defaults are planning inputs only and do not authorize implementation.

| ID | Decision / required input | Recommended interim treatment and blocking gate |
|---|---|---|
| DEC-001 | Tenant work-item fields, states, transitions, required closure evidence, and work-hour semantics | Block incompatible writes; never invent values. Azure product owner/domain administrator approval required. |
| DEC-002 | Provider credential custody and supported OS credential-vault behavior | **Accepted 2026-11-30 for the design:** OS-native vault with opaque DB references only; no plaintext fallback. Supported OS adapter, lock/unlock, rotation, deletion, backup/restore and failure-mode evidence remain required. See [ADR-0002](./adr/0002-os-native-credential-vault.md). |
| DEC-003 | Operational database, driver, supported OS/runtime matrix, migration and restore compatibility | **Accepted 2026-11-30 for the local direction:** one installation-anchored SQLite WAL operational store using `better-sqlite3` on the Node 22 baseline. No migration or dual writer until the W05 compatibility/restore gates pass. See [ADR-0003](./adr/0003-single-sqlite-operational-store.md). |
| DEC-004 | Regional holiday, leave, and availability ownership/source of truth | Use explicit local records; unresolved calendars block unattended work. Product/Operations/HR approval required. |
| DEC-005 | Retention period, legal hold, export, deletion, and employee-data handling | No automatic or manual destructive purge until Privacy/Legal/Product approval. Do not imply at-rest encryption. |
| DEC-006 | Notification recipients, event types, and minimum payload | Disabled; synthetic tests only until channel owner approval and privacy review. |
| DEC-007 | Connection/project count and real workload envelope | **Accepted 2026-11-30 for the first release:** one configured Azure DevOps connection/project per installation with bounded roster/date/action scope. Real workload/truncation and tenant evidence remain required. See [ADR-0004](./adr/0004-single-connection-project-envelope.md). |
| DEC-008 | AI provider, hosting, data processing, retention, and enablement | AI remains disabled. Security/Privacy/Product approval and adversarial evidence required before optional W26. |
| DEC-009 | Backup cadence, recovery time/objectives, and local support expectations | No hosted SLA/on-call claim. Local Operations/Product must approve recovery objectives and restore evidence. |
| DEC-010 | Supported browser, OS, accessibility, and assistive-technology matrix | No compatibility or WCAG conformance claim until Product/Accessibility QA approve and execute the matrix. |
| DEC-011 | Product audience, deployment topology, and operator/accountability model (local single-user vs shared/hosted) | **Accepted 2026-11-30 for the first release:** local single-operator, `127.0.0.1`-only profile with constant `local_operator` actor. Current login/roles are removed only in the coordinated W08 cutover after boundary tests. Shared/hosted remains a separate program. See [ADR-0001](./adr/0001-local-single-operator-profile.md). |
| DEC-012 | Operational-data and backup/export encryption, key ownership, and recovery | Recommend OS full-disk encryption plus owner-only access and encrypted backups/exports. Security/Privacy/Operations approval and tested recovery/key-loss behavior required. Permissions alone are not encryption. |
| DEC-013 | Product name and brand | 3in1 Task Studio is an internal working name; Product approval is required before external launch. |
| DEC-014 | Runtime/framework and architecture direction | **Accepted 2026-11-30 for implementation:** Node 22, TypeScript, Express 5, React 19, Vite, and the modular-monolith/ports-adapters architecture. Exact versions, native dependencies, security, maintainability, and compatibility remain evidence gates. See [ADR-0005](./adr/0005-current-modular-monolith-runtime.md). |

All material changes update plan version/date, decision reason, affected REQ/J/S/E/W IDs, migration and acceptance consequences. The accepted DEC-002/003/007/011/014 direction is recorded in [`docs/adr/`](./adr/README.md); package activation and implementation/release evidence are still mandatory. Supporting architecture/design/workflow documents are projections of this contract, not independent competing roadmaps. Deferred scope requires explicit promotion and sequencing before development. A completed ticket updates release evidence, never rewrites an unverified target as historical fact.

## 22. Detailed Journey Execution Specifications

These proposed journeys assume the Local Operator profile, pending DEC-011. Every handoff carries connection, explicit member keys, work dates, series, snapshot time and return location. A handoff is not an executable plan. The receiving page validates it before displaying actions. Browser URLs must not contain credentials, private evidence text or patch bodies.

| Journey | Entry, steps and decisions | Completion, interruption and Local Operator behavior |
|---|---|---|
| J01 Setup | First open initializes or opens the local database and runs mandatory read gates. The Local Operator enters connection/project/timezone, configures an Azure token, checks Azure metadata, resolves roster identities and sources, then opens coverage. Optional GitHub token/evidence is configured later. | Show each check separately as Not checked, Checking, Passed or Blocked with timestamp. Missing/corrupt database or missing token has a local recovery/configuration state. Save draft without enabling jobs. Resume at the earliest failed mandatory step. |
| J02 Inspect coverage | Overview exception opens Explorer with exact scope. Apply member/date/series filters, inspect a cell or list row, distinguish missing/duplicate/unknown/excluded, select confirmed gaps, choose Review selected gaps. | Planner receives only selected cells, never a rolling replacement scope. Empty selection stays empty. Partial provider results cannot prove absence. Back returns to the same filters and scroll location. |
| J03 Planned creation | Planner starts with explicit selection and date window. Preview evaluates identity/source/calendar/duplicates. Review ready and blocked rows, open before/after fields and links, then confirm selected ready actions. | Run detail is durable and reloadable. Expired or changed plan returns to review with reasons. The single Local Operator can confirm; domain/policy gates cannot be bypassed by that access. Partial outcomes preserve verified rows and offer Check remote status rather than generic Retry. |
| J04 One-off creation | Open from one missing cell or Create one task. Member/date are visible and fixed when inherited; select verified source, enter optional title/estimate/description, preview one action, inspect diff, confirm. | Duplicate bypass is unavailable. Invalid input keeps all edits. Source ownership conflict blocks submission. Completion links to the new item and returns to the original cell; no other date is created. |
| J05 Activate/close | Lifecycle mode and exact tasks are chosen, current local workday displayed, read-only preview fetches fresh revisions, required evidence is entered explicitly and a new preview is generated. Confirm shows exact transition and changed fields. | Already-state rows are skipped. Missing actual evidence blocks, never fills defaults. Optional GitHub failure is separate. Manual consent does not enable scheduled consent. The Local Operator can inspect and confirm for any selected member if all domain/policy gates pass. |
| J06 Team | Search roster, add/edit member, resolve canonical identity, validate source/series, choose calendar and hours, independently choose future automation eligibility, preview configuration impact and save. | Stable keys cannot be silently changed. Disable replaces destructive removal when history exists. Version conflict opens current-vs-draft comparison. Save cannot start a job or create a task. |
| J07 Calendar | Select project/member and month/list, add holiday/leave/availability with inclusive work dates, preview affected expected tasks and capacity, save version. | Existing tasks become review exceptions, not deletions. Overlapping full leave coalesces for eligibility. Invalid partial capacity blocks save. Go to affected coverage with the same scope. |
| J08 Automation | Choose job type, exact members, schedule/timezone/window, action cap and allow/deny rules. Simulate next seven occurrences, resolve blockers, save disabled draft, explicitly enable approved version. | Restart honors durable occurrence, not wall-clock guess. Missed windows are visible and skipped. Pause prevents new dispatch; in-flight work remains visible. Run now opens a manual review, never bypasses it. |
| J09 Recovery | Activity attention filter opens run and separates remote, verification and audit outcomes. Check remote status performs reads. Confirm exact match or leave uncertain. A proven incomplete relation set opens a new repair plan. | Never recreate accepted work to repair audit/links. No result from reconciliation does not prove a timed-out create cannot arrive later. Escalate unresolved ambiguity with correlation IDs. |
| J10 Reporting | Choose run/event filters, inspect details, review export format and exact filtered scope, download bounded local export or observe export job. | Cursor navigation keeps snapshot/filter context. No-data export requires explicit empty result, not a corrupt-file fallback. Formula controls escaped, credentials excluded. Every local operator has the same export controls. |
| J11 Settings | Local Operator opens a settings section, edits a versioned draft or adds/replaces/deletes an integration token, validates syntax and read-only provider access, previews scope effects, and saves. Revalidate affected sources and explicitly resume paused policies. | Unsaved changes offer Keep editing or Discard changes. Token is write-only after save and read status reveals only configured/validation state. Provider validation failure does not overwrite the last working config automatically. |
| J12 Notifications | Local Operator selects an approved destination reference and minimal event types, previews synthetic test payload, sends explicit test, saves channel disabled, then enables consented scope. | Delivery is an outbox event with its own status. Retry delivery does not repeat the Azure action. Never claim exactly-once webhook delivery when the provider lacks idempotency. |
| J13 CLI | Strict parser resolves explicit scope and read-only plan, prints text/JSON plus plan hash/expiry; separate execute confirms ID/hash; status/reconcile work after interruption. | Same domain and actor policy as HTTP. No module import or preview starts scheduler. Exit distinguishes blocked, partial/uncertain and unavailable. Never print secrets or full sensitive config. |
| J14 Maintenance | Local Operator pauses new dispatch, drains or records in-flight uncertainty, backs up the protected local DB and manifest, restores to an isolated local target, validates counts/schema and reconciles remote outcomes, explicitly resumes. | Restore never rolls back Azure. Tokens remain local and are not exported with non-secret config. Unfinished actions remain paused. Failed manifest or uncertain post-backup changes block resume. |

## 23. Page Content, Layout and Backend Contracts

### 23.1 Shared Layout and Navigation

3in1 Task Studio is the internal working title pending DEC-013. A compact left navigation rail contains Observe (Overview, My work, Task explorer, Effort & coverage), Change (Plan & create, Lifecycle), Automate (Automation), Manage (Team, Calendar, Settings), and Investigate (Activity, Logs). Existing hashes redirect without losing context. Until a new backend is implemented, do not add a visible destination that is only a placeholder.

The header contains breadcrumb, one 24px h1, project/connection, timezone, last successful refresh and contextual refresh. If organizational role metadata is shown, label it as work-item/team data and never as an app permission. Primary commands belong inside their page workflow rather than a crowded global toolbar. Console is secondary. No editorial slogans, orbital artwork, tutorial bands, numbered decorative eyebrows, fake KPI cards or blanket explanatory subtitles.

Desktop: 216px navigation, 24px content gutters, full available width for tables, reading/forms max 72ch. Tablet: collapsible navigation and stacked toolbars. Mobile: navigation drawer, 16px gutters, field labels above controls, list alternatives for matrices, dialog sheets with visible titles/close controls and in-flow action bars. Tables scroll only within named regions. Never hide required data solely to make a layout fit.

### 23.2 S01 Setup and Connection Health

- H1: Connect workspace. Content order: Connection, Tenant compatibility, Team identities, Sources, Ready for inspection. Each step has its own check timestamp and concrete blocker.
- Fields: Organization, Project, Work item type, Work timezone, Azure credential input, optional GitHub credential input; tenant date/state/field mappings as a validated advanced section. Secret values are write-only in the UI and stored through the OS-vault adapter, not in the local database.
- Primary: Check connection; then Continue to team; final Open task explorer. Secondary: Save draft and Configure GitHub later. Token actions are Add, Replace, and Delete. Retry repeats only failed/invalidated checks.
- Backend: local database bootstrap/open first, then read-only connection check, schema/identity/source checks with request IDs. Connection valid does not imply provider write permission or successful workflow transition.
- Empty/error: Database missing/creating/corrupt; Connection not configured; Azure token invalid; Work item type incompatible; Identity unresolved. State lists exact failing fields and a safe Local Operator action, never displays stored provider tokens.
- Acceptance: setup can be completed without GitHub, without any Azure mutation and without activating persisted scheduler settings. Returning users see current readiness, not a reset wizard.

### 23.3 S02 Overview

- H1: Overview. Top: compact connection/roster/timezone strip. Main column: Needs attention, Current-week coverage. Secondary column: Recent activity. Bottom: recorded effort/status charts and optional PR activity, loaded independently.
- Attention rows: severity, member/date, reason, checked time, Inspect link. Order unknown writes/audit failures, identity/schema blocks, duplicates, confirmed missing. Counts link to exact Explorer/Activity scope.
- Coverage shows covered/missing/duplicate member-days and completeness; zero eligible denominator is Not applicable. Primary Review task plan navigates to Planner; Inspect coverage opens Explorer. No automatic all-member plan generation on page load.
- Backend: local workspace/database/config summary, bounded journal, one weekly Explorer read reused for attention/counts/charts. GitHub never blocks Azure content. No hidden per-member fan-out solely for a summary.
- Loading: each section reserves its own dimensions. Failed coverage remains Coverage unavailable, not no tasks; stale values retain timestamp and error. No generic Smart insights text unless backed by deterministic reasoned rules.
- Acceptance: reading the overview causes zero mutation/plan requests; charts missing recorded values stay null; clicking a count preserves exact source scope.

### 23.4 S03 My Work

- H1: My work. Layout: compact member/date scope row followed by task list, selected task detail and optional GitHub evidence. A selected roster member is a data filter, not an authenticated app user.
- Fields: Team member, Date range, State; Search titles or IDs. Primary Refresh; row actions Open in Azure, Inspect date, Review activation/closure when policy and domain checks pass.
- Columns: Work date, Task, State, Recorded remaining, Recorded completed, Evidence quality. Missing numeric values are Not recorded. Detail includes source/series/date provenance and last checked time.
- Backend: reuse compatible coverage observation for member/date; fetch detail only on selection; fetch evidence only when visible or requested. Abort obsolete member selection and reject late results.
- Empty: Choose a team member; No tasks found for this scope. Error: Tasks unavailable with last successful snapshot. Disabled member stays inspectable for history but not eligible for new actions.
- Acceptance: switching members cannot mix rows, totals or actions; selected member scope does not alter application access; route back restores selection.

### 23.5 S04 Task Explorer

- H1: Task explorer. Full-width data workspace: filter toolbar -> result summary -> matrix/list selector -> data -> selection action bar. Avoid a tall left form consuming table width at desktop sizes.
- Filters: Date preset, Start date, End date, Members, Series, Coverage status, State. Apply and Reset; local search debounced. Members are searchable checkboxes with selected count and explicit Select all/Clear.
- Matrix columns are workdates, rows members; cell status text is Covered, Missing, Duplicate, Excluded or Unknown. Row/date details are semantic buttons, never mouse-only table cells. List has stable sortable Work date, Member, Task ID/title, State, Coverage and recorded-hour columns.
- Primary Review selected gaps includes exact selected ready cells and count. Single empty cell opens one-off editor with fixed member/date. Duplicates open comparison, never a deletion command.
- Backend: validated bounded coverage query with completeness metadata, snapshot ID and cursor. Same eligibility service as Planner/Calendar. Query failure cannot be translated to missing cells.
- Error: Results incomplete for N members/dates with blocked dependent writes; historical inspection read-only; provider bounds offer narrower filters, not silently truncated success.
- Acceptance: empty selection sends no unfiltered query; sorting/paging cannot change selected action scope; mobile list exposes all essential values; no rolling-window creation from a single cell.

### 23.6 S05 Effort & Coverage

- H1: Effort & coverage. Scope: Month, Members, Series; primary Load month. Layout: recorded-data completeness strip, daily table, optional chart above or beside table on wide screens.
- Values: expected eligible member-days, covered days, recorded estimate/remaining/completed, unknown records. Label totals as recorded totals with known/unknown count. Do not call present-state aggregates a historical burndown.
- Date/member drill-down returns to Explorer with identical scope. Chart has data-table alternative; blank is not zero; no productivity ranking.
- Backend: aggregate compatible observations with provenance; no separate identical query for chart and table. Paginate detail, bound aggregation and report partial provider coverage.
- Empty: No eligible workdays or No recorded effort; error: Monthly records unavailable. Loading one month cannot overwrite a later-selected month.
- Acceptance: all aggregate values reconcile with displayed rows; charts and tables use the same snapshot/version, unit and timezone.

### 23.7 S06 Plan & Create

- H1: Plan & create. A true four-stage sequence: Scope, Preview, Review, Result. Desktop uses compact scope toolbar and expansive result workspace; mobile stacks without losing selected rows.
- Scope fields: Members, Planning start, Planning window end/policy, Series. Create one task is a secondary entry. Dates are explicit; defaults visible, not hidden Thursday assumptions.
- Preview rows: Member, Work date, Source ID/revision, Proposed title, Eligibility, Existing item, Planned fields, Links, Status/reason. Tabs Ready, Blocked and Skipped show counts. Changes to scope invalidate review.
- Primary Preview tasks -> Review N changes -> Confirm creation. Confirmation lists connection, exact members/dates, changed fields/links, blocked/skipped exclusions and expiry. A required confirmation is distinct from merely opening the page.
- Backend: one deterministic plan builder, stored ID/hash/revision/completeness and five-minute expiry; execute accepts exact ready action IDs and idempotency key, not arbitrary client patch data.
- Result shows run ID and per-action remote outcome, verification and audit separately. View activity and Check remote status are available; generic Retry creation is not offered for uncertain writes.
- Acceptance: reload run resumes observation; expired plan requires repreview; selected subset of ready actions is explicit and server-validated; no unreviewed planning side effects.

### 23.8 S07 Lifecycle

- H1: Task lifecycle. Mode: Activate or Close. Header shows current configured workdate; historical dates are Preview only. Scope selects members/tasks, never all implicitly.
- Preview table: selection, Member, ID/title, Workdate, Current state, Proposed state, Changed fields, Required evidence, Result. Detail shows before/after values and tenant requirement reasons.
- Primary Preview transition -> Review N transitions -> Confirm activation/closure. Secondary Cancel review and Open in Azure. Missing evidence form uses exact tenant fields with provenance; no prefilled fabricated actual hours/dates.
- Backend: tenant state/field map, canonical identity/date matcher, revision preconditions, loopback/local-operator context or enabled scheduler policy. GitHub evidence is optional and descriptions preserved unless separate reviewed publication.
- Failure: Already active/closed skipped; Unsupported transition blocked; Missing required evidence blocked; Changed in Azure requires new preview. Never automatic patch-casing guess-and-retry after uncertain response.
- Acceptance: the Local Operator can confirm only actions that pass the same server-side plan, revision, consent and policy checks; activation and closure eligibility/consent are independent; results persist like creation runs.

### 23.9 S08 Team

- H1: Team. Searchable roster table with add/edit sheet; not a wall of simultaneously editable unlabeled fields. Columns Member, Identity status, Series/source, Calendar, Enabled, Automation eligibility, More.
- Editor groups Identity (stable key, name, exact account), Task source (series/prefix/source ID), Availability (effective dates/calendar/weekly planned hours), Evidence (verified GitHub user/repositories/branches), Automation (separate create/activate/close opt-ins).
- Primary Add member or Save changes; secondary Validate identity, Check source, Disable member, Discard draft. Never hard-delete a referenced historical member.
- Backend: runtime schema, unique stable key/account/descriptor, read-only identity/source verification, versioned If-Match save, atomic config write and dependent-plan invalidation/policy pause.
- States: No members -> Add member for Local Operator; duplicate/unresolved identity inline; save conflict compares original/current/draft; failure retains input and dirty state.
- Acceptance: saving roster does not create tasks or enable policies; private data is not printed in test artifacts; disabling updates future eligibility without rewriting history.

### 23.10 S09 Calendar

- H1: Calendar. Month/List segmented mode; project/region/member scope; visible timezone. Month presents eligibility/capacity, list provides accessible equivalent.
- Primary Add exception; editor Type (Holiday, Leave, Working-day override), Members/calendar, Start, End, Full/partial day, Planned available hours, Effective version. Do not collect leave diagnosis or private reason narrative.
- Before Save exception show affected expected tasks, existing tasks needing review, invalidated plans and paused policies. Remove exception creates audited new version, not erasure of history.
- Backend: shared pure eligibility/capacity service, overlap normalization, date validation, effective versioning, impacted-plan lookup. Full leave always yields zero expected tasks; partial hours <= scheduled capacity.
- Error: End date precedes start; Partial leave exceeds scheduled hours; Calendar unresolved. Unknown calendar blocks unattended tasks rather than defaulting to working.
- Acceptance: same dates/hours/reasons in Explorer, Planner, Lifecycle and automation. Existing Azure tasks never automatically deleted or transitioned when leave is entered.

### 23.11 S10 Automation

- H1: Automation. Global pause strip, then distinct create/activate/close policy rows or framed editors, next seven occurrences, recent attempts. Show persisted enabled status separately from timer running status.
- Policy fields: Name, Job, Members, Schedule/timezone/window, Effective dates, Maximum actions, Allow/deny references, Calendar, Consent requirements. Checkboxes/toggles are binary, time inputs numeric; Save draft never enables.
- Commands: Simulate, Save draft, Enable policy, Pause policy, Review run now. Enable confirmation shows approved version/scope and next time. Run now goes through manual plan review.
- Backend: versioned policy engine shared by simulator and dispatcher, durable unique occurrences, pre-dispatch checkpoint, job-specific actor, no missing-policy allow, no missed-window catch-up, deterministic DST rule.
- States: Disabled, Draft invalid, Enabled, Paused, Running, Missed, Empty, Failed, Uncertain. Unknown writes pause new related dispatch. Failed pause persistence does not falsely report durable disabled status.
- Acceptance: restart never duplicates occurrence; changing schedule/roster/calendar requires reapproval; no implied activation because closure is enabled or a flag is absent.

### 23.12 S11 Activity and Run Detail

- H1: Activity. Runs/Events tabs; filters Date range, Action, Actor, Trigger, Member, Outcome; searchable run/item ID. Cursor pages show page size and snapshot, not invented total count.
- Run columns: Started, Action, Scope, Trigger/actor, Verified, Unverified, Unknown, Audit status. Run detail: summary, exact authorized scope, original plan, per-action outcomes, timeline, linked repairs and delivery status.
- Commands: Inspect run, Check remote status (read-only), Review missing-link repair, Export filtered results, Cancel not-started actions. No generic undo/retry unknown creation.
- Backend: indexed durable run/event queries, permission filtering before export, snapshot cursor, append-only corrections, independent provider reconciliation and link patch plan.
- Empty: No activity matches these filters; storage failure: Activity unavailable, preserve evidence and pause writes. Accepted remote change with local audit failure remains a visible distinct critical status.
- Acceptance: original records remain visible after repair; export equals authorized reviewed filter/snapshot; reload can recover a submitted run without relying on console logs.

### 23.13 S12 Logs and Console

- H1: Logs. Filter row Level, Search messages, Run ID; connection status; Follow new events toggle, Pause display, Clear displayed logs, Download filtered logs. Console is the same bounded store in a secondary drawer.
- Rows: UTC/local timestamp toggle, level, correlation/run ID, sanitized message. Monospace is reserved for technical content. No live region announcement for every line.
- Backend: loopback/origin-checked bounded replay and SSE, heartbeat, event IDs, capped subscriptions and backpressure; query filter/limit validation. Reconnect backoff is bounded and local-process-aware.
- Pausing retains scroll and shows N new events. Clear display never deletes audit. Truncated history says Earlier events not loaded; disconnected says Reconnecting with last event time.
- Acceptance: route exit/disconnect releases listeners/timers; hundreds of events do not freeze typing or grow memory without bound; errors never expose tokens or employee evidence accidentally.

### 23.14 S13 Settings

- H1: Settings. Section navigation: Workspace, Task rules, Credentials, GitHub evidence, Notifications, Security, Retention & backup, Appearance. Group fields by responsibility, not one long unrelated form.
- Workspace: org/project/type/timezone; Task rules: series/date/state mappings, planning window, copied-field/link policy; Credentials: OS-vault-backed Azure/GitHub credential configured/status/check time (write-only values); Evidence: optional org/verified identity scope; Notifications: destination reference/event scope; Appearance: system/light/dark and density.
- Primary Save changes per section; secondary Check connection, Validate mappings, Test notification with synthetic content, Export sanitized configuration. Dangerous retention operations require independent impact preview and permission.
- Backend: section schemas, versioned save, validation, config snapshots and impact diff. Connection/identity changes invalidate plans, cache namespace and policy approvals. Sensitive values never returned or stored in browser preferences.
- Empty optional GitHub: Not configured, no forced setup. Secret external mode disables plaintext submission and shows status. Save conflict preserves draft. Changing appearance never fetches Azure data.
- Acceptance: every settings command has actual backend effect or is not rendered; restore/backups remain supervised until an implemented operational API exists, not fake successful buttons.

## 24. Shared Content and Interaction Specifications

### 24.1 Vocabulary and Feedback

| Internal state | Visible text | Appropriate action |
|---|---|---|
| Initial | Not checked | Check access / Load results |
| Fetching | Loading results | Cancel obsolete read if applicable |
| Complete empty | No tasks match this scope | Change filters |
| Missing selection | Select at least one member | Member selector focus |
| Incomplete read | Results incomplete | Retry read / Narrow scope; no dependent writes |
| Stale | Last checked {time}; refresh failed | Refresh; never infer current absence |
| Verified | Change verified in Azure | Open item / View activity |
| Accepted-unverified | Azure accepted the change; verification pending | Check remote status |
| Uncertain | Remote outcome unknown | Check remote status / Investigate; never Retry creation |
| Blocked | Change blocked: {specific reason} | Resolve named prerequisite / New preview |
| No write attempted | No remote change was attempted | Edit input / Preview again |
| Cancellation | Remaining actions cancelled; {N} still in flight | View run |

Use sentence case and literal commands. No fake smartness, confidence percentages, decorative badges or UI narration. Field help is for necessary domain constraints/security, not a tutorial describing visible styling or shortcuts. Status messages must state whether a remote call was attempted. Count pluralization, timezone and units must be consistent. Screen-reader error summary links to actual invalid fields.

### 24.2 Controls, Dialogs and Persistence

- A command is disabled only with a visible/accessible reason. Role-forbidden actions are hidden where appropriate and denied server-side; do not make a disabled UI the security boundary.
- A preview dialog has title, exact scope, diff, expiry, warning, Cancel and explicit Confirm command. Escape/close cancels review only; it cannot cancel dispatched remote work. No nested dialogs.
- Unsaved changes: Keep editing and Discard changes; save error keeps draft. Prefer in-memory sensitive drafts; localStorage stores only theme/density and non-sensitive view preferences, never credentials/evidence/person lists.
- Local search 200ms debounce; scope changes use Apply and latest-request sequencing. Pagination retains filters; Back restores context; stale filter results cannot restore invalid selections.
- Forms validate on submit plus touched blur; summaries focus first invalid field. Save buttons reserve dimensions; operations have accessible busy states and stable result region.
- All page states meet the responsive and WCAG requirements in section 8; a reusable component does not exempt each page from browser/keyboard verification.

## 25. Measured Fast-Data Architecture

### 25.1 Assessment and Measurements

Source inspection found Dashboard requesting status, config, scheduler, journal, all-member planning, weekly Explorer and daily GitHub data on entry; navigation also requests status. These paths can overlap. Planning and Explorer independently discover sources/candidates, and legacy per-member Explorer reads may repeat upstream work. These are identified mechanisms, not measured live latency attribution.

Offline coordinator regression baseline: ten concurrent identical frontend reads produced ten transport requests; after the first slice they produce one. Five overlapping identical HTTP Explorer requests now call its use case once; a later completed request calls again. These measurements prove request-count changes under synthetic load, not a 10x live speed improvement. Dashboard all-member plan POST was removed and coverage summary uses its existing weekly Explorer response. No database latency baseline is claimed: the 2026-11-29 evidence revision selected relational composition in `src/container.ts`, and exact-source latency must be remeasured at the implementation-start SHA.

### 25.2 Page Load Priority and Request Graph

1. Load the same-origin shell/assets and local database status first; no live provider dependency blocks navigation.
2. Resolve local configuration, role and scheduler status concurrently or through a sanitized local workspace DTO. Never bundle raw configuration secrets. Local summary must not call Azure.
3. Load only the active page's critical scope. Dashboard uses one coverage query and bounded recent activity. Explorer uses one selected scope. Planner discovers only after explicit preview. Team/Settings load local versioned data without task scans.
4. Optional charts/evidence load after critical content or on expansion. GitHub failure cannot block Azure rows. A response region updates independently without blanking other ready regions.
5. Session/connection change invalidates all permission-scoped resources. Reload restores run IDs and non-sensitive filters, not executable client-created patch bodies.

| Page | Critical data | Deferred / reused data | After mutation |
|---|---|---|---|
| Setup/Settings | Local database/config/capability metadata | Explicit read-only provider checks | Invalidate connection namespace, plans and affected policies |
| Overview | Weekly coverage, six recent events, local workspace status | PR activity and charts from same coverage | Refresh affected scope, not every data source |
| My work | Selected member/date observation | Task detail and optional GitHub | Invalidate member/date coverage and activity |
| Explorer/Effort | One scope snapshot | Matrix/list/chart from that same result | Refresh affected key; remove expired selection |
| Planner/Lifecycle | Local scope defaults, explicit fresh preview | Field/link diff on detail | Observe run; fresh independent verification then scoped read refresh |
| Team/Calendar | Local versioned models | Read-only identity/source checks on demand | Invalidate eligibility/plan namespaces; pause affected policy |
| Automation | Policies/status/next occurrences | Simulation on command, attempt detail on selection | Refetch exact policy and future occurrence preview |
| Activity/Logs | Cursor page or bounded SSE replay | Detail/export on demand | Append new events; no full archive reload for each message |

### 25.3 Sharing and Freshness

- Browser coordinator shares identical in-flight URL within cancellation scope and generation; successful cache is LRU-capped at 50 entries. TTL is resource-specific within section 14 bounds. Errors/aborts never masquerade as fresh successful cached data.
- Invalidation advances a generation before clearing matching cache entries. Older responses cannot repopulate invalidated entries. Completed mutations invalidate affected namespaces, and a connection/database change clears all. Latest screen request/version still guards visible rendering.
- Server in-flight coordinator shares only identical local connection scope and normalized request within one router/generation; no completed response cache initially. It is not used by create/activate/close/repair. Invalidating mutations/config requests advance generation before and after execution.
- Key reads by connection/project/config version. There is one Local Operator and no per-user authorization partition; never add a role-based cache dimension unless a separately approved remote-access design introduces application accounts.
- Provider observations may later use bounded 30s cache with explicit snapshot time, completeness and provenance. Fresh plan preconditions, duplicate checks, read-back and reconciliation bypass all observation caches.
- Canonical request keys sort/deduplicate member keys and query fields, but a missing list never becomes all by key normalization. Deduplication must preserve explicit selection semantics.
- Per-provider read concurrency default 4, explicit timeouts/overall deadline, bounded Retry-After; no Promise.all over an unbounded roster. Provider pagination must be exhaustive or incomplete. Validate required field projection before reducing payload.
- Shared request cancellation is subscriber-aware: removing one consumer cannot abort another consumer's transport; obsolete consumers ignore results. Existing independent abort scopes remain separate until subscriber ownership exists.

### 25.4 Instrumentation and Reproducible Benchmarks

Instrument request ID, operation, provider duration/count, local queue time, serialization time, bytes and cache/coalescing outcome without logging OS identity/token payload. Expose sanitized Server-Timing only to the loopback origin. Browser measures route start, first local content, first useful provider region, full optional completion and long tasks. SQL migration adds query timings/EXPLAIN evidence before indexing claims.

Use fixed synthetic workloads: 1/20/100 members, 1/7/31-day scopes, provider 100/500/2000ms latency, duplicates, partial batches and 429. Compare identical workload and environment before/after. Record p50/p95, request count, upstream calls, bytes, memory and event-loop lag. Live benchmarks require approved read-only credentials and separate dated deployment evidence.

Acceptance: ten identical concurrent reads -> one shared transport within a local connection scope; ten repeated navigation reads inside valid TTL -> no extra transport; forced refresh after completion -> new transport; invalidated old generation -> cannot refill cache; different connection/config version -> never shared; aborted read -> no stale success; dashboard -> zero automatic task-plan POST; optional GitHub delay -> no delay in visible Azure results. Retain the section 14 response budgets as targets, not verified claims.

## 26. Implementation Mapping and Current Evidence

The checkpoint table below is inherited historical evidence and is not a 2026-11-27 release claim. Revalidate every status against the implementation-start SHA; [CURRENT_STATE_AUDIT.md](./CURRENT_STATE_AUDIT.md) records the later reassessment.

| Area | Backend responsibility | Frontend responsibility | Dated checkpoint status |
|---|---|---|---|
| Shared read loading | Bounded in-flight status/Explorer coalescing; no write caching | Promise sharing, 50-entry LRU, invalidation generation, explicit preview parity | First slice implemented; focused HTTP/VM/unit tests passed, full regression/browser pending |
| Dashboard loading | Existing Explorer/status/journal contracts | Coverage summary replaces automatic all-member plan | Implemented; focused regression passed; live latency unmeasured |
| S09 Calendar view & model | Pure eligibility & capacity service, `/calendar` GET/POST endpoints | S09 Calendar view, exception table, add modal, dirty/save bar, legacy read-only configuration branch | Historical implementation checkpoint only; it is not the target access model |
| S01-S13 visual system | Preserve endpoint safety and compatible data shape | Neutral operations shell, purposeful page layouts, all state/role controls | In progress; 11 views wired in UI shell (`dashboard`, `mywork`, `explorer`, `burndown`, `planner`, `lifecycle`, `scheduler`, `people`, `calendar`, `journal`, `logs`, `settings`) |
| J03-J05/J09 execution | Durable stored plans/runs, strict policy and fresh revision checks | Review exact diffs and durable results after reload | Planned; legacy execution is not target compliance |
| J06-J08 models | Calendar/capacity/policies and transactional migrations | Accessible editors, impact preview, explicit enable | Planned; no placeholder controls may be presented as working features |
| Security/release | Implement the accepted access boundary, credential custody, remaining data protection, durable audit and restore | Setup/provider status, safe content, access controls appropriate to accepted DEC-011 | Existing auth/role code is observed; ADR-0001 selects the local target profile, but replacement-boundary and release evidence are not yet implemented |

Rebuild delivery follows W00-W25 but records page/journey/API granularity. For each page add implementation SHA, tested states/roles/viewports, API contract tests, data-fetch measurement and remaining gaps. Code presence alone is not complete. A page may be visually migrated while still blocked on durable backend; record those separately. A benchmark comparing synthetic requests is not live tenant certification. Do not silently drop preserved capabilities to finish a visual milestone.

## 27. Runtime, Startup and Local Operations Contract

This section defines the accepted local startup/operations direction, not the current executable behavior. DEC-002, DEC-003, and DEC-011 are recorded in ADR-0001–0003; implementation and release evidence remain required. Legacy `.env` setup, Basic/OIDC login, old CLI commands and file-journal procedures are preserved as non-normative history in [archive/NEW_APP_README_ARCHIVED.md](./archive/NEW_APP_README_ARCHIVED.md), [archive/OPERATIONS_ARCHIVED.md](./archive/OPERATIONS_ARCHIVED.md), and [archive/SECURITY_ARCHIVED.md](./archive/SECURITY_ARCHIVED.md). Do not use archive instructions to configure or launch the target.

### 27.1 Local install and launch

The following is the target install flow for the accepted local profile; it is not implemented or release-proven yet. `new-app/` currently contains hosted/container artifacts as well; those are not compatible with a local-only release and must be explicitly excluded or redesigned after the deployment decision.

```text
1. Clone the repository.
2. cd new-app
3. npm ci
4. npm run build
5. npm start
6. Open http://127.0.0.1:3000/
```

For the approved local profile, development and production startup must bind only to loopback. Neither workflow may require `.env`, a shell-exported provider token, browser login, or a hosted service. The first application startup creates or opens the approved operational store before accepting API/UI requests; see §§9.2, 13.2, and 21. If the default port is busy, show an actionable local error; do not choose a LAN interface or switch to a remote host.

Target CLI commands share domain safety rules with the UI: `plan` is read-only and never starts automation; `execute` requires a saved plan ID/hash and explicit confirmation; `run-status` and `reconcile` inspect existing outcomes. Unknown commands/options fail. For the accepted local profile, CLI does not open a competing operational writer and resolves provider credentials through the service/vault boundary without requiring, creating, or persisting a `.env` file.

### 27.2 Local state and recovery

For the proposed SQLite profile, `new-app/data/workops.db` is the operational source of truth for settings, connections, credential references, policies, plans, runs and audit events. Provider secrets remain in the approved OS credential store. The application opens the existing file at that exact path; it does not switch between JSON, SQLite, PostgreSQL, or an in-memory fallback. First run initializes safe defaults only. All automation is disabled until explicitly configured and enabled by the Local Operator. Corruption, incompatible schema, sidecar-only state or unsafe permissions stop startup with recovery guidance while preserving the original files.

The DB, WAL/SHM sidecars, temporary migration files, backups, logs, dumps and exports stay under owner-only OS permissions and must be excluded from Git. DEC-012 must approve operational-data and backup encryption requirements before release; never describe owner-only permissions as encryption. Backup with SQLite's online backup API after stopping writers; checksum and inventory the result. Restore into a new local path, verify schema/counts/permissions, keep automation paused and reconcile uncertain Azure writes before resuming. No backup/restore or credential data is uploaded automatically.

### 27.3 Local health and support

Liveness reports only whether the local process responds. Readiness separately reports local DB/schema health and Azure/GitHub provider check states. A valid token or readable work-item type does not prove tenant write rules, transition validity or remote mutation success. Support bundles and logs use request/run IDs and redacted diagnostics; they never contain provider token values, database copies, full private provider payloads, or unreviewed employee evidence.

## 28. Historical Release Evidence and Profile-Specific Release Gates

The latest detailed historical ledger among the reviewed documents was updated **2026-10-18**. The master plan also contains a **2026-10-28** offline baseline and subsequent working-tree checkpoint. Those are source-history snapshots, not current local-release claims. No tenant write, deployment, or release-SHA verification was performed during this documentation phase.

### 28.1 Evidence levels

| Level | What it proves | What it does not prove |
|---|---|---|
| Implemented | A code path exists in the referenced source revision | Correct behavior under every input, production reachability, or tenant compatibility |
| Locally tested / CI tested | The named tests/checks passed with controlled fixtures on the stated revision | Live Azure/GitHub data, corporate proxy behavior, production credentials, or operator acceptance |
| Environment verified | Dated evidence from the approved deployment profile and tenant scope | Anything outside the recorded scope, data window, identity set, and release SHA |
| Blocked / open | Required proof is absent or an owner decision remains | A pass; missing evidence must never be converted into a positive result |

### 28.2 Consolidated historical gate ledger

The statuses below preserve the latest explicit gate assessment in the reviewed hosted/deployment ledger (2026-10-18). It predates the current proposed local-only profile. Treat rows as historical context, not requirements to deploy a server; release gates for the approved product profile are defined by sections 13, 15, and 20.

| Gate | Recorded status | Required evidence before release |
|---|---|---|
| Azure/GitHub credential rotation and storage (legacy ledger) | Blocked | Revoke exposed credentials; issue least-privilege replacements; provision through the approved credential store; prove replace/delete, redaction, backup protection and no tracked token/database files |
| Network boundary (legacy hosted gate) | Not a supported hosted profile | Verify hard `127.0.0.1` binding, same-origin/Host/CSRF/Fetch Metadata checks, no CORS, and rejection of LAN/public/proxy-forwarded access |
| Live identities, task sources, dates, and tenant schema | Blocked | Dated read-only identity/source/date/schema evidence for the exact configured people and task type; operator review of ambiguous records and process fields |
| Bounded Azure create, lifecycle transition, and relation repair | Blocked | Separately approved staging scope; verify loopback boundary, exact reviewed scope, fields, relations, duplicate behavior, audit record, and independent read-back; no production mutation implied |
| Scheduler, concurrency, crash recovery, and backup restoration | Blocked | Single-host restart/missed-window/concurrent-run drills, failed checkpoint test, lock recovery, journal integrity and supervised backup/restore rehearsal |
| Local-only operator boundary | Accepted first-release direction under ADR-0001 | Loopback-only bind, exact Host/Origin/Fetch Metadata/CSRF boundary, OS account and local database permissions; shared/hosted requires a separate target design and is outside this release |
| Accessibility and live data analytics | Open / blocked | Real keyboard, screen-reader, touch and viewport review; reconcile coverage/effort against real source records and expose partial/unknown data honestly |
| Exact release SHA and sign-off | Blocked | Fresh exact-SHA gates, artifact/build hashes, storage initialization/restore evidence, accountable operator approval, and documented exceptions |

**No-go:** any unresolved database, token-protection, data-at-rest, access-boundary, mutation-safety, or tenant-compatibility gate prevents a release-ready claim. Hosted/remote scope is not approved and requires a separate target design if selected. Passing CI, historical scenario reports, screenshots, or a source audit does not close these gates.

### 28.3 Historical read-only preflight tools

The legacy operations guide lists read-only preflight script names and their historical limits in [archive/OPERATIONS_ARCHIVED.md](./archive/OPERATIONS_ARCHIVED.md). They are current-code evidence only: their environment-variable credential assumptions, bounds, and results are not a target CLI contract, do not prove tenant write safety, and were not run during this documentation pass. The target CLI/API and proposed OS-credential-vault contract are specified in §§11 and 27.

### 28.4 Dated historical CI and implementation records

The release ledger records successful historical CI snapshots for PR #26 (tested commit `e0e91b1f5b6d2258554ed65d5dd901f7513e8719`, 2026-10-18) and PR #27 (commit `289a78b1`, Linux/macOS/Windows run). The same ledger notes an intervening failed PR-head run and requires fresh checks on any later PR/release SHA. These records are retained as history only. They do not establish the status of the 2026-10-29 working tree.

The latest master-plan checkpoint records the calendar feature and shared-read work as implemented with focused/full working-tree test checkpoints, plus pending browser and durable-storage/reconciliation work. Its earlier 2026-10-28 baseline also records source typecheck pass, test typecheck failures, lint warnings, 719 tests across 48 suites, and unrun build/browser/coverage/audit checks. A later working-tree checkpoint in that same plan reports repairs and 56 test files / 760 passing tests. Because neither is tied here to an immutable release SHA, both remain working-tree evidence, not release acceptance.

## 29. Consolidated Historical Findings and Decisions

Older root-level implementation/performance/security reports and `.agents/` milestone briefs, dispatches, progress notes, audits, challenges, and handoffs describe earlier revisions and repeat one another. Their durable, non-duplicative findings are represented in the assessment, target rules, release gates, and roadmap above. Their checkboxes, test totals, live-test claims, completion labels, and agent verdicts are not carried forward as present-day proof.

The recurring improvement areas across those records are captured as follows:

1. **Core task behavior:** exact identity and ownership checks, timezone-aware dates, duplicate and gap detection, bounded complete reads, field/relation copy policy, and clear partial failures.
2. **Mutation safety:** explicit selected scope and confirmation, no replay of ambiguous Azure writes, independent remote read-back, no invented effort/dates/descriptions, and separate create/activate/close consent.
3. **Persistence and concurrency:** atomic writes, honest journal durability, file-lock ownership/recovery, scheduler checkpointing, and a strict single-host boundary until shared coordination exists.
4. **Security and privacy:** outbound TLS verification, approved deployment boundary, exact Origin/Fetch Metadata/CSRF checks for a local profile, OS credential-vault custody, token redaction, and approved sensitive-audit retention.
5. **User experience and performance:** bounded duplicate-read sharing, progressive per-page loading, accessible states and navigation, mobile layouts, real error states, and measured request counts rather than unsupported speed multipliers.
6. **Deferred candidate capabilities:** holiday/leave calendars and per-member hours are now part of the target plan; optional sprint mapping and scoped notifications remain sequenced later. Inline status/effort mutation is not promoted without a separate transition and audit contract.

Earlier auto-closure configuration APIs, security checklists, and route/use-case reports are historical implementation artifacts. The current auto-closure router is mounted, but configuration-rule enforcement is not demonstrated in the closure decision path. The target automation architecture requires one policy authority; neither historical completion claims nor a mounted endpoint alone prove that policy enforcement is complete.

## 30. Consolidation Source Register

This register records the reviewed document groups and the decisions used to combine them; it is provenance, not a second set of requirements.

| Source group | Material merged or disposition |
|---|---|
| Historical root `README`, `PROJECT`, and `ORIGINAL_REQUEST` material referenced by earlier audits | Supported-app boundary, read-only/mutation constraints, architecture, capabilities, and superseded initial requests where still relevant |
| Earlier implementation, refactoring, performance, auto-closure, security, audit and completion reports | Feature/architecture claims, risks, API behavior and deployment/checklist guidance; retained only when consistent with maintained evidence and current target, otherwise historical |
| `archive/NEW_APP_README_ARCHIVED.md`, `archive/OPERATIONS_ARCHIVED.md`, `archive/SECURITY_ARCHIVED.md` | Legacy `.env`/CLI setup commands, API operations, state/recovery and prior authentication/security guidance; preserved for provenance only. Target startup and DB-backed token rules are in §27. |
| The former root `PROJECT_MASTER_PLAN.md` | Target specification, domain contracts, journeys, screens, architecture, roadmap, migration and acceptance; revised and promoted to this `SSOT.md` |
| Former `new-app/docs/`, transformation strategy and Azure export strategy files under `archive/` | Architecture/product proposals, implementation history, known risks and future candidates; only accepted target content is represented here |
| Tracked `.agents/` historical material | Dated orchestration and handoff evidence; durable technical consensus/open issues were reduced into sections 4, 13–20, 28 and 29. Agent verdicts are not acceptance evidence. |

Every in-scope document was inventoried and categorized. Canonical product and release sources were reconciled into this SSOT; repeated coordination logs were reduced to durable findings and transient statuses were excluded. Source code, tests, runtime configuration, package manifests/lockfiles, build workflows and the UI remain project assets and were not changed during consolidation.

## 31. Documentation Maintenance Rule

`SSOT.md` is the sole normative project specification. `CURRENT_STATE_AUDIT.md` records revision-specific evidence, and `VALIDATION_AND_READINESS.md` records validation and sign-off. Supporting documents must not restate or redefine requirements independently.

For every material change, update the SSOT first and record the affected REQ/J/S/E/W identifiers, decision reason, migration/compatibility impact and acceptance evidence. For an evidence claim, record date, exact commit/artifact SHA, command or artifact, scope, result and remaining limitations. Keep code and release artifacts as evidence; archive superseded narratives rather than preserving competing plans.

## 32. 2026-11-27/28 Complete Product Reassessment Addendum

This section reconciles the earlier target plan with source evidence and the 2026-11-28 reassessment. It is normative wherever it adds detail; it does not relax sections 2–31. DEC-002/003/007/011/014 now have traceable ADR approvals, while platform, compatibility, privacy, tenant, recovery, and release evidence remains pending where listed.

### 32.1 Product hierarchy and capability decomposition

Local-operator and loopback labels follow accepted DEC-011, vault/SQLite labels follow accepted DEC-002/003, and the first-release single-project labels follow accepted DEC-007. Runtime/framework, data protection, retention, notification, and tenant/compatibility decisions remain open where separately identified.

| Module | Features | Microfeatures and nanofeatures | Primary journeys/screens | Acceptance boundary |
|---|---|---|---|---|
| Setup & Connections | Local database bootstrap, connection provisioning, capability discovery, health | Database existence/schema/permission checks, organization/project selection, timezone, endpoint allowlist, OS-vault Azure/GitHub credential add/replace/delete, task type/state mapping, work-field mapping, mandatory read checks | J01 / S01 | Database initialization/recovery is fail-closed; token values are never read back to the UI or stored in the operational DB; setup checks are read-only against Azure/GitHub. |
| Overview & Coverage | Cross-team coverage, exceptions, freshness | Eligible/expected/missing/duplicate/unknown/excluded counters with denominator, date/series/member filters, snapshot age, deep links, no fabricated percentage when denominator is unknown | J02 / S02 | Counts reconcile to the filtered canonical rows and disclose partial data. |
| My Work | Roster-member task inspection | Current month/date filters, task state, remaining/completed/estimate values, links, assignment details, safe external link handling, scoped plan actions for any selected member | J02/J04/J05 / S03 | Roster selection is task-data scope, not app identity or permission; unknown hours remain unknown. |
| Task Explorer | Matrix/list inspection, gap discovery | Member/date/series filters, cell detail, empty/duplicate/unknown/excluded explanation, source/owner/revision display, handoff to exact single-task plan | J02/J04/J07 / S04 | A handoff is not executable authority and cannot expand scope. |
| Effort & Coverage | Recorded effort and coverage reporting | Current-period table, accessible chart alternative, period/month selector, partial-member marker, explicit distinction between planned capacity, recorded work and completion | J02 / S05 | No attendance, productivity, hours-worked inference or invented historical series. |
| Planner | Create missing daily work, review changes | Exact member/date scope, planning window, source verification, duplicate check, patch/link preview, blocked/skipped reasons, immutable plan expiry, action selection | J03 / S06 | Server executes only stored reviewed actions; no recomputed or hidden expansion. |
| Lifecycle | Activate and close tasks | Action mode, member/date scope, current-workday rule, dry-run preview, required evidence fields, exact transition, partial result, run/recovery link | J05/J09 / S07 | Azure acceptance, read-back verification and audit durability are separate outcomes. |
| Team & Identity | Roster and source configuration | Add/edit/disable member, stable canonical identity, aliases, collision resolution, verified Azure account, series/source mapping, employment dates, independent create/activate/close consent, version conflict | J06 / S08 | Save cannot silently substitute identity or modify Azure records. |
| Calendar & Capacity | Workdays, exceptions and planned availability | Company holiday, regional calendar, full/partial leave, weekly schedule, member override, effective versions, impact preview, exception history, unknown schedule state | J07 / S09 | Same eligibility and capacity result is used by Explorer, Planner and scheduler. |
| Automation | Policy simulation and controlled scheduling | Separate create/activate/close policy, exact member scope, consent gates, max actions, deny precedence, next occurrence preview, save vs enable, pause/resume, occurrence/run status | J08 / S10 | No policy or no valid reference means denied; restart cannot replay unknown work. |
| Delivery Intelligence | Read-only Azure ALM telemetry | Project inventory, build health, pipeline runs, releases, test health, teams, unassigned work, sprints, search/filter, pagination, source sync time and completeness | J02/J10 / delivery views | Analytics reads never authorize or trigger task writes; stale/partial data remains visible. |
| Activity & Recovery | Audit, run detail and exports | Filters, cursor list, event timeline, local operator actor, plan/run/action references, remote and verification states, reconciliation, repair plan, scoped local export, retention indicators | J09/J10 / S11 | Local Operator can inspect/export; evidence remains scoped, durable, and append-only; no destructive purge without legal/retention authorization. |
| Logs & Support | Live diagnostics | SSE reconnect, initial bounded replay, sequence, filter/search, severity, request/run linkage, secret redaction, pause/tail, downloadable diagnostic bundle with privacy controls | J10 / S12 | Logs never expose tokens and are not a substitute for run/audit state. |
| Local Settings & Maintenance | Configuration, integration credentials, feature state | Connection and schema, token configured/edit/delete, local database permissions/status, backup status, emergency pause, policy references, schema version, migration status | J11/J14 / S13 | For the approved local profile, no login/role settings exist; browser receives no stored token value; every setting has actor/version/reason and invalidates affected plans/policies. |
| Notifications | Scoped operational delivery | Channel reference, recipient approval, synthetic test, minimized payload, delivery retries, at-least-once semantics, delivery ID, disabled default | J12 | Delivery failure never retries or reopens the originating Azure operation. |
| AI Decision Support | Read-only recommendation and explanation | Summarize blockers, explain a run, propose review order, detect inconsistent configuration, draft documentation/help text, answer evidence-scoped questions | J02/J09/J10; optional panel | AI cannot mutate Azure, execute a plan, approve evidence, invent missing values or receive credentials. |

### 32.2 End-to-end module flow

```mermaid
flowchart LR
  LOCAL[Accepted local operator profile; DEC-011] --> COV[Coverage / telemetry read model]
  COV --> PLAN[Server-owned immutable plan]
  LOCAL --> PLAN
  PLAN --> CONFIRM[Human or policy-approved confirmation]
  CONFIRM --> RUN[Durable run intent]
  RUN --> AZ[Azure command adapter]
  AZ --> VERIFY[Fresh independent read-back]
  RUN --> AUDIT[Append-only audit event]
  VERIFY --> REC[Verified or uncertain result]
  REC --> AUDIT
  REC --> UI[Run/recovery UI and exports]
  OPT[Optional GitHub evidence] --> COV
  AI[Optional read-only AI explanation] --> PLAN
  AI --> REC
```

1. The local operator context and connection scope are set by the local process and validated on every loopback/origin-checked request; the client cannot supply an actor or role.
2. Reads return completeness/freshness and never infer absence from an unavailable source.
3. The server builds and stores a deterministic plan; clients select only returned action IDs.
4. Confirmation creates a durable run/intent and emits no remote write until intent is committed.
5. One remote dispatch occurs. Its acceptance and independent verification are recorded separately.
6. Uncertain outcomes enter read-only reconciliation. They do not become automatic retries.
7. Optional evidence, AI explanation and notifications subscribe to the run outcome; they cannot alter its mutation authority.
8. Reloaded clients recover by run ID and event sequence, not by reconstructing local UI state.

### 32.3 Data ownership and relationships

| Data aggregate | System of record | Ownership / retention rule |
|---|---|---|
| Azure projects, work items, revisions and remote identities | Azure DevOps | Product may read/cache snapshots but only writes through approved reviewed commands. Provider remains authoritative for the remote item. |
| Pull requests, commits and repository identity | GitHub | Read-only contextual evidence; unavailable/partial results remain distinct from zero. |
| Connection, capability mapping, task series, roster and calendar | Work-operations transactional store | Versioned, attributable local configuration. |
| Azure DevOps/GitHub integration tokens | OS-native credential store (accepted by ADR-0002; platform evidence pending) | Operational database stores only opaque references/status. No secret value enters database, backup, export, logs, plan, or audit. |
| Plan, action and reviewed diffs | Work-operations transactional store | Immutable after creation; expires or becomes stale when versions change. |
| Run, run action, remote outcome and reconciliation | Work-operations transactional store | Durable intent before dispatch; append state transitions under the constant `local_operator` actor; uncertain is persistent until resolved. |
| Audit event and export snapshot | Work-operations audit store / protected local retention | Append-only, local-operator/run scoped, subject to local retention/legal-hold policy. OS file access can alter local data and is outside app-level attribution guarantees. |
| Automation policy and occurrence | Work-operations transactional store | Versioned and disabled by default; occurrence is unique and cannot replay ambiguous work. |
| Azure build/pipeline/release/test/team read model | Read-only sync/export database | Snapshot only. Freshness/sync run/source must accompany every projection; it never becomes task-operation authority. |
| Logs and metrics | Operational observability platform | Sanitized, bounded retention, linked by request/run/action ID; not employee performance evidence. |
| AI conversation, prompt or generated summary | Optional isolated AI service/data store | Disabled by default; minimized evidence only; no secrets; approved retention and deletion; model output remains untrusted. |

Required relationships are:

- `Connection 1—N ProjectCapabilitySnapshot`, `TaskSeries`, `Member` mappings and `Plan` records.
- `Member 1—N IdentityAlias`, `CalendarException`, `PlanAction` and independent automation consent records.
- `Plan 1—N PlanAction`; `Plan 1—N Run`; `Run 1—N RunAction/Event`.
- `RunAction` has at most one authoritative local mutation intent and zero/one provably matched remote result; it may have many reconciliation observations.
- `AutomationPolicyVersion 1—N Occurrence`; `Occurrence` creates at most one run for the same policy/local date/job key.
- `AuditEvent` references actor, connection, configuration version, plan/run/action or maintenance operation without embedding secret values.
- Telemetry snapshots reference `syncRunId`, source project and `syncedAt`; they do not join as writable task state.

Required uniqueness/indexes include canonical daily key `(connectionId, projectId, memberId, seriesId, workDate)`, plan id/hash/action ID, run idempotency key, occurrence key, identity alias `(type, normalizedValue, connection scope)`, audit sequence, and configuration aggregate/version. Foreign keys and migrations are required when the transactional store supports them.

### 32.4 Target API capability matrix

The current endpoint names are migration evidence, not target authority. The v2 contract in section 11 is mandatory for new writes. The following projection completes it:

| Capability | Query/mutation contract | Local-boundary and consistency notes |
|---|---|---|
| Local status and connection capabilities | `GET /api/v2/local-status`, `/connections/:id/capabilities` | For the approved local profile, returns database, loopback and provider-credential configured status plus tenant capability revision; secret values are never returned. A shared profile requires an authenticated actor/access contract. |
| Coverage and Explorer | `GET /api/v2/coverage` with member/date/series/cursor | Snapshot timestamp, completeness and reason states required; broad read scope does not permit broad writes. |
| Planning | `POST /api/v2/plans` for `create`, `adhoc`, `activate`, `close`, `repair` | Persists exact actions/diffs/reasons, versions, hash and expiry; partial read can return blockers but cannot authorize affected actions. |
| Run execution | `POST /api/v2/runs`, `GET /runs/:id`, `GET /runs/:id/events`, `POST /runs/:id/reconcile`, `/cancel` | Idempotency key, confirmation, 202 resource for async work; cancellation is only pre-dispatch. |
| Configuration and credentials | `GET/PUT members`, `calendars`, `settings`, `series`, `connections`, `policies`; `PUT/DELETE /connections/:id/integrations/{azure-devops,github}/token` | Versioned `If-Match`; validated references; access follows DEC-011; token `GET` returns status only, never raw values. |
| Automation | `POST /policies/:id/simulate`, `/enable`, `/pause` | Save and enable are separate actions; deny precedence and exact member/reference scope. |
| Evidence and audit | `GET /evidence`, `/activity`, `/activity/:runId`, `/activity/export` | Explicit data scope, cursor and sequence; optional provider unavailable is not zero; local export snapshot and privacy policy recorded. |
| Notifications | `GET/PUT /notification-channels`, `POST /test`, `GET /notification-deliveries` | Separate outbox/delivery state; sending never mutates or replays task operations. |
| Delivery intelligence | `GET /api/v2/delivery/projects`, `/builds`, `/pipelines`, `/releases`, `/tests`, `/teams`, `/unassigned`, `/sprints` | Project filter, bounded cursor/limit, sync run, snapshot time and completeness; read-only. |
| AI decision support | `POST /api/v2/assist/explain`, `/assist/review-plan` | Server selects an allowlisted, minimized evidence slice; responses include evidence IDs and `advisory` status; no provider-side write tools. Disabled by default. |

For every endpoint: validate transport and provider payloads; reject unknown writable fields; include `requestId`, safe error code, retry guidance and run ID when dispatched; enforce accepted ADR-0001. Loopback/Host/Origin/Fetch Metadata/CSRF checks and the no-session/no-role model apply to the selected local profile after the coordinated implementation boundary passes tests.

### 32.5 AI policy and automation opportunities

Permitted AI opportunities, in priority order:

1. Explain a blocked plan action using the exact reason code, record revision and cited evidence IDs.
2. Summarize a run/reconciliation timeline without changing its recorded status.
3. Recommend which blocked rows an operator should review, ranked by explicit deterministic rules.
4. Draft human-readable release, incident or run notes that must be reviewed before use.
5. Detect suspicious inconsistencies such as stale identity aliases, conflicting calendar versions or unsupported tenant field mappings; only create a review item.
6. Generate test-case suggestions from J/S/E identifiers; never treat generated tests as acceptance.

Prohibited AI behavior:

- creating, updating, activating, closing, deleting or repairing Azure work items without the normal reviewed plan/run path;
- approving a policy, bypassing consent, extending scope, choosing a missing identity or inventing required evidence;
- inferring attendance, performance, intent or hours from commits, PRs, task presence or planned capacity;
- receiving provider credentials, unrestricted audit exports or unapproved personal data;
- presenting generated text as provider or database fact without traceable evidence IDs.

AI feature acceptance requires: explicit enablement, approved provider/data region, data-minimization test, prompt-injection/adversarial tests, output evidence links, fallback with AI unavailable, audit of model/config version, human acceptance, and zero direct write capability.

### 32.6 UI/UX and design-system contract

- Use one responsive application shell, canonical destinations from section 7, no orphan navigation items, and hash redirects only during migration.
- Use shared tokens for typography, spacing, semantic color, elevation, radius and motion. Light/dark themes must be contrast-tested; danger/warning/success meanings never rely on color alone.
- Every collection uses loading, ready, empty, partial, stale, unavailable, forbidden and error states where applicable. Unknown values display `Unknown`, `Unavailable` or `Needs review`, never zero.
- Every mutating journey has scope summary, evidence/freshness, exact change preview, operation/policy eligibility explanation, explicit confirmation, durable run ID and recovery link.
- Destructive or broad actions require a second-stage review and list the exact affected IDs. Cancel before submit has no remote effect; navigation after submit does not imply cancellation.
- Tables have a mobile list alternative; large data is paginated or virtualized. Dialogs trap and restore focus, support Escape when safe, and remain usable at 320 CSS pixels.
- Respect reduced-motion preference. Do not animate status so that users infer progress that is not supported by an event.
- URL state contains only safe filters/scope identifiers, never tokens, employee evidence, patch bodies or secret references.
- Design-system components include Button, Badge, Alert, Skeleton, EmptyState, FilterBar, DataTable/CardList, PlanReview, RunState, ConfirmationDialog, IdentityStatus, Freshness, Pagination and RestrictedExport.

### 32.7 Nanofeatures and required interaction details

The minimum interaction requirements include: debounced and cancellable search; latest-request-wins fetch handling; preserved drafts on recoverable save failure; optimistic conflict check; explicit refresh; last-updated text; cursor/back navigation; disabled reason text; keyboard shortcuts only when discoverable and nonconflicting; safe CSV formula neutralization; restricted deep-link recovery; reconnect state for SSE; and a copyable request/run ID on support errors.

Feedback requirements: success means only the exact outcome achieved; partial means some actions succeeded; warning means local/optional failure; uncertain means remote acceptance is not established; blocked means no attempted mutation; and stale means the view predates a referenced version. These statuses must never be collapsed into a generic success/error toast.

### 32.8 Non-functional targets and release caveats

The target budgets in sections 14–15 apply. In addition:

- Initial critical page data should become useful before all independent optional integrations complete.
- Client memory for logs/events/audit rows must be bounded; server pagination is authoritative.
- Interactive plan/reconciliation responses are scoped and asynchronous when provider latency exceeds the synchronous budget; clients resume by run ID.
- AI is never on the critical path to a safety decision and must fail independently.
- Telemetry/dashboard snapshots have explicit maximum staleness and source status configured per deployment.
- Browser support, accessibility conformance, performance, RPO/RTO and availability are evidence-backed release attributes, not assumptions from the chosen framework.

### 32.9 Reassessment acceptance

The 2026-11-27/28 discovery and reconciliation pass closes the documentation-discovery phase only after:

1. current implementation evidence, target requirements and historical claims are separated;
2. all known route/view/schema/API conflicts are represented as gaps or migration work;
3. target data ownership and v2 APIs cover every advertised workflow;
4. AI has an explicit disabled/assistive-only boundary;
5. all unresolved tenant/security/operation decisions are visible;
6. all maintained documentation exists under `docs/` and archived material is labeled non-normative;
7. no source/runtime/configuration/dependency/database/CI change appears in the phase diff;
8. product, architecture, security/privacy, operations and QA reviewers approve or record exceptions before implementation.

The completion of this section does not constitute those approvals.

### 32.10 Requirement-to-delivery traceability

These stable requirement IDs connect user needs to the existing journeys, screens, failure cases, work packages, and test evidence. A ticket must select every applicable row, not only the broad module name. The acceptance column is the minimum release assertion; edge-case coverage in section 16 supplements it.

| Requirement | User need / target behavior | Journey / screen / edge | Work package | Minimum acceptance |
|---|---|---|---|---|
| REQ-01 Connection and local boundary | Local Operator configures the saved project connection and provider credentials without exposing secret values. The local-only boundary is the accepted DEC-011 profile; implementation evidence remains required. | J01 / S01 / E21-E23 | W01, W05, W08, W20 | Missing database, unknown/disabled saved connection, capability mapping, or mandatory read gate blocks writes. The client cannot declare an actor or tenant. For the approved local profile, non-loopback/foreign-origin/unsafe-host requests are rejected. Token reads return status only; custody follows DEC-002. |
| REQ-02 Coverage truth | Local Operator identifies eligible, missing, duplicate, excluded, and unknown roster work without false completeness. | J02 / S02, S04 / E01, E07, E08 | W06, W13 | For a complete fixture, displayed counts reconcile exactly to canonical rows. Truncated/provider-failed reads show partial/unknown and cannot authorize creation for affected rows. |
| REQ-03 My Work and effort | Local Operator inspects any selected roster member's work and recorded/planned values without attendance or productivity inference. | J02 / S03, S05 / E17, E27 | W13, W17 | Unknown effort is not displayed as 0; planned capacity, recorded values, and completion remain separate. Missing GitHub evidence is not a no-work assertion. |
| REQ-04 Planned creation | Local Operator reviews a bounded team/date plan and submits exactly the selected actions. | J03 / S06 / E06-E14 | W06, W07, W10 | A successful preview has a persisted hash, expiry, exact member/date/source/revision and patch diff. Confirming a stale hash/version, blocked action, or altered scope performs zero writes. |
| REQ-05 Ad-hoc creation | Local Operator creates one explicit task without expanding to a planning window. | J04 / S06 / E06, E07, E11 | W06, W07, W10 | One request can target only one verified member/date and one ready action. Duplicate/ownership conflict blocks; accepted or uncertain outcomes cannot be blindly replayed. |
| REQ-06 Lifecycle | Local Operator activates/closes selected tasks with tenant-valid transitions and truthful evidence. | J05 / S07 / E02, E03, E16, E18 | W02, W07, W10 | Before dispatch, current revision, state, assignment and required tenant fields match the plan. Existing description/completed work/actual dates remain unchanged unless an exact reviewed field diff authorizes a change. |
| REQ-07 Team and identity | Local Operator maintains a stable roster and unambiguous Azure identity/source mapping. | J06 / S08 / E02, E06, E29 | W11, W12, W19 | Duplicate or unresolved canonical identities block mutation; saving a member configuration cannot create or change remote work items. |
| REQ-08 Calendar and capacity | Local Operator configures effective workdays/leave and gets the same eligibility result in every workflow. | J07 / S09 / E04, E05, E27 | W11, W12 | The same versioned calendar yields identical eligible dates/capacity in Explorer, plans, lifecycle and scheduler. Unknown calendar data blocks unattended work; existing tasks are not deleted. |
| REQ-09 Automation | Local Operator enables only explicit, bounded, consented job policies. | J08 / S10 / E20, E24, E25 | W15, W16 | Missing/invalid policy or any missing action consent denies dispatch. A policy-version/local-date/job occurrence is unique; restart, missed windows and uncertain outcomes do not replay writes. |
| REQ-10 Delivery intelligence | Local Operator inspects read-only Azure ALM telemetry without mistaking stale/partial data for current truth. | J02, J10 / S02, S04 / E08, E17, E27 | W13, W18 | Every projection exposes source, snapshot time, completeness and freshness; source failure is unavailable/partial, never a successful zero. No telemetry endpoint can initiate task mutation. |
| REQ-11 Durable execution and recovery | Local Operator can identify what was attempted and safely resolve uncertainty after interruption. | J03, J09 / S06, S11 / E09, E11-E15, E19, E25 | W03-W07, W14 | Intent is durable before dispatch; remote outcome, verification and audit status remain distinct. Same idempotency key returns one run; reconciliation is read-only and cannot reissue an ambiguous write. |
| REQ-12 Activity, exports, and support | Local Operator investigates bounded evidence and exports the reviewed local scope. | J09, J10 / S11, S12 / E23, E28, E30 | W08, W14 | Cursor pagination is stable; export filters match the reviewed snapshot and are formula-safe; logs contain no secrets and are not presented as audit proof. |
| REQ-13 Local settings and safety | Local Operator versions configuration and can recover from invalid edits without losing the previous working configuration. | J01, J11 / S01, S13 / E21-E25, E29 | W05, W08, W20 | Version conflict returns current and draft versions without overwrite. Token values remain local/write-only; database permission or loopback failure stops writes; changes invalidate affected plans and pause policies. |
| REQ-14 Notifications | Local Operator configures approved operational notices, independent of task writes. | J12 / S13 / E28 | W17 | Channel is disabled by default; test payload is synthetic/minimized. Delivery retry changes only delivery state and never repeats an Azure action. |
| REQ-15 CLI and maintenance | Local Operator can inspect, execute, reconcile, back up, and restore with the same scope/policy rules as the UI. | J13, J14 / S01, S11, S13 / E09, E13-E15, E20, E25 | W05, W07, W08, W20-W22 | Unknown command/option or implicit write-all is rejected; plan/help never starts automation. Restore is isolated, validates manifest/schema, leaves jobs paused, and reconciles remote outcomes before resumption. |
| REQ-16 AI decision support (deferred) | Local Operator may request an evidence-grounded explanation without delegating execution authority. | J02, J09, J10 / S02, S11 / adversarial AI tests required | Optional W26, only after DEC-008 approval | Feature stays off until provider/data/retention approval. Every response is advisory and cites evidence IDs; adversarial inputs cannot expand scope, expose secrets, or call mutation tools. |

For each REQ row, the implementation evidence register records concrete test file/name, artifact SHA, environment, owner, and pass/fail. A mock-only result does not satisfy a route/composition, tenant, browser, or external-operation criterion. Deferred REQ-16 is not a first-release dependency.

### 32.11 Versioned HTTP wire contract

The following schemas complete the endpoint matrix in section 11. All JSON request bodies are strict: reject unknown properties, duplicate IDs, unsafe integer IDs, invalid calendar dates, non-finite numbers, and unsupported enum values. The client never submits Azure JSON-Patch operations or actor/role claims. Under accepted DEC-011, the server uses saved local connection configuration and constant `local_operator` actor and enforces the amended loopback/Host/Origin/Fetch Metadata/CSRF request-class contract. A future shared/hosted profile requires a different actor and trust contract.

#### Common primitives and response envelope

| Primitive | Contract |
|---|---|
| `Id` | Lowercase canonical UUID string for product-owned records. |
| `WorkItemId` | Positive safe integer supplied by Azure DevOps. |
| `WorkDate` | Valid Gregorian `YYYY-MM-DD` in the connection's configured IANA timezone; it is not an instant. |
| `Instant` | RFC 3339 timestamp normalized to UTC with `Z`. |
| `Version` | Positive monotonically increasing integer for a configuration aggregate or capability snapshot. |
| `Cursor` | Opaque server-issued token bound to the query filters and snapshot watermark; clients do not parse or construct it. |
| `Hours` | JSON number from 0 through 24, at most two decimal places. Missing/unknown is `null`, never zero by default. |

Under accepted DEC-011, the canonical origin is `http://127.0.0.1:<configured-port>`. The top-level bootstrap navigation `GET` may omit `Origin` and the process nonce only when it has exact `Host`/port and `Sec-Fetch-Mode: navigate`; it serves only the bootstrap HTML. Script, style, module, font, and image requests are a narrowly allowlisted static class: they require exact Host/port and same-origin Fetch Metadata, expose no private state, and are not handled as API requests. Protected JSON and stream requests require exact Host/port, `Sec-Fetch-Site: same-origin`, and `X-Local-CSRF`; if a browser supplies `Origin`, it must equal the canonical origin exactly. Browser-controlled `Origin` is never required where Fetch would omit or forbid setting it. The random process nonce is embedded in the same-origin bootstrap document and held in memory only, never URL/localStorage/cookie. State-changing fetches always carry `X-Local-CSRF`. SSE uses `fetch()` streaming so the nonce can be sent and `Last-Event-ID` can replay from SQLite; protected reconnects use the same checks. CORS is disabled. Missing/mismatched values return `403 LOCAL_BOUNDARY_REJECTED`; there is no login, bearer token, session cookie, or app user role. CLI obtains the nonce through the same-origin bootstrap without persisting it and carries exact Host/Origin/CSRF proof. Any direct in-process CLI call remains forbidden unless a later package-specific contract proves one-writer ownership. A future shared/remote profile must replace this contract before implementation.

Successful JSON response:

```json
{
  "data": {},
  "meta": {
    "requestId": "uuid",
    "snapshotAt": "2026-01-15T10:00:00Z",
    "complete": true,
    "nextCursor": null
  }
}
```

`snapshotAt`, `complete`, and `nextCursor` are required where the resource is a collection or provider snapshot; otherwise omit them rather than claim them. Error response:

```json
{
  "error": {
    "code": "PLAN_STALE",
    "message": "The reviewed plan is no longer current.",
    "fieldErrors": [],
    "retry": "review",
    "requestId": "uuid",
    "runId": null
  }
}
```

`fieldErrors` is an array of `{ "path": "scope.fromDate", "code": "INVALID_DATE", "message": "Use a valid YYYY-MM-DD work date." }`. Messages are safe for display; provider response bodies, credentials, and sensitive task text are not returned as raw errors. Use the status mapping in section 11. In addition, `409` covers stale version/hash, duplicate idempotency key with a different payload, or a run already in progress; `422` covers a valid request blocked by domain/policy/capability. A dispatched write with an unknown outcome is represented by a run/action state, not a success-shaped HTTP error.

#### Coverage query

`GET /api/v2/coverage` requires `connectionId`, `fromDate`, and `toDate`; accepts repeated `memberId` and `seriesId`, `cursor`, and `limit` (default 50, maximum 200). Date range is at most 92 days. A row is:

```json
{
  "memberId": "uuid",
  "seriesId": "uuid",
  "workDate": "2026-01-15",
  "eligibility": "eligible",
  "coverage": "present",
  "reasonCodes": [],
  "workItemIds": [12345],
  "sourceRevision": "capability-or-provider-revision",
  "snapshotAt": "2026-01-15T10:00:00Z",
  "complete": true
}
```

`eligibility` is `eligible|excluded|unknown`; `coverage` is `present|missing|duplicate|not_applicable|unknown`. A `missing` result is legal only when all required reads for that row completed. Return `partial` collection metadata when any upstream partition is incomplete.

#### Plan request and response

`POST /api/v2/plans` performs no Azure mutation, stores an immutable local preview, and returns `201 Created`. The request is a discriminated union; scopes are always explicit:

```json
{
  "kind": "create",
  "connectionId": "uuid",
  "memberIds": ["uuid"],
  "seriesIds": ["uuid"],
  "fromDate": "2026-01-15",
  "toDate": "2026-01-16"
}
```

Other `kind` values have these required fields:

| `kind` | Required request-specific fields |
|---|---|
| `adhoc` | One `memberId`, one `workDate`, one `seriesId`; optional `sourceWorkItemId` and `overrides` containing only approved `title`, `plannedHours`, `activity`, and `description` values. No default hours are implied. |
| `activate` / `close` | Non-empty `workItemIds`; optional `evidence` array of `{ "fieldKey": "tenant-mapped-key", "value": "..." }`, where value is a validated scalar string, finite number, or boolean. `fieldKey` must exist in the current capability snapshot; arbitrary patch paths are rejected. |
| `repair` | Non-empty `runActionIds` identifying previously accepted work whose relations require review. The server discovers the intended source/target and exact missing allowlisted links. |

The response contains the following `data` resource inside the common success envelope:

```json
{
  "data": {
    "planId": "uuid",
    "planHash": "sha256-hex",
    "kind": "create",
    "connectionId": "uuid",
    "createdAt": "2026-01-15T10:00:00Z",
    "expiresAt": "2026-01-15T10:05:00Z",
    "status": "ready",
    "versions": {
      "connection": 3,
      "capability": 8,
      "calendar": 4,
      "policy": 2
    },
    "readCompleteness": { "complete": true, "sources": [] },
    "summary": { "ready": 1, "blocked": 0, "skipped": 0, "unknown": 0 },
    "actions": [
      {
        "actionId": "uuid",
        "kind": "create",
        "status": "ready",
        "canonicalKey": "opaque-server-key",
        "memberId": "uuid",
        "workDate": "2026-01-15",
        "sourceWorkItemId": 12344,
        "sourceRevision": 7,
        "before": {},
        "after": {},
        "reasonCodes": []
      }
    ]
  },
  "meta": { "requestId": "uuid" }
}
```

`actions[].status` is `ready|blocked|skipped|unknown`; `before` and `after` are sanitized field-level diffs, not executable patches. Unknown source values remain `null` with reason codes. Blocked and unknown actions cannot be submitted. A plan with no ready actions cannot create a run.

#### Run submission, status, and events

`POST /api/v2/runs` requires `Idempotency-Key` (UUID) and body:

```json
{
  "planId": "uuid",
  "planHash": "sha256-hex",
  "actionIds": ["uuid"],
  "confirmation": { "accepted": true, "planHash": "sha256-hex" }
}
```

For interactive submission, the server validates the local request boundary, exact action membership, plan expiry/hash, all version/revision preconditions, explicit confirmation, policy and current workday. It durably creates the run and per-action intent before dispatch and returns `202 Accepted` with a common response envelope whose `data` is `{ "runId": "uuid", "status": "queued", "statusUrl": "/api/v2/runs/uuid", "eventsUrl": "/api/v2/runs/uuid/events" }`. A repeated key with identical installation/connection/payload returns the same run; the same key with a different payload returns `409 IDEMPOTENCY_CONFLICT`. No body may contain `all: true`, a remote patch, or an alternate scope. CLI and scheduled execution call the same application service; scheduled eligibility derives from the enabled policy version and durable occurrence, not a fabricated human confirmation.

`GET /api/v2/runs/:runId` returns selected actions and distinct `actionStatus` (`queued|intent_committed|dispatching|accepted|verified|accepted_unverified|uncertain|rejected|blocked|skipped|cancelled`), `remoteOutcome` (`not_dispatched|rejected|accepted|unknown`), `verificationStatus` (`not_started|pending|verified|mismatch|unavailable`), and `auditStatus` (`pending|durable|failed`) fields. Run status is `queued|running|succeeded|partial|needs_reconciliation|failed|cancelled`: `needs_reconciliation` takes precedence whenever any action has `remoteOutcome=unknown`; `succeeded` requires every selected mutation to be verified or an explicitly recorded no-op and its required audit event to be durable; `partial` applies when any action was accepted/verified but the run does not meet `succeeded`, including a lone accepted-unverified action or an audit gap; `failed` means no selected action succeeded or was accepted and no outcome is unknown; `cancelled` means all selected actions were cancelled before dispatch. A verified remote action with failed audit persistence is never replayed and is surfaced as partial with an urgent audit warning. Cancellation only changes undispatched actions.

`GET /api/v2/runs/:runId/events?after=<sequence>` is loopback/Host/Origin/CSRF checked SSE. An action event has `{ "sequence": 12, "eventId": "uuid", "runId": "uuid", "actionId": "uuid", "type": "action.verified", "occurredAt": "2026-01-15T10:00:00Z", "data": {} }`; `actionId` is `null` for run-level events. `id:` is the durable sequence; reconnect after the last received ID replays only events from the local database. Never stream tokens or full private provider payloads.

#### Versioned settings, pagination, and exports

Canonical connection paths are:

- `GET/POST /api/v2/connections`
- `GET/PUT /api/v2/connections/:connectionId`

`POST /api/v2/connections` accepts only `{ "organizationUri": "https://dev.azure.com/example", "projectId": "Project", "timezone": "Asia/Kolkata", "workItemType": "Task" }`; validate HTTPS and the approved Azure DevOps host pattern, normalized project, IANA timezone and bounded field lengths. It creates a local draft with no token, no remote mutation, and automation disabled. Response is `201` with the generated connection ID and initial version. Duplicate active organization/project connections return `409 CONNECTION_EXISTS`. Never accept an arbitrary base URL, proxy, redirect host, provider token, or `enabled=true` in this create body.

Versioned subordinate resource paths are:

- `GET/PUT /api/v2/connections/:connectionId/members/:memberId`
- `GET/PUT /api/v2/connections/:connectionId/calendars/:calendarId`
- `GET/PUT /api/v2/connections/:connectionId/series/:seriesId`
- `GET/PUT /api/v2/connections/:connectionId/policies/:policyId`
- `GET/PUT /api/v2/connections/:connectionId/settings`

Each response includes `version` and an `ETag`; every update requires matching `If-Match`. On mismatch, return `409 VERSION_CONFLICT` with safe current version only; do not silently merge. Disabling/deactivation is used when historical records refer to an entity.

Token-management routes are separate from ordinary settings:

- `PUT /api/v2/connections/:connectionId/integrations/azure-devops/token` and `/github/token` accept `{ "token": "<new-token>" }` over the approved local API boundary, validate the saved connection and token shape, store the secret through the OS-credential-vault adapter, and persist only its opaque reference/status in `integration_credentials`.
- `DELETE` on either route clears that provider token after explicit UI confirmation. No `GET` token endpoint exists.
- Success returns `{ "configured": true, "provider": "azure_devops|github", "tokenStatus": "not_checked", "updatedAt": "..." }`; delete returns `configured:false`. Request bodies are redacted before logging; plaintext is never echoed, cached in browser storage, exported, or copied into database/audit/run data. Process restart resolves the opaque reference through the OS credential store; a replace/delete updates and clears the in-memory credential immediately. Missing/locked vault access fails closed; no plaintext fallback is allowed.
- Token must be a non-empty string of at most 8,192 characters with no control characters. A write-only `POST /api/v2/connections/:connectionId/integrations/:provider/check` performs a read-only provider check and records `not_checked|valid|invalid|unavailable` plus `lastCheckedAt`. Replacing a token increments the connection version, invalidates plans and pauses affected policies; a non-`valid` token status blocks dependent writes. Deleting a token clears the in-memory copy immediately and blocks dependent writes. The Local Operator explicitly retries a provider check after network/service failure.

Activity and delivery collections order by `(occurredAt DESC, id DESC)`, bind cursors to filters and snapshot watermark, and cap server page size at 200. Export requests repeat the reviewed filters and snapshot identifier, report an explicit empty result, and bound or queue large exports. The Local Operator has the same local export access as other application functions. CSV prefixes spreadsheet control characters before quoting fields.

### 32.12 Logical data schema and ownership

This logical schema elaborates sections 9.3 and 32.3. DEC-003/ADR-0003 approve one local SQLite WAL operational authority; W05 defines the exact migration SQL after driver/OS compatibility is established. PostgreSQL is not a concurrent writer and belongs to separate W25 scale work. The Azure telemetry/export database remains a physically separate, disposable, read-only derived store under an approved read port; it never becomes a plan/run/config/policy authority, so the one-operational-store invariant remains explicit.

| Aggregate/table | Required logical fields and constraints |
|---|---|
| `connections` | `id: Id`; `provider: "azure_devops"`; `organizationUri`; `projectId`; `timezone`; token configured/status flags; `status`; `version`; `createdAt/updatedAt: Instant`. Unique active `(provider, organizationUri, projectId)` for v1. No token value is stored in this row. |
| `integration_credentials` | `id`; `connectionId`; provider (`azure_devops|github|notification_channel`); credential name/channel ID; opaque OS-vault reference; check status and `lastCheckedAt`; created/updated timestamps; actor. Unique `(connectionId, provider, credentialName)`. Contains no secret value; deleting the reference also deletes the corresponding OS-vault secret. |
| `capability_snapshots` | `id`; `connectionId`; `revision: Version`; `checkedAt`; `workItemType`; allowlisted field/state/transition mappings; `complete`; safe diagnostics. Unique `(connectionId, revision)`; latest snapshot is not trusted when incomplete or stale. |
| `members` | `id`; `connectionId`; immutable `memberKey`; display name; verified Azure identity ID/descriptor; enabled/effective dates; calendar ID; schedule profile; `version`. Unique `(connectionId, memberKey)` and unique verified identity within the configured project unless an explicit reviewed alias rule allows otherwise. |
| `identity_aliases` | `id`; `memberId`; alias type/value/normalized value; verified status and actor/time; effective interval. Unique normalized identity within connection/type; unresolved collisions block writes. |
| `task_series` | `id`; `connectionId`; work-item type; title/date mapping; source selection; field and relation allowlists; revision. Source IDs must be in the same project and owner/series scope. |
| `calendars` / `calendar_exceptions` | Calendar has connection, timezone, work weekdays, region, effective dates, and version. Exception has calendar/member scope, type (`holiday|leave|availability`), inclusive date range, optional planned hours, actor/time, and a reason code. Do not collect free-text leave reasons. |
| `plans` | `id`; `connectionId`; `kind`; server-derived actor; exact scope; configuration/capability/calendar/policy versions; snapshot time and completeness; canonical hash; created/expiry times; status. Immutable once returned. |
| `plan_actions` | `id`; `planId`; canonical daily key; member/series/work date; optional source/target WorkItem IDs and revisions; sanitized before/after diff; ready/blocked/skipped/unknown status; reason codes. Unique `(planId, actionId)` and one action per canonical create key. |
| `runs` / `run_actions` | Run has `id`, `planId/hash`, actor, trigger, idempotency key, optional occurrence ID, aggregate status, created/started/finished times. RunAction has action ID, single remote dispatch intent, provider request/remote ID, separate remote/verification/audit statuses, timestamps, and safe error code. Unique `(actorId, connectionId, idempotencyKey)` and one mutation intent per selected action. Reconciliation observations are append-only and do not increment mutation attempts. |
| `run_events` / `audit_events` | Monotonic run event sequence; event ID, run/action/connection/actor references, UTC time, type, sanitized payload. Audit events additionally record configuration version, reason, and before/after digest for privileged configuration or maintenance changes. Corrections append new events; application append-only behavior is not a claim of host-admin tamper-proofing. |
| `automation_policies` / `policy_consents` | Policy ID, connection, action kind, version, exact member scope, timezone/schedule, effective interval, max actions, allow/deny references, enabled/paused status, approver. Member consent is a separate versioned record per action kind. Missing consent/policy is deny. |
| `occurrences` | ID, policy ID/version, local work date, scheduled UTC instant, status, attempt, optional run ID, timestamps. Unique `(policyId, policyVersion, localWorkDate, jobKind)`; an uncertain occurrence cannot dispatch again. |
| `notification_channels` / `notification_deliveries` | Channel references an `integration_credentials` row, destination allowlist, approved recipients/event types, enabled/version. Delivery stores event/run reference, minimized payload hash, attempt/status/retry time and provider receipt; never copies credential values. |
| `telemetry_snapshots` | Owned by the separate read-only analytics store; source project, sync run, snapshot time, completeness and normalized records. No foreign key or write path makes it an operational task authority. |

Data types are consistent across SQLite/PostgreSQL adapters: product IDs are UUIDs (`TEXT` in SQLite, native `UUID` in PostgreSQL); provider IDs are positive integers; dates are ISO date-only strings/SQL `DATE`; instants are UTC RFC 3339/SQL timestamp-with-time-zone; booleans are logical booleans; enums are constrained strings; JSON is schema-validated and canonically serialized. `Hours` is represented in storage as integer hundredths-of-an-hour (0-2400) to avoid floating-point drift, with exact conversion at the API boundary. No database table, log, plan, run, audit event, export, or API response contains provider secret values; the approved OS credential store is the sole secret authority. Do not store a full unredacted provider response or free-text leave reason.

Required indexes/uniqueness: canonical create key `(connectionId, projectId, memberId, seriesId, workDate)`; plan hash/action ID; run idempotency key; occurrence key; normalized identity alias within connection/type; `(runId, sequence)`; and `(connectionId, version)` for mutable configuration. Foreign keys are enabled. Schema migration has a version ledger, backup/restore proof, and a dry-run/import manifest; cross-store dual writes are forbidden.
