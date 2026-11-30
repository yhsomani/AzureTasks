# AzureTasks Project System Map

This map is derived from [SSOT.md](./SSOT.md), [CURRENT_STATE_AUDIT.md](./CURRENT_STATE_AUDIT.md), and [PROJECT_GAP_REGISTER.md](./PROJECT_GAP_REGISTER.md). It is not a second product specification. `Existing`, `Partial`, `Target-only`, `Missing`, `Proposed`, and `Blocked` describe evidence/capability states; issue IDs point to the canonical register.

## 1. Comprehensive project mind map

```mermaid
mindmap
  root((3in1 Task Studio / AzureTasks))
    Product vision
      Trustworthy daily task planning
      Safe reviewed Azure mutations
      Explain what actually happened
      Not attendance or productivity scoring
      Honest unknown / partial / stale states
    Personas and decisions
      Existing source identity paths
        OIDC / Entra
        Basic operator / viewer
        Local fallback session
      Target-only persona
        Local Operator
        DEC-011 blocked shared or hosted branch
      Missing currently
        Verified cross-tenant identity
        Per-action actor attribution
    Business domains
      Setup and connections
        Azure connection
        GitHub connection target-only
        Credential reference target-only
        Project and tenant scope DEC-007 blocked
        Readiness validation
      Overview and coverage
        Scope completeness
        Identity match coverage
        Calendar and capacity
        Coverage summary
      Daily work
        My work
        PR and deliverable evidence
        Ad-hoc task entry
        Activate
        Close at end of day
        Live logs
      Team planning
        People and scope
        Calendar
        Immutable preview
        Plan review
        Execute
      Delivery intelligence
        Azure projects
        Builds and pipelines
        Releases and tests
        Teams
        Unassigned work
        Task Explorer partial
        Effort and Coverage missing
      Notifications target-only
        Channel credentials
        Delivery status
        Retry policy
        Audit and privacy
      AI Decision Support target-only
        Read-only suggestion
        Human confirmation
        No autonomous Azure mutation
      Governance
        Scheduler
        Policy and consent
        Audit journal
        Repair
        Settings
      Gaps
        GAP-007 token execution unreachable
        GAP-013 duplicated mutation entry points
        GAP-014 policy authority split
    Journeys
      J01 Setup
      J02 Inspect coverage
      J03 Planned creation
      J04 One-off creation
      J05 Activate/close
      J06 Team
      J07 Calendar
      J08 Automation
      J09 Recovery
      J10 Reporting
      J11 Settings
      J12 Notifications
      J13 CLI
      J14 Maintenance
      Cross-cutting state
        Blocked before dispatch
        Accepted and verified
        Accepted and unverified
        Uncertain and reconciliation
        Duplicate and reload
    Frontend
      Existing SPA
        React 19
        TypeScript
        Vite
        Hash navigation
      Workspaces
        DailyWorkflowWorkspace
        TeamPlanningWorkspace
        AzureIntelligenceWorkspace
        GovernanceWorkspace
      Shared UI
        AppShell
        Navigation and Header
        Modal
        Toast
        Card and Badge
        Error boundary
      Hooks
        Daily workflow
        Team planning
        Governance
        Azure data
        Session
        SSE log stream
      Missing or partial
        Canonical clean-path routing GAP-041
        Dedicated false routes GAP-042
        Exact plan review GAP-051
        Reliable session state GAP-039
        Full a11y focus model GAP-052
        Honest partial data state GAP-053
    Backend
      Domain
        Person and identity
        Date and calendar
        Task plan
        Policy engine
        Port interfaces
      Application use cases
        Plan and create
        Execute stored plan
        Activate and close
        Repair relations
        Azure read models
      Infrastructure
        Azure DevOps
        GitHub
        SQLite and PostgreSQL
        File and relational repositories
        Scheduler
        Notification adapters target-only
        Logging telemetry health partial
      Presentation
        Express 5 API
        SSE logs and metrics
        Static SPA
        CLI and worker entry points
      Composition
        Partial dependency wiring GAP-007
        Mixed file relational authority GAP-019
        Serve and bootstrap coupled GAP-063
    Mutation workflow
      Plan
        Server-owned actions target-only
        Signed token existing
      Review
        Exact action rows missing GAP-051
        Confirmation not enforced GAP-009
      Run
        Atomic claim missing GAP-008
        Durable intent missing GAP-011
        Per-action state missing
      Dispatch
        Azure DevOps writes existing
        Revision checks partial existing
      Verify
        Independent readback partial existing
        Full field verification missing GAP-016
      Reconcile
        Repair exists partial
        1000 entry bound GAP-028
        Uncertain state not durable
      Audit
        Journal and closure audit existing
        Durable dual authority missing GAP-011 GAP-019
    APIs and integrations
      HTTP
        Plan create execute routes
        Ad-hoc activate close repair routes
        Config people calendar policy
        Scheduler and health readiness
        Azure read-only intelligence
        Inconsistent envelopes GAP-012 GAP-077
      CLI and scripts
        Migration and worker
        Azure export
        Backup and restore
        Verification scripts
        Dry run false GAP-032
      Providers
        Azure DevOps reads and writes
        GitHub evidence read
        Notification providers target-only
      Security
        Origin and nonce GAP-034
        OIDC tenant role GAP-035
        Ad-hoc authorization GAP-033
    Data model
      Operational store
        Organization Department Team
        Azure project
        Canonical identity and aliases
        Members and calendar
        Plan token
        Journal entry
        Closure rule and audit
        Locks settings sync metadata
      Missing target entities
        Connection and credential reference ownership
        Plan and plan action
        Run and run action
        Durable occurrence
        Event outbox
        Notification delivery
      Separate intelligence store
        Projects and teams
        Work items revisions
        Repositories PRs
        Pipelines builds releases tests wikis
        Export control metadata
      Integrity gaps
        Tenant ownership GAP-024
        Destructive replacement GAP-021
        Non-transactional aggregate GAP-023
        Migration ledger GAP-025
        Provider-qualified export keys GAP-030
    Security and privacy
      Existing
        Entra OIDC support
        Basic token middleware
        Tenant guard partial
        CORS and origin checks
        Secret manager abstractions
        Audit journal
      Gaps
        Auth audience tenant role GAP-035 GAP-036
        Origin DNS rebinding GAP-034
        Session fail-open UI GAP-039
        External URL GAP-040
        Cross-member ad-hoc task GAP-033
      Decisions blocked
        DEC-002 credential custody
        DEC-007 scope topology
        DEC-011 access model
        DEC-012 privacy and support
    Quality assurance
      Existing test breadth
        Unit integration adversarial
        Playwright E2E
        Acceptance harness
        Schema identity work-item tests
        Backup state tests
      Critical test defects
        Real private state GAP-058
        Real state Playwright GAP-059
        CI false signal GAP-060
        Vacuous acceptance GAP-061
      Required packages
        Static type and lint
        Isolated synthetic tests
        Fault crash concurrency
        Multi-tenant and DB upgrades
        Browser accessibility
        Clean CI discovery
    Operations
      Existing
        Docker and Helm assets
        Scheduler and worker
        Health metrics tracing
        Backup scripts
        CI workflow
      Gaps
        Multi-replica SQLite GAP-027
        Scheduler run durability GAP-062
        Read-only bootstrap mutation GAP-063
        Incomplete restoration GAP-027
        False readiness GAP-045 GAP-064
      Blocked approvals
        Deployment profile
        Database platform
        Backup and recovery objectives
        Monitoring and support ownership
    AI engineering environment
      EGM
        Elephant persistent context
        8 fresh-reviewer skills
        Drift and bootstrap
        Packager gap GAP-068
        8 isolated reviewers not 10 GAP-072
      ECC
        255 skills
        72 canonical agents
        20 prompts
        Generated projections
        Hooks disabled GAP-065
      Gravitas
        Contracts validators CLI
        Manual policy use only currently
        No host enforcement GAP-066
        Template schema invalid GAP-067
      Documentation
        Current claims drift GAP-071
        Verifier mutates state GAP-069
        Bootstrap floating supply chain GAP-070
    Improvement packages
      PKG-01 safe mutation core
      PKG-02 data migration authority
      PKG-03 trust boundary
      PKG-04 truthful UI workflows
      PKG-05 test CI isolation
      PKG-06 automation operations
      PKG-07 agent environment integrity
      PKG-08 documentation authority
```

## 2. System architecture and trust boundaries

```mermaid
flowchart LR
  U[Operator browser] -->|SPA and hash URL| WEB[React workspaces]
  CLI[CLI and maintenance scripts] --> APP
  WEB -->|/api JSON and SSE| API[Express middleware and routes]
  SCHED[Scheduler and worker] --> APP

  subgraph TRUST[Application trust boundary]
    API -->|auth, origin, role, scope| APP[Application use cases]
    APP --> DOM[Pure domain rules and policies]
    APP --> RUN[Target: durable plan/run/action engine]
    APP --> PORTS[Domain ports]
  end

  PORTS --> AZ[Azure DevOps adapter]
  PORTS --> GH[GitHub read adapter]
  PORTS --> DB[Operational relational store]
  PORTS --> FILE[Legacy file repositories]
  PORTS --> TELE[Analytics/export SQLite]
  PORTS --> OBS[Logs metrics tracing]
  PORTS --> VAULT[OS credential vault - target]

  RUN -. Proposed convergence .-> MUT[Plan → claim → intent → dispatch → verify → reconcile]
  DB -. GAP-019 divergent authority .-> FILE
  FILE -. same divergence .-> DB
  AZ -->|fresh readback| RUN

  AZC[Azure tenant / provider boundary] --- AZ
  GHC[GitHub provider boundary] --- GH
  OSC[Local OS / credential boundary] --- VAULT
  EXT[Attacker-controlled web origin] -. GAP-034 DNS rebinding .-> API
```

## 3. Actual versus target data model

```mermaid
erDiagram
  ORGANIZATION ||--o{ DEPARTMENT : contains
  DEPARTMENT ||--o{ TEAM : contains
  AZURE_PROJECT ||--o{ TEAM : maps
  TEAM ||--o{ TEAM_MEMBER : has
  CANONICAL_IDENTITY ||--o{ TEAM_MEMBER : joins
  CANONICAL_IDENTITY ||--o{ IDENTITY_ALIAS : has
  AZURE_PROJECT ||--o{ WORK_ITEM : owns
  WORK_ITEM ||--o{ WORK_ITEM_REVISION : has
  TEAM ||--o{ WORK_CALENDAR : owns
  WORK_CALENDAR ||--o{ CALENDAR_EXCEPTION : contains
  CANONICAL_IDENTITY o|--o{ CALENDAR_EXCEPTION : assignee
  TEAM ||--o{ AUTO_CLOSURE_RULE : owns
  AUTO_CLOSURE_RULE o|--o{ AUTO_CLOSURE_AUDIT : produces
  PLAN_TOKEN o|--o| CANONICAL_IDENTITY : operator
  JOURNAL_ENTRY o{--o| TEAM : optional_team
  JOURNAL_ENTRY o{--o| AZURE_PROJECT : optional_project
  AZURE_PROJECT ||--o{ SYNC_METADATA : tracks
  PROPOSED_LOCAL_INSTALLATION_DEC007_011 ||--|| PROPOSED_LOCAL_ORGANIZATION : conditional_v1_boundary
  PROPOSED_LOCAL_ORGANIZATION ||--|| TARGET_CONNECTION : conditional_single_connection
  TARGET_CONNECTION ||--o{ TARGET_MEMBER : owns_roster
  TARGET_MEMBER ||--o{ TARGET_MEMBER_IDENTITY_ALIAS : owns_aliases
  TARGET_CONNECTION ||--o{ TARGET_CALENDAR : owns_calendar
  TARGET_CALENDAR ||--o{ TARGET_MEMBER_CALENDAR_EXCEPTION : exception_scope
  TARGET_MEMBER o|--o{ TARGET_MEMBER_CALENDAR_EXCEPTION : optional_member_scope
  TARGET_CONNECTION ||--o{ TARGET_CREDENTIAL_REFERENCE : owns
  TARGET_CREDENTIAL_REFERENCE }o--|| TARGET_OS_CREDENTIAL_VAULT : references_one_vault_authority
  TARGET_CONNECTION ||--|| TARGET_AZURE_PROJECT : v1_single_project_scope
  TARGET_CONNECTION ||--o{ TARGET_PROJECT_CAPABILITY_SNAPSHOT : snapshots_revisions
  TARGET_CONNECTION ||--o{ TARGET_TASK_SERIES : owns_series
  TARGET_CONNECTION ||--o{ TARGET_POLICY_CONSENT : scopes_consent
  TARGET_MEMBER ||--o{ TARGET_POLICY_CONSENT : owns_action_consent
  TARGET_CONNECTION ||--o{ TARGET_NOTIFICATION_CHANNEL : owns_channels
  TARGET_TASK_SERIES ||--o{ TARGET_PLAN_ACTION : mandatory_series_source
  TARGET_MEMBER ||--o{ TARGET_PLAN_ACTION : targets
  TARGET_PLAN_ACTION ||--o| TARGET_RUN_ACTION : materializes_at_most_once
  TARGET_CONNECTION ||--o{ TARGET_PLAN : scopes
  TARGET_PLAN ||--o{ TARGET_PLAN_ACTION : contains
  TARGET_PLAN ||--o{ TARGET_RUN : executes_many
  TARGET_RUN ||--o{ TARGET_RUN_ACTION : contains
  TARGET_AUTOMATION_POLICY_VERSION ||--o{ TARGET_POLICY_OCCURRENCE : schedules
  TARGET_POLICY_OCCURRENCE o|--o| TARGET_RUN : scheduled_at_most_one
  TARGET_RUN_ACTION ||--o{ TARGET_RUN_EVENT : emits
  TARGET_RUN_EVENT o|--o| TARGET_OUTBOX_EVENT : publishes_once
  TARGET_RUN_EVENT o|--o{ TARGET_AUDIT_EVENT : optional_run_source
  TARGET_RUN_ACTION ||--o{ TARGET_RECONCILIATION_OBSERVATION : appends_observations
  TARGET_NOTIFICATION_DELIVERY o|--|| TARGET_OUTBOX_EVENT : delivery_attempt
  TARGET_ANALYTICS_SYNC_RUN ||--o{ TARGET_TELEMETRY_SNAPSHOT : publishes_generation
  TARGET_AZURE_SOURCE_PROJECT ||--o{ TARGET_TELEMETRY_SNAPSHOT : scopes_read_only_snapshot
  TARGET_TELEMETRY_SNAPSHOT ||--o{ TARGET_TELEMETRY_RESOURCE : contains
```

**Actual evidence:** the upper operational graph through `SYNC_METADATA` exists in source. **Target-only:** every entity prefixed `TARGET_` represents proposed authority from the SSOT: connection/credential and OS vault references, member/capability/calendar/consent/channel records, task series, plan/action, run/action/event, automation policy/occurrence, canonical audit, outbox, notification delivery, append-only reconciliation observations, and a separately owned read-only analytics sync/snapshot store. Unprefixed entities are observed/current evidence. Standalone target audit events are supported; they need not originate from a run event. The `PROPOSED_LOCAL_*` chain is a proposal conditional on DEC-007 and DEC-011: one installation, one organization, one connection, and one Azure project. It is not approved target fact. A shared/hosted or multi-connection decision requires a different ERD and topology. Some source concepts exist with different names, but they are not one enforced graph. Tenant/connection ownership and revisioned relationships are absent or incomplete (GAP-024/025).

## 4. Target-only critical reviewed-mutation workflow

The following is the proposed converged design derived from the SSOT and gaps. It is **not** a claim that the current code implements the durable run/action path.

```mermaid
sequenceDiagram
  actor User
  participant UI as React UI
  participant API as Express API
  participant Plan as Plan use case
  participant Run as Durable run engine
  participant Azure as Azure DevOps
  participant DB as Operational DB
  participant Verify as Readback/Reconciliation

  User->>UI: Select scope, date, members, action
  UI->>API: Request plan
  API->>Plan: Validate complete selected set
  Plan->>DB: Persist versioned plan + hash
  Plan-->>UI: Exact rows, hash, expiry, blockers
  Note over UI: GAP-051: exact row review is incomplete
  User->>UI: Confirm exact plan
  UI->>API: POST /api/v2/runs with Idempotency-Key + X-Local-CSRF headers
  Note right of UI: DEC-011 local profile: canonical Host/Origin + Sec-Fetch-Site same-origin + valid X-Local-CSRF nonce; shared/hosted requires its separate approved auth/CSRF contract
  Note right of UI: body {planId, planHash, actionIds, confirmation:{accepted:true, planHash}}
  API->>Run: Validate UUID key, exact hash/action membership, expiry, revisions, and explicit confirmation
  Note over Run: GAP-009: confirmation is not enforced
  Run->>DB: Atomic unused to executing claim
  Note over Run: GAP-008/010: claim/lease are not robust
  Run->>DB: Persist intent before dispatch
  DB-->>Run: Intent durable
  Run->>Azure: PATCH/create exact action with revision test
  Azure-->>Run: Accepted or timeout
  Run->>DB: Record accepted/uncertain
  Run->>Verify: Fresh complete-field readback
  Verify->>Azure: GET expected object/relations
  Verify-->>Run: Verified or uncertain
  Run->>DB: Record verification status independently
  Run->>DB: Persist required audit event and record audit status
  Note over Run,DB: Audit failure does not change accepted/verified provider state or trigger replay
  Run-->>UI: Remote outcome + verification + audit
  Note over UI,DB: Retry returns the same run and never blindly replays
```

## 5. Current unsafe mutation failure path

```mermaid
flowchart TD
  A[Token or lifecycle request] --> B{Plan consumer wired?}
  B -->|No - GAP-007| X[500 or legacy recomputation]
  B -->|Yes| C[Check token state outside atomic claim]
  C --> D[Acquire process or distributed lock]
  D --> E{Lock real and unexpired?}
  E -->|No or expired GAP-010| F[Concurrent ownership possible]
  E -->|Yes| G[Dispatch Azure operation]
  G --> H{Azure accepted?}
  H -->|No| I[Error]
  H -->|Yes / timeout ambiguous| J[Readback and journal later]
  J --> K{Verification and audit both succeed?}
  K -->|No GAP-011| L[May still report accepted/success]
  K -->|Yes| M[Mark token executed last]
  D -. process interruption .-> N[Before durable terminal claim]
  G -. provider timeout .-> N
  J -. restart .-> N
  L -. retry after audit failure .-> N
  N --> O[Reusable token GAP-008]
```

## 6. Module dependencies and authority owners

Nodes describe required module boundaries; nodes marked `target-only`, `partial`, or `future` are not existing implementation claims. `composition`, `presentation`, `use-case orchestration`, adapters, and legacy/relational/analytics stores are existing; the durable execution, capability, vault, notification, outbox, audit, and AI boundaries remain partial or target-only as labeled in the gap register.

```mermaid
flowchart TB
  P[presentation API and web] --> A[application use-case orchestration]
  CLI[CLI and worker] --> A
  SCH[scheduler] --> A
  A --> CONN[connections and capability snapshots target-only]
  A --> CRED[credential references and vault target-only]
  A --> ROSTER[roster, identity, scope partial]
  A --> CAL[calendar and capacity partial]
  A --> PLANMOD[planning and immutable action review partial]
  A --> RUNMOD[durable execution and reconciliation target-only]
  A --> LIFEMOD[lifecycle activation and closure existing partial]
  A --> REPAIRMOD[relation repair existing partial]
  A --> DELIVERY[read-only delivery intelligence existing partial]
  A --> AUTO[automation policy and occurrences partial]
  A --> EVIDREAD[read-only provider evidence partial]
  A --> AUDIT[local append-only audit authority target-only]
  A --> NOTIFY[notification channels and delivery target-only]
  A --> OBS[observability and support export partial]
  A --> LOCALDB[local DB bootstrap and migration existing partial]
  A --> MAINT[backup, restore, and maintenance partial]
  A --> AIMOD[optional read-only AI decision support target-only]
  A --> D[domain services and value objects]
  CONN --> PORTS[domain repository and integration ports]
  CRED --> PORTS
  ROSTER --> PORTS
  CAL --> PORTS
  PLANMOD --> PORTS
  RUNMOD --> PORTS
  LIFEMOD --> PORTS
  REPAIRMOD --> PORTS
  DELIVERY --> PORTS
  AUTO --> PORTS
  EVIDREAD --> PORTS
  AUDIT --> PORTS
  NOTIFY --> PORTS
  OBS --> PORTS
  LOCALDB --> PORTS
  MAINT --> PORTS
  AIMOD --> PORTS
  PORTS --> INF[infrastructure adapters]
  INF --> AZ[Azure]
  INF --> GH[GitHub]
  INF --> SQL[SQLite / PostgreSQL]
  INF --> LEG[legacy file state]
  INF --> TEL[analytics DB]
  COMP[composition container/index] --> P
  COMP --> A
  COMP --> INF

  SSOT[SSOT: target authority] -. constrains .-> P
  SSOT -. constrains .-> A
  SSOT -. constrains .-> D
  SSOT -. constrains .-> INF
  SSOT --> MAP[This derived map]
  GAPS[Gap register: evidence authority] --> MAP
  CODE[Current source/config evidence] --> GAPS
```

## 7. API and integration state contract target

### Per-action `actionStatus`

```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> blocked: complete-batch precondition fails
  queued --> skipped: explicit no-op before dispatch
  queued --> cancelled: cancellation before dispatch
  queued --> intent_committed: durable action intent
  intent_committed --> cancelled: remaining undispatched action only
  intent_committed --> dispatching: atomic claim
  dispatching --> accepted: provider proves acceptance
  dispatching --> accepted_unverified: accepted, verification incomplete
  dispatching --> rejected: provider proves rejection/no success
  dispatching --> uncertain: response lost or timeout after possible acceptance
  accepted --> verified: complete fresh readback
  accepted_unverified --> verified: later complete readback
  uncertain --> verified: read-only reconciliation proves intended state
  verified --> [*]
  rejected --> [*]
  blocked --> [*]
  skipped --> [*]
  cancelled --> [*]
```

### Independent outcome dimensions

```mermaid
flowchart LR
  subgraph Record[Same selected action record]
    A[actionStatus]:::dimension
    R[remoteOutcome]:::dimension
    V[verificationStatus]:::dimension
    AUD[auditStatus]:::dimension
  end
  classDef dimension fill:#eef4ff,stroke:#315e9a,color:#15233a
  A --- AE[queued intent_committed dispatching accepted verified accepted_unverified uncertain rejected blocked skipped cancelled]
  R --- RE[not_dispatched rejected accepted unknown]
  V --- VE[not_started pending verified mismatch unavailable]
  AUD --- ADE[pending durable failed]
```

These dimensions are independent, not a single serial state. Exact values above match the wire enums in `SSOT.md §32.11` and must not be reduced to a boolean. Narrative terms elsewhere in the SSOT, such as “reconciliation_required,” “rejected_before_commit,” “cancelled_before_dispatch,” or “failed-before-write,” are explanatory conditions—not alternate API enum values. A provider can be `accepted` while verification is `pending` and audit is `failed`.

### Run aggregate status

```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> cancelled: every action cancelled before dispatch
  queued --> running: at least one action starts
  running --> needs_reconciliation: any remoteOutcome unknown
  running --> succeeded: every selected mutation verified or explicit no-op and audit durable
  running --> partial: at least one success/acceptance but not succeeded
  running --> failed: no selected action succeeded/was accepted and none unknown
  needs_reconciliation --> partial: unknown resolves without full success
  needs_reconciliation --> succeeded: unknown resolves and all criteria pass
  needs_reconciliation --> failed: unknown resolves as no success
  partial --> needs_reconciliation: accepted action remains unknown on later observation
  partial --> succeeded: remaining accepted-unverified action verifies and audit is durable
  partial --> [*]: snapshot remains partial when no more active reconciliation exists
  succeeded --> [*]
  failed --> [*]
  cancelled --> [*]
```

Cancellation is action-scoped before dispatch. A run is `cancelled` only when **all** selected actions were cancelled before dispatch; otherwise accepted/in-flight actions continue and the aggregate is `partial`, `needs_reconciliation`, `running`, or `succeeded` according to the independent action evidence; `uncertain` is an action status, not a run status.

## 8. Documentation authority and evidence relationships

```mermaid
flowchart LR
  SSOT[SSOT: normative target] --> REGISTER[Gap register: evidence and packages]
  CODE[Current source and config] --> REGISTER
  TESTS[Current tests and config] --> REGISTER
  EGM[Fresh EGM findings] --> REGISTER
  SECURITY[Independent security review] --> REGISTER
  REGISTER --> AUDIT[Current-state audit summary]
  REGISTER --> READY[Validation and readiness]
  REGISTER --> MAP[Derived system map]
  ARCHIVE[Archive: historical only] --> REGISTER
  READY --> DEC[Owner decision record for applicable DEC]
  DEC --> SSOT_AMEND[Versioned SSOT amendment or explicit approved exception]
  SSOT_AMEND --> SSOT
  SSOT --> GATE[Approved package and phase gate]
  READY --> GATE
  GATE --> IMPL[Separate implementation plan]
  IMPL --> EVIDENCE[Exact SHA and post-change validators]
  EVIDENCE --> REGISTER
```

## 9. Architectural alternatives and why they remain decisions

- **One relational operational store vs dual file+DB:** current evidence favors one transactional authority because dual writers can diverge; a dual mirror is only viable through an outbox and explicit reconciliation. DEC-003 selects the final platform/profile.
- **Local OS vault vs database-held encrypted secrets:** the SSOT recommends vault references because recovery and UI/export boundaries stay simpler. Database-held envelope encryption is an alternative only with a separately approved key service, rotation, backup, recovery, and threat model.
- **One durable plan/run engine vs separate mutation use cases:** convergence reduces scope drift, replay, and inconsistent UX. Separate engines are viable only if every entry point implements the same immutable action contract and durable state machine, which is more costly to verify.
- **Shared-hosted access vs local loopback:** local-only reduces identity/tenant/deployment complexity but is not approved. Shared access requires a complete personas/session/tenant/privacy/operations design rather than a configuration flag.
- **Derived SVG/generated diagrams vs Mermaid source:** Mermaid remains the primary maintainable source; generated images are optional outputs, not an extra authority.

## 10. End-to-end limitations and future capabilities

- **Known limitations:** open DEC-002/003/007/011/012; unsafe/default test state; no durable run/action graph; separate policy and persistence authorities; incomplete shared-mode contract; no command/build/browser evidence in this audit.
- **Future capabilities after approval:** OS credential vault, connection/tenant ownership, shared-hosted branch if selected, durable reconciliation engine, notification credentials/delivery, complete reporting/export, deployment/storage topology, production telemetry/alerts, and measured performance optimization.
- **Cross-module dependency rule:** no implementation package may change mutation behavior, schemas, frontend state, or operational automation in isolation. Every package must update its API/domain/data/test/document projection as one traceable invariant.
