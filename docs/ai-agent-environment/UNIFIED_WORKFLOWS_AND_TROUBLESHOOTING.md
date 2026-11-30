# Unified Workflows, Practical Usage Handbook & Maintenance Guide

| Field | Value |
|---|---|
| Document status | Operational 16-scenario handbook & Phase 9 maintenance reference for the 3-repository AI-agent ecosystem |
| Reviewed | 2026-11-29 |
| Authority | **Non-normative developer-environment reference.** [`docs/SSOT.md`](../SSOT.md) governs target product behavior and [`docs/README.md`](../README.md) governs the implementation phase boundary. |
| Pinned 3-repo stack | **Everything Claude Code (ECC)** `v2.2.3` (`4adeee6732a1`, MIT) + **Google Elephant Goldfish Model (EGM)** `v0.1.1` (`46933754e63c`, Apache-2.0) + **Gravitas** `v4.0.0` (`e0d22cd4f763`, MIT — Research Preview) |
| Audited footprint | `265` skills, `85` Copilot agents, `20` prompts, `86` Claude agents, `112` commands, `121` Copilot rules, `5` EGM standards, `5` Gravitas Draft-07 schemas, `1` MCP configuration, and `28` backed-up but **`0` active** Claude hook entries; see [PROJECT_GAP_REGISTER.md](../PROJECT_GAP_REGISTER.md) GAP-065–072 |

This handbook provides **16 concrete end-to-end engineering scenarios** unifying **Google EGM** (persistent-context *Elephant* authoring + zero-history *Goldfish* subagent verification + spec-to-code drift detection), **Gravitas** (zero-LLM ceremony sizing, dependency-ranked context packs, bounded task contracts, Read-Before-Write grounding, reproduction-first bugfixing, exact-retry circuit breaking, and SHA-256 hash-anchored validator ledgers), and **ECC** (blueprint planning, hexagonal TDD, multi-agent review, 6-phase quality gates, AgentShield/IOC security scanning, and local memory vault) tailored specifically to **`yhsomani/AzureTasks` (3in1 Task Studio)**, followed by the **Phase 9 Maintenance, Updates & Troubleshooting Runbook**.

### Companion References
- **Root Operating Contract**: [`AGENTS.md`](../../AGENTS.md)
- **AI Environment Overview**: [`README.md`](./README.md)
- **Skills & Agents Catalog**: [`SKILLS_AND_AGENTS_CATALOG.md`](./SKILLS_AND_AGENTS_CATALOG.md)
- **Commands, Prompts, MCP & Hooks**: [`COMMANDS_AND_HOOKS_REFERENCE.md`](./COMMANDS_AND_HOOKS_REFERENCE.md)
- **Elephant Goldfish Model Deep Dive**: [`ELEPHANT_GOLDFISH_GUIDE.md`](./ELEPHANT_GOLDFISH_GUIDE.md)
- **Gravitas Reliability Runtime Guide**: [`GRAVITAS_INTEGRATION_GUIDE.md`](./GRAVITAS_INTEGRATION_GUIDE.md)
- **Product Normatives & Implementation Maps**: [`docs/README.md`](../README.md), [`docs/SSOT.md`](../SSOT.md), [`docs/CURRENT_STATE_AUDIT.md`](../CURRENT_STATE_AUDIT.md), [`docs/VALIDATION_AND_READINESS.md`](../VALIDATION_AND_READINESS.md), [`docs/DEVELOPER_GUIDE.md`](../DEVELOPER_GUIDE.md), [`docs/SCRIPT_REFERENCE.md`](../SCRIPT_REFERENCE.md)

---

## Lifecycle Overview: How EGM, Gravitas, and ECC Compose in `AzureTasks`

```text
  [Open Product / Architecture Scope (REQ-*, J01-J14, S01-S13, DEC-001..DEC-014)]
          │
          ▼
  ┌───────────────────────────────────────────────────────────────────────────┐
  │ 1. PRE-CODE SPECIFICATION & ADVERSARIAL VERIFICATION (Google EGM)         │
  │    Elephant (persistent context) drafts specs in docs/egm-artifacts/      │
  │    Goldfish (fresh zero-history subagents) challenge across 5 stages      │
  │    Human resolves open DEC-* trade-offs & signs off docs/README.md gate   │
  └────────────────────────────────────┬──────────────────────────────────────┘
                                       │ (Explicit stakeholder sign-off)
                                       ▼
  ┌───────────────────────────────────────────────────────────────────────────┐
  │ 2. DETERMINISTIC CONTRACT, CEREMONY SIZING & GROUNDING (Gravitas v4.0.0)  │
  │    gravitas decide -> planning/context/verification depth (zero LLM)      │
  │    gravitas context + validators -> ranked context & project check plan   │
  │    contract.json -> allowed_write_scope, AC-001.., VAL-001.., Read-First  │
  └────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
  ┌───────────────────────────────────────────────────────────────────────────┐
  │ 3. BLUEPRINT PLANNING & HEXAGONAL TDD EXECUTION (Everything Claude Code)  │
  │    /plan + blueprint + plan-canvas -> dependency-ordered execution steps  │
  │    /tdd across new-app/src/: domain -> application -> infrastructure      │
  │                              -> presentation (api + web)                  │
  │    gravitas repro (before/after) & resolve-failure anti-loop guardrails   │
  └────────────────────────────────────┬──────────────────────────────────────┘
                                       ▼
  ┌───────────────────────────────────────────────────────────────────────────┐
  │ 4. TRIPLE-LAYER INDEPENDENT VERIFICATION & GOVERNANCE (Gravitas+ECC+EGM)  │
  │    Gravitas: gravitas validator + verify (SHA-256 chain + External Anchor)│
  │    ECC:      /code-review, /orch-review, santa-method, /quality-gate,     │
  │              agentshield scan, ecc security-ioc-scan                      │
  │    EGM:      Phase 4 isolated Goldfish diff review & /egm-drift-report    │
  └───────────────────────────────────────────────────────────────────────────┘
```

> **Non-Negotiable Phase Boundary Reminder ([`docs/README.md`](../README.md))**: Until product, architecture, security, operations, and QA reviewers approve [`docs/SSOT.md`](../SSOT.md) and the readiness gates in [`docs/VALIDATION_AND_READINESS.md`](../VALIDATION_AND_READINESS.md), read-only exploration, specification, review, security, documentation, and maintenance scenarios operate without touching product code, while scenarios that mutate `new-app/src/` (Scenarios 5, 6, 8, 10, 11) require explicit human phase-gate authorization tied to `REQ`/`W`/`DEC` IDs.

---

## Part 1 — Practical Usage Handbook (All 16 Engineering Scenarios)

### Scenario 1: Starting a New Project (or Bounded Subsystem)
**Pipeline**: `/egm-brainstorm` $\rightarrow$ `/egm-draft` $\rightarrow$ `/gravitas-contract` (`gravitas decide`) $\rightarrow$ `/plan` + `blueprint`

- **Goal**: Frame a greenfield subsystem or new bounded module (e.g., evaluating local vs OS-keychain credential custody options around `DEC-002`) from Heilmeier catechism through implementation-ready contract and multi-session blueprint.
- **Capabilities loaded**:
  - **Skills**: `.egm/skills/egm-brainstorm/SKILL.md`, `.egm/skills/egm-draft/SKILL.md`, `.gravitas-core/skills/gravitas/SKILL.md`, `.github/skills/blueprint/SKILL.md`, `.github/skills/orch-build-mvp/SKILL.md`
  - **Standards & Schemas**: `.egm/resources/document_standards/heilmeier-standard.md`, `feature-spec-standard.md`, `.gravitas-core/schemas/contract.json`
  - **Agents**: `egm-synthesizer` (or direct Goldfish dispatch), `planner`, `architect`
- **Executable Workflow**:
  1. **Concept Stress-Test (Copilot & Claude)**:
     ```text
     /egm-brainstorm Stress-test options for a credential custody module addressing DEC-002 in docs/SSOT.md. Write the Heilmeier concept brief to docs/egm-artifacts/dec-002-brief.md.
     ```
  2. **Implementation-Ready Specification (Copilot & Claude)**:
     ```text
     /egm-draft Author the module specification from docs/egm-artifacts/dec-002-brief.md into docs/egm-artifacts/dec-002-spec.md mapped to docs/SSOT.md REQ and E identifiers.
     ```
     *(Guardrail: `egm-draft` is design-only, asks strictly one question per turn, and never creates code in `new-app/src/`.)*
  3. **Zero-LLM Ceremony Sizing & Contract Scaffolding**:
     ```bash
     ./scripts/ai-env/gravitas decide --signals '{"dependent_files":true,"files":5,"security":true}'
     ```
     - **VS Code Copilot**: `/gravitas-contract` must create a schema-valid contract directly; the checked AzureTasks template is invalid (GAP-067).
     - **Claude Code**: `/gravitas-decide '{"dependent_files":true,"files":5,"security":true}'` (or `/project-init` / `/orch-build-mvp` for brand-new standalone repos).
  4. **Dependency-Ordered Blueprint**:
     - **Copilot / Claude**: `/plan Read .github/skills/blueprint/SKILL.md and generate docs/egm-artifacts/dec-002-blueprint.md.`

---

### Scenario 2: Understanding an Existing Codebase
**Pipeline**: `gravitas context` (`/gravitas-context`) $\rightarrow$ `codebase-onboarding` $\rightarrow$ `/egm-bootstrap` (`target_filename="EGM_CONTRACT.md"`)

- **Goal**: Rapidly build an accurate mental and machine-readable map of `new-app/` hexagonal layers (`domain/`, `application/`, `infrastructure/`, `presentation/`) without overflowing context or overwriting human READMEs.
- **Capabilities loaded**:
  - **Skills**: `.gravitas-core/skills/gravitas/SKILL.md` (`references/reconnaissance.md`), `.github/skills/codebase-onboarding/SKILL.md`, `.egm/skills/egm-bootstrap/SKILL.md`
  - **Agents**: `code-explorer`, `egm-bootstrap-orchestrator`
- **Executable Workflow**:
  1. **Ranked Dependency & Caller Context Pack (`gravitas context`)**:
     ```bash
     # Target-only, direct-dependency, or subsystem-wide ranked context for key entry points:
     ./scripts/ai-env/gravitas context --root new-app --changed src/index.ts src/container.ts src/presentation/api/routes.ts --depth dependency
     ```
     *(In Claude Code: `/gravitas-context` — note: pass `--root new-app --changed <files> --depth dependency` when invoking `./scripts/ai-env/gravitas context` directly.)*
  2. **Top-Down Architectural Onboarding *(explicit skill load — no single `/onboard` slash command)* **:
     - **VS Code Copilot / Claude Code**:
       ```text
       Read .github/skills/codebase-onboarding/SKILL.md with @code-explorer. Trace HTTP (AppServer), CLI (src/index.ts), scheduler (src/container.ts), and the 4 React workspaces in new-app/src/presentation/web/src/ against docs/DEVELOPER_GUIDE.md without reading new-app/.env or *.db*.
       ```
  3. **Bottom-Up Peanuts-and-Hay Contract Generation (`/egm-bootstrap`)**:
     - **VS Code Copilot / Claude Code**:
       ```text
       /egm-bootstrap Target new-app/src/domain and new-app/src/application/use-cases with target_filename="EGM_CONTRACT.md" under docs/egm-artifacts/contracts/. Skip node_modules, dist, .tools, playwright-report, and *.db*.
       ```

---

### Scenario 3: Conducting Comprehensive Project Audits
**Pipeline**: `repo-scan` $\rightarrow$ `gravitas validators` $\rightarrow$ `/egm-drift-report` $\rightarrow$ `production-audit`

- **Goal**: Audit `AzureTasks` end-to-end across repository structure, validator coverage, spec-to-code alignment (`docs/SSOT.md` vs `new-app/`), and operational readiness (`docs/CURRENT_STATE_AUDIT.md`).
- **Explicit invocation note**: Neither Copilot nor Claude defines a generic `/audit` slash command; combine `/egm-drift-report` (both harnesses) and `/gravitas-validators` (Claude) with explicit `repo-scan` / `production-audit` skill loading and CLI execution.
- **Capabilities loaded**:
  - **Skills**: `.github/skills/repo-scan/SKILL.md`, `.egm/skills/egm-drift-report/SKILL.md`, `.github/skills/production-audit/SKILL.md`, `.github/skills/workspace-surface-audit/SKILL.md`
  - **Agents**: `egm-codebase-details`, `egm-implementation-readiness`, `gravitas-impact-auditor`, `architect`
- **Executable Workflow**:
  1. **Discover Canonical Project Validators & Escalation Tiers (`gravitas validators`)**:
     ```bash
     ./scripts/ai-env/gravitas validators --root new-app --depth full
     ```
     *(Claude Code shortcut: `/gravitas-validators`.)*
  2. **Spec-vs-Implementation Drift Report (`/egm-drift-report`)**:
     ```text
     /egm-drift-report Audit new-app/src/presentation/api/routes.ts, new-app/src/index.ts, and new-app/src/application/use-cases/ against docs/SSOT.md and finding A02 in docs/CURRENT_STATE_AUDIT.md. Save to docs/egm-artifacts/full-drift-audit.md.
     ```
  3. **Surface & Operational Readiness Audit (`repo-scan` + `production-audit`)**:
     ```text
     Load .github/skills/repo-scan/SKILL.md and .github/skills/production-audit/SKILL.md with @gravitas-impact-auditor. Audit error handling, SQLite/state boundaries, Docker/Helm defaults, and open DEC-001..DEC-014 blockers in docs/VALIDATION_AND_READINESS.md.
     ```

---

### Scenario 4: Planning New Features
**Pipeline**: `/egm-brainstorm` $\rightarrow$ `/egm-draft` $\rightarrow$ `/egm-review` $\rightarrow$ `/egm-resolve` $\rightarrow$ `/gravitas-contract` $\rightarrow$ `/plan`

- **Goal**: Convert an `SSOT.md` requirement (`REQ-*`, `J01–J14`, `S01–S13`, `E-*`, `W-*`) into an adversarially reviewed spec, compile it into a bounded Gravitas task contract, and produce a file-level execution plan—without unilaterally deciding open `DEC-001..DEC-014` policy items.
- **Capabilities loaded**:
  - **Skills**: `.egm/skills/egm-brainstorm/SKILL.md`, `.egm/skills/egm-draft/SKILL.md`, `.egm/skills/egm-review/SKILL.md`, `.egm/skills/egm-resolve/SKILL.md`, `.gravitas-core/skills/gravitas/SKILL.md`, `.github/skills/plan-orchestrate/SKILL.md`, `.github/skills/plan-canvas/SKILL.md`
  - **Agents**: 8 EGM Goldfish reviewers (`egm-zoom-out`, `egm-inventive-catalyst`, `egm-comprehension`, `egm-design`, `egm-structural`, `egm-style`, `egm-implementation-readiness`, `egm-codebase-details`), `planner`, `code-architect`
- **Executable Workflow**:
  1. **Ideate & Draft Spec (`egm-brainstorm` $\rightarrow$ `egm-draft`)**:
     ```text
     /egm-draft Author docs/egm-artifacts/w-planner-confirm-spec.md for requiring confirm:true and stored planToken execution in POST /api/tasks/execute and serve composition (new-app/src/index.ts), preserving DEC-001..DEC-014.
     ```
  2. **5-Stage Isolated Goldfish Review & Resolution (`/egm-review` $\rightarrow$ `/egm-resolve`)**:
     ```text
     /egm-review Run the 5-stage isolated Goldfish review on docs/egm-artifacts/w-planner-confirm-spec.md with GoldfishContext=[docs/SSOT.md, docs/CURRENT_STATE_AUDIT.md, new-app/src/index.ts, new-app/src/presentation/api/routes.ts].
     ```
     Follow with `/egm-resolve` to close each stage finding one by one.
  3. **Compile Bounded Gravitas Task Contract (`/gravitas-contract`)**:
    - After approval, create `.gravitas/sessions/<id>/contract.json` directly against the canonical schema. The checked template is invalid and must not be copied.
    - Include exact write scope, criterion `statement` fields, `required_validators`, and a recorded approval.
    - Run `gravitas decide` only with the approved scope and validate the resulting contract before execution.
  4. **Step-by-Step Execution Plan & Canvas (`/plan` + `ecc-plan-canvas`)**:
     ```text
     /plan Generate docs/egm-artifacts/w-planner-confirm-plan.md ordered domain -> application -> infrastructure -> presentation -> tests.
     ```
     ```bash
     ./scripts/ai-env/ecc-plan-canvas docs/egm-artifacts/w-planner-confirm-plan.md
     ```

---

### Scenario 5: Implementing Features
**Pipeline**: *(Post phase-gate sign-off)* `gravitas` `allowed_write_scope` + Read-Before-Write $\rightarrow$ ECC `hexagonal-architecture` + `/tdd` $\rightarrow$ `/gravitas-verify`

- **Goal**: Execute an approved work package across `new-app/src/` with strict write-scope containment, content-hashed Read-Before-Write grounding, Red-Green-Refactor TDD, and tamper-evident owned validator proof.
- **Phase-gate status**: **REQUIRES EXPLICIT STAKEHOLDER PHASE-GATE APPROVAL (`docs/README.md`).**
- **Capabilities loaded**:
  - **Skills**: `.gravitas-core/skills/gravitas/SKILL.md`, `.github/skills/hexagonal-architecture/SKILL.md`, `.github/skills/tdd-workflow/SKILL.md`, `.github/skills/typescript-patterns/SKILL.md`, `.github/skills/backend-patterns/SKILL.md`, `.github/skills/react-patterns/SKILL.md`, `.github/skills/frontend-a11y/SKILL.md`, `.github/skills/orch-add-feature/SKILL.md`
  - **Agents**: `tdd-guide`, `architect`, `typescript-reviewer`, `react-reviewer`, `a11y-architect`, `gravitas-verifier`
- **Executable Workflow**:
  1. **Enforce Read-Before-Write & `allowed_write_scope`**:
     - Read every target file in full before editing (`new-app/src/domain/...`, `new-app/src/application/use-cases/...`, `new-app/src/infrastructure/...`, `new-app/src/presentation/api/routes.ts`, `new-app/src/container.ts`, `new-app/src/index.ts`, `new-app/src/presentation/web/src/...`). Never mutate outside `.gravitas/sessions/<id>/contract.json` `allowed_write_scope`.
  2. **Hexagonal Red-Green-Refactor (`/tdd` in Copilot; `/orch-add-feature` in Claude)**:
     - **Domain** (`new-app/src/domain/`) $\rightarrow$ pure entities/ports, zero framework imports (`npm --prefix new-app test -- tests/unit/`).
     - **Application** (`new-app/src/application/use-cases/`) $\rightarrow$ cover before-dispatch block, `accepted-verified`, `accepted-unverified`, uncertain/reconciliation, and duplicate-submission states.
     - **Infrastructure** (`new-app/src/infrastructure/`) $\rightarrow$ mocked/local adapters only (zero live Azure writes).
     - **Presentation API & Composition** (`routes.ts`, `container.ts`, `index.ts` across `serve`, CLI, scheduler + `scripts/rebuild-preview.mjs`).
     - **Presentation Web** (`types/index.ts`, `api/client.ts` GET-only cache awareness, hooks, 4 workspaces, `AppShell.tsx`, `Navigation.tsx`).
  3. **Record Owned Hash-Chained Validator Evidence & Verify (`/gravitas-verify`)**:
     ```bash
     SESSION=".gravitas/sessions/w-planner-confirm"
     # HARD PREREQUISITE: a separate schema validator and approval record passed for this exact session.
     # This fail-fast file check is not the validation itself.
     [ -f "$SESSION/contract.json" ] || exit 1
     # Run only commands admitted by the contract/command manifest.
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-001 --criterion-id AC-001 -- npm --prefix new-app run typecheck
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-002 --criterion-id AC-001 -- npm --prefix new-app run lint
     # Do not add package-wide npm test until GAP-058–060 are fixed; use fixture-safe focused tests.
     ./scripts/ai-env/gravitas verify --session-dir "$SESSION"
     ```
     *(In Copilot & Claude: invoke `/gravitas-verify` followed by `/quality-gate`.)*

---

### Scenario 6: Fixing Bugs
**Pipeline**: `gravitas repro --phase before` $\rightarrow$ `/egm-lite` + `orch-fix-defect` + `/build-fix` $\rightarrow$ `gravitas repro --phase after`

- **Goal**: Enforce Gravitas's **reproduction-first invariant** (prove the bug fails *before* editing and passes *after* editing, or record an explicit `UNVERIFIABLE` reason) combined with EGM blast-radius bounds and ECC minimal-diff repair.
- **Phase-gate status**: Diagnosis may read source, but `gravitas repro` executes a command and writes session ledger evidence. It is not a read-only/no-effect claim; adding tests or editing `new-app/src/` also requires explicit phase approval.
- **Capabilities loaded**:
  - **Skills**: `.gravitas-core/skills/gravitas/SKILL.md`, `.egm/skills/egm-lite/SKILL.md`, `.github/skills/orch-fix-defect/SKILL.md`, `.github/skills/error-handling/SKILL.md`
  - **Agents**: `gravitas-investigator`, `build-error-resolver`, `react-build-resolver`, `tdd-guide`
- **Executable Workflow**:
  1. **Record Pre-Fix Failing Reproduction (`gravitas repro --phase before`)**:
     ```bash
     # HARD PREREQUISITE: a human-approved, separately schema-validated
     # contract.json already exists for this exact session/command. Existence alone is not approval.
     [ -f .gravitas/sessions/bugfix-001/contract.json ] || exit 1
     ./scripts/ai-env/gravitas repro \
       --session-dir .gravitas/sessions/bugfix-001 \
       --criterion-id AC-001 \
       --reproducer-id REP-001 \
       --phase before \
       -- npm --prefix new-app test -- tests/integration/immutable-plan.test.ts
     ```
     *(If a bug depends on an external tenant environment that cannot be reproduced locally, record honesty explicitly rather than rationalizing: `./scripts/ai-env/gravitas repro --session-dir .gravitas/sessions/bugfix-001 --criterion-id AC-001 --unreproducible --reason "Requires authorized live Azure tenant"`.)*
  2. **Scope Entry Points & Apply Surgical Fix (`/egm-lite` + `orch-fix-defect` + `/build-fix`)**:
     - **Copilot**: `/egm-lite` $\rightarrow$ load `.github/skills/orch-fix-defect/SKILL.md` $\rightarrow$ `/build-fix` if `tsc`/Vite errors arise.
     - **Claude**: `/egm-lite` $\rightarrow$ `/orch-fix-defect` $\rightarrow$ `/build-fix`.
  3. **Record Post-Fix Passing Proof (`gravitas repro --phase after` + `gravitas verify`)**:
     ```bash
     ./scripts/ai-env/gravitas repro \
       --session-dir .gravitas/sessions/bugfix-001 \
       --criterion-id AC-001 \
       --reproducer-id REP-001 \
       --phase after \
       -- npm --prefix new-app test -- tests/integration/immutable-plan.test.ts
     ./scripts/ai-env/gravitas verify --session-dir .gravitas/sessions/bugfix-001
     ```

---

### Scenario 7: Debugging Complex Problems
**Pipeline**: `gravitas-investigator` $\rightarrow$ `silent-failure-hunter` $\rightarrow$ `gravitas resolve-failure` (anti-loop protocol) $\rightarrow$ `agent-introspection-debugging`

- **Goal**: Diagnose multi-layer race conditions, stale read caches (`api/client.ts` 10s GET cache), SQLite lock contention, or agent tool loops without blind trial-and-error retries.
- **Explicit invocation note**: Neither harness defines a `/debug` slash command; invoke `@gravitas-investigator` and `@silent-failure-hunter` directly with `.gravitas-core/skills/gravitas/references/recovery.md` and `.github/skills/agent-introspection-debugging/SKILL.md`.
- **Capabilities loaded**:
  - **Skills**: `.gravitas-core/skills/gravitas/SKILL.md` (`references/reasoning.md`, `references/recovery.md`), `.github/skills/agent-introspection-debugging/SKILL.md`, `.github/skills/error-handling/SKILL.md`
  - **Agents**: `gravitas-investigator`, `silent-failure-hunter`
- **Executable Workflow**:
  1. **Hypothesis-Driven Root-Cause Trace (`gravitas-investigator` + `silent-failure-hunter`)**:
     ```text
     Invoke @gravitas-investigator and @silent-failure-hunter with .gravitas-core/skills/gravitas/references/reasoning.md. Formulate falsifiable hypotheses across new-app/src/presentation/web/src/api/client.ts, hooks, routes.ts, and SQLite/journal adapters before proposing any edit.
     ```
     Pull ranked subsystem context via CLI:
     ```bash
     ./scripts/ai-env/gravitas context --root new-app --changed src/presentation/web/src/api/client.ts --depth subsystem
     ```
  2. **Anti-Loop Exact-Retry Circuit Breaker (`gravitas explain` + `gravitas resolve-failure`)**:
     - Under Gravitas's 4th invariant (**Never exact-retry a failure**), repeating an identical failed command/edit fingerprint (`16`-hex SHA-256 in `failures.jsonl`) is forbidden until root cause is recorded:
     ```bash
     # Inspect the explicitly approved session state, failures, and next actions:
     ./scripts/ai-env/gravitas explain --session-dir .gravitas/sessions/debug-001

     # Record root-cause diagnosis for an actual 16-hex fingerprint (example value only).
     FINGERPRINT="0123456789abcdef"
     ./scripts/ai-env/gravitas resolve-failure \
       --session-dir .gravitas/sessions/debug-001 \
       --fingerprint "$FINGERPRINT" \
       --reason "tsx watch does not bundle Vite static assets; must run npm run build before Playwright" \
       --file new-app/playwright.config.ts
     ```
  3. **Agent / Hook / Session Loop Introspection (`agent-introspection-debugging`)**:
     - If an agent session itself stalls on tool calls or hooks, load `.github/skills/agent-introspection-debugging/SKILL.md` and run `./scripts/ai-env/ecc loop-status`.

---

### Scenario 8: Refactoring Existing Code
**Pipeline**: `gravitas-impact-auditor` (`gravitas context --depth subsystem`) $\rightarrow$ `/egm-lite` $\rightarrow$ `/refactor` + `orch-refine-code` + `code-simplifier` $\rightarrow$ `gravitas validator`

- **Goal**: Restructure code cleanly (e.g., extracting domain policy out of `routes.ts` or decomposing files >800 lines / functions >50 lines) with mathematically verified caller safety and zero behavior change (post phase-gate approval).
- **Capabilities loaded**:
  - **Skills**: `.gravitas-core/skills/gravitas/SKILL.md`, `.egm/skills/egm-lite/SKILL.md`, `.github/skills/orch-refine-code/SKILL.md`, `.github/skills/plankton-code-quality/SKILL.md`, `.github/skills/hexagonal-architecture/SKILL.md`
  - **Agents**: `gravitas-impact-auditor`, `code-simplifier`, `refactor-cleaner`, `typescript-reviewer`
- **Executable Workflow**:
  1. **Map Subsystem Callers & Fan-Out (`gravitas-impact-auditor` + `gravitas context`)**:
     ```bash
     ./scripts/ai-env/gravitas context --root new-app --changed src/presentation/api/routes.ts src/container.ts --depth subsystem
     ./scripts/ai-env/gravitas validators --root new-app --depth impact --changed src/presentation/api/routes.ts
     ```
     Invoke `@gravitas-impact-auditor` + `/egm-lite` to lock wire contracts, CLI flags, and `SubViewId` routes.
  2. **Apply Behavior-Preserving Refactoring**:
     - **VS Code Copilot**: `/refactor Load .github/skills/orch-refine-code/SKILL.md with @code-simplifier and @refactor-cleaner on <target-files>.`
     - **Claude Code**: `/orch-refine-code` followed by `/refactor-clean`.
  3. **Post-Edit Owned Validator Proof**:
     ```bash
     # HARD PREREQUISITE: a separately validated and human-approved contract exists;
     # this existence check is only a fail-fast guard, not schema/approval proof.
     [ -f .gravitas/sessions/refactor-001/contract.json ] || exit 1
     ./scripts/ai-env/gravitas validator --session-dir .gravitas/sessions/refactor-001 --validator-id VAL-001 -- npm --prefix new-app run typecheck
     ./scripts/ai-env/gravitas validator --session-dir .gravitas/sessions/refactor-001 --validator-id VAL-002 -- npm --prefix new-app run lint
     # Add VAL-003 only after classifying it as a fixture-safe focused test command;
     # the package-wide default `npm test` is blocked by GAP-058.
     ./scripts/ai-env/gravitas verify --session-dir .gravitas/sessions/refactor-001
     ```

---

### Scenario 9: Reviewing Pull Requests
**Pipeline**: `/orch-review` & `/code-review` $\rightarrow$ `/review-pr` / `santa-method` $\rightarrow$ `gravitas-verifier` (`/gravitas-verify`) $\rightarrow$ EGM Phase 4 Isolated Goldfish Diff Review

- **Goal**: Conduct rigorous, multi-perspective PR verification combining specialist static analysis, dual-independent convergence, skeptic evidence falsification, and zero-history spec compliance.
- **Phase-gate status**: static review is read-only, but `/gravitas-verify` or validator-backed review may execute tests and write session evidence. Classify commands separately; do not describe the complete workflow as universally read-only.
- **Capabilities loaded**:
  - **Skills**: `.github/skills/santa-method/SKILL.md`, `.github/skills/conventional-commit-review/SKILL.md`, `.gravitas-core/skills/gravitas/references/verification.md`, `.egm/skills/egm-review/SKILL.md`
  - **Agents**: `code-reviewer`, `typescript-reviewer`, `react-reviewer`, `silent-failure-hunter`, `a11y-architect`, `commit-reviewer`, `gravitas-verifier`, EGM Goldfish (`egm-implementation-readiness`, `egm-codebase-details`, `egm-design`)
- **Executable Workflow**:
  1. **Parallel Specialist & PR Review**:
     - **VS Code Copilot**: `/orch-review` and `/code-review` (plus `Load .github/skills/santa-method/SKILL.md` for dual-pass review).
     - **Claude Code**: `/review-pr`, `/orch-review`, and `/santa-loop`.
  2. **Gravitas Independent Skeptic Falsification (`gravitas-verifier` + `/gravitas-verify`)**:
     ```text
     /gravitas-verify Invoke @gravitas-verifier on the PR diff. Attempt to falsify every AC-* completion claim, verify zero edits leaked outside allowed_write_scope, and confirm fresh post-write validator PASS evidence.
     ```
  3. **EGM Phase 4 Zero-History Goldfish Diff Review**:
     - Spawn fresh read-only Goldfish subagents (`egm-implementation-readiness`, `egm-codebase-details`) with **zero** author conversation history, supplying only `git --no-pager diff main...HEAD`, `docs/SSOT.md`, and `docs/CURRENT_STATE_AUDIT.md`.

---

### Scenario 10: Writing Automated Tests
**Pipeline**: `gravitas edge-cases` $\rightarrow$ `gravitas-test-adversary` $\rightarrow$ `/tdd` & `/test-coverage` $\rightarrow$ `react-testing` & `e2e-testing`

- **Goal**: Generate deterministic boundary inputs, design adversarial tests that break naive implementations, and achieve `>=80%` behavioral coverage across unit, React workspace, adversarial, E2E, and Playwright tiers.
- **Capabilities loaded**:
  - **Skills**: `.gravitas-core/skills/gravitas/SKILL.md`, `.github/skills/tdd-workflow/SKILL.md`, `.github/skills/react-testing/SKILL.md`, `.github/skills/e2e-testing/SKILL.md`
  - **Agents**: `gravitas-test-adversary`, `tdd-guide`, `e2e-runner`, `pr-test-analyzer`
- **Executable Workflow**:
  1. **Deterministic Boundary Variant Generation (`gravitas edge-cases`)**:
     ```bash
     ./scripts/ai-env/gravitas edge-cases --seeds '["planToken-abc", 0, 1, "2026-11-29T00:00:00Z"]'
     ```
     Generates empty/whitespace/unicode/length/numeric boundary variants with zero LLM tokens.
  2. **Adversarial & Mutation-State Test Design (`gravitas-test-adversary` + `/tdd`)**:
     ```text
     /tdd Invoke @gravitas-test-adversary and @tdd-guide using the gravitas edge-cases output. Write tests covering before-dispatch block, accepted-verified, accepted-unverified, uncertain/reconciliation, and duplicate-submission states.
     ```
  3. **Execute only isolated approved verification suites**:
     - Do not run the default `npm test`, coverage, E2E, adversarial, or Playwright suites against repository state until GAP-058–061 are fixed.
     - Start with statically classified typecheck/lint and fixture-only standalone suites under an approved command manifest.
     - For browser/coverage work, create a disposable CWD/DB, synthetic config, provider mocks, scheduler-off and writes-paused settings, exact report cleanup, and a served-artifact hash check.
     - Record each command's observed output and any blocked gate; an omitted command is not a PASS.

---

### Scenario 11: Improving Performance
**Pipeline**: `gravitas decide` $\rightarrow$ `react-performance` & `latency-critical-systems` $\rightarrow$ `benchmark-optimization-loop` (`performance-optimizer`)

- **Goal**: Profile and optimize SQLite telemetry read queries, `ReadCoordinator` concurrency, or React 19 workspace rendering based on measured baselines rather than speculative micro-optimizations.
- **Explicit invocation note**: No dedicated `/perf` slash command exists; invoke `@performance-optimizer` directly after sizing ceremony with `gravitas decide` and loading the benchmark/performance skills.
- **Capabilities loaded**:
  - **Skills**: `.github/skills/react-performance/SKILL.md`, `.github/skills/latency-critical-systems/SKILL.md`, `.github/skills/benchmark-optimization-loop/SKILL.md`, `.github/skills/benchmark-methodology/SKILL.md`
  - **Agents**: `performance-optimizer`, `database-reviewer`, `react-reviewer`
- **Executable Workflow**:
  1. **Size Ceremony & Capture Pre-Change Baseline**:
     ```bash
     ./scripts/ai-env/gravitas decide --signals '{"dependent_files":true,"files":2}'
     # Run existing synthetic ReadCoordinator benchmark from new-app/ (offline; not a live Azure claim):
     (cd new-app && node scripts/benchmark-read-coordination.mjs)
     ```
  2. **Profile & Optimize (`performance-optimizer` + `benchmark-optimization-loop`)**:
     ```text
     Load .github/skills/benchmark-optimization-loop/SKILL.md, .github/skills/react-performance/SKILL.md, and .github/skills/latency-critical-systems/SKILL.md with @performance-optimizer. Propose measurable optimizations, re-run benchmarks after each change, and revert any change that fails to improve p95/throughput or breaks Vitest.
     ```
  3. **Verify Non-Regression**:
     - Run typecheck only after command approval.
     - Add focused tests from synthetic fixtures; the default `npm test` remains blocked by GAP-058 until private-state isolation is fixed.
     - Compare the benchmark result and exact changed-path regression scope before claiming improvement.

---

### Scenario 12: Conducting Security Reviews
**Pipeline**: `/gravitas-highstakes` $\rightarrow$ `/security-review` (`/security-scan`) + `web-perimeter-owasp-2025-audit` $\rightarrow$ `./scripts/ai-env/agentshield scan` $\rightarrow$ `./scripts/ai-env/ecc security-ioc-scan`

- **Goal**: Enforce high-stakes blast-radius review on auth/credential/DB/deployment surfaces, audit `new-app/` against OWASP 2025, and scan AI-agent configs and dependencies for prompt-injection traps and supply-chain IOCs.
- **Phase-gate & secret rule**: static source review is read-only and must never read or echo secret/data values. CLI dependency/scanner commands are separate, may use network or bootstrap tooling, and require a side-effect classification/approval manifest.
- **Capabilities loaded**:
  - **Skills**: `.gravitas-core/skills/gravitas-highstakes/SKILL.md`, `.github/skills/security-review/SKILL.md`, `.github/skills/web-perimeter-owasp-2025-audit/SKILL.md`, `.github/skills/agent-security-hardening/SKILL.md`, `.github/skills/gateguard/SKILL.md`
  - **Agents**: `security-reviewer`, `gravitas-impact-auditor`
- **Executable Workflow**:
  1. **High-Stakes Blast-Radius & Rollback Gate (`/gravitas-highstakes`)**:
     - **Copilot & Claude**:
       ```text
       /gravitas-highstakes Audit authentication middleware (new-app/src/presentation/api/server.ts), origin guards, credential custody (DEC-002), and Helm/Docker exposure defaults (new-app/Dockerfile, new-app/chart/).
       ```
  2. **Application OWASP 2025 Review (`/security-review` in Copilot; `/security-scan` in Claude)**:
     ```text
     /security-review Load .github/skills/web-perimeter-owasp-2025-audit/SKILL.md with @security-reviewer. Check auth token handling, CSRF/origin enforcement, WIQL/SQL parameterization, and SSRF bounds without reading new-app/.env.
     ```
  3. **AI-Agent Config, Supply-Chain IOC & Dependency Scans**:
     - These are candidate commands, not part of static read-only review.
     - Approve package/network/bootstrap effects separately. `npm audit` requires registry network; AgentShield/ECC wrappers may auto-bootstrap if runtimes are absent.
     - Run only the subset admitted by the command manifest and capture exact output/revision evidence.

---

### Scenario 13: Updating Documentation
**Pipeline**: `living-docs-governance` & `docs-governance` $\rightarrow$ `/egm-drift-report` $\rightarrow$ `doc-updater` (`/update-docs`)

- **Goal**: Keep non-normative implementation and AI-environment guides synchronized with checked-out reality while strictly preserving [`docs/SSOT.md`](../SSOT.md) authority and [`docs/README.md`](../README.md) Rules 1–6.
- **Capabilities loaded**:
  - **Skills**: `.github/skills/living-docs-governance/SKILL.md`, `.github/skills/docs-governance/SKILL.md`, `.github/skills/architecture-decision-records/SKILL.md`, `.egm/skills/egm-drift-report/SKILL.md`
  - **Agents**: `doc-updater`, `egm-codebase-details`
- **Executable Workflow**:
  1. **Check Normative Hierarchy First**:
     - `docs/SSOT.md` wins all conflicts; observed code gaps belong in `docs/CURRENT_STATE_AUDIT.md`; open `DEC-001..DEC-014` items in `docs/VALIDATION_AND_READINESS.md` remain open until a named human owner records a dated resolution; `docs/archive/` is historical only.
  2. **Audit Doc-vs-Repo Drift (`/egm-drift-report`)**:
     ```text
     /egm-drift-report Audit docs/DEVELOPER_GUIDE.md, docs/SCRIPT_REFERENCE.md, and docs/ai-agent-environment/ against scripts/ai-env/, new-app/package.json, and installed capability counts. Write findings to docs/egm-artifacts/docs-drift.md.
     ```
  3. **Apply Surgical Edits (`doc-updater` / `/update-docs` / `/update-codemaps`)**:
     - **VS Code Copilot**: `Load .github/skills/living-docs-governance/SKILL.md with @doc-updater and apply verified factual updates.`
     - **Claude Code**: `/update-docs` (and `/update-codemaps` if module maps changed).
  4. **Validate Links & Protected Boundaries**:
     - Use a read-only link/config checker first.
     - Run `verify-integration.mjs` only in a disposable copy after command-manifest approval because it writes/removes session state and can delete `new-app/.gravitas`.

---

### Scenario 14: Managing Git Branches, Commits & Parallel Worktrees
**Pipeline**: `git-workflow` $\rightarrow$ `dmux-workflows` / `devfleet` (`git worktree`) $\rightarrow$ `conventional-commit-review` (`commit-reviewer`)

- **Goal**: Manage feature branches, isolate parallel multi-agent tasks in dedicated Git worktrees so `.gravitas/sessions/` and working trees never collide, and enforce Conventional Commits without bypassing hooks.
- **Explicit invocation note**: Copilot has no `/git` slash prompt (commit messages automatically use `.vscode/settings.json` `commitMessageGeneration.instructions`); load `git-workflow` / `conventional-commit-review` explicitly, or use `/pr` in Claude Code.
- **Capabilities loaded**:
  - **Skills**: `.github/skills/git-workflow/SKILL.md`, `.github/skills/conventional-commit-review/SKILL.md`, `.github/skills/dmux-workflows/SKILL.md`, `.github/skills/devfleet/SKILL.md`
  - **Agents**: `commit-reviewer`
- **Executable Workflow**:
  1. **Create Clean Branch or Isolated Multi-Agent Worktree**:
     ```bash
     # Standard branch creation:
     git checkout -b feat/w01-immutable-plan-guard

     # When running parallel agents (dmux-workflows / devfleet), isolate each agent in its own worktree:
     git worktree add ../AzureTasks-wt-review -b chore/review-audit HEAD
     ```
  2. **Pre-Commit Secret Check & Conventional Commit Review (`commit-reviewer`)**:
     ```bash
     # Optional standalone staged-env check from new-app/:
     (cd new-app && bash scripts/pre-commit-env-check.sh)
     git --no-pager status --short
     git --no-pager diff --staged
     ```
     - **Copilot / Claude**: Invoke `@commit-reviewer` on the staged diff. Never pass `--no-verify`; `block-no-verify.js` contains the intended guard, but the current Claude hook set is not registered, so this remains a policy/manual check rather than active interception.
     - **Claude PR Workflow**: `/pr`

---

### Scenario 15: Preparing Releases
**Pipeline**: `/gravitas-highstakes` $\rightarrow$ `delivery-gate` & `production-audit` $\rightarrow$ `/quality-gate` (`verification-loop`) $\rightarrow$ `gravitas validators --release` & `gravitas verify` $\rightarrow$ `docs/VALIDATION_AND_READINESS.md`

- **Goal**: Execute complete release-readiness verification across normative sign-offs, high-stakes blast-radius review, owned validator hash chains, full application test suites, and AI/supply-chain security gates.
- **Capabilities loaded**:
  - **Skills**: `.gravitas-core/skills/gravitas-highstakes/SKILL.md`, `.github/skills/delivery-gate/SKILL.md`, `.github/skills/production-audit/SKILL.md`, `.github/skills/verification-loop/SKILL.md`
  - **Agents**: `gravitas-impact-auditor`, `gravitas-verifier`, `code-reviewer`, `security-reviewer`, `e2e-runner`
- **Executable Workflow**:
  1. **Verify Normative Sign-Offs & High-Stakes Rollback Plan (`/gravitas-highstakes`)**:
     - Confirm all `DEC-001..DEC-014` blockers and Product/Architecture/Security/Operations/QA approvals in [`docs/VALIDATION_AND_READINESS.md`](../VALIDATION_AND_READINESS.md) are signed and dated, then run `/gravitas-highstakes` to document backup (`npm --prefix new-app run state:backup`) and rollback steps.
  2. **Discover Release-Tier Validators & Record Owned Evidence (`gravitas validators --release` + `gravitas verify`)**:
     ```bash
     ./scripts/ai-env/gravitas validators --root new-app --depth full
     SESSION=".gravitas/sessions/release-rc1"
     # HARD PREREQUISITE: a separate schema validator and approval record passed.
     # This guard only checks existence and cannot replace that proof.
     [ -f "$SESSION/contract.json" ] || exit 1
     # First run only statically classified commands with installed dependencies.
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-001 -- npm --prefix new-app run typecheck
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-002 -- npm --prefix new-app run typecheck:tests
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-003 -- npm --prefix new-app run lint
     # STOP: before coverage, unit/E2E, adversarial, build, or Playwright commands,
     # satisfy GAP-058–061: synthetic private-state fixtures, disposable CWD/DB,
     # provider mocks, scheduler/write pause, exact transient cleanup, and command approval.
     # Do not run the package's default real-state suites as release evidence until isolated.
     ./scripts/ai-env/gravitas verify --session-dir "$SESSION"
     ```
  3. **Run `/quality-gate`, Security Scans & Optional Authorized Read-Only Preflights**:
     ```bash
     ./scripts/ai-env/agentshield scan && ./scripts/ai-env/ecc security-ioc-scan
     ```
     *(Only if explicitly authorized by a human operator for a target tenant/staging environment, run the read-only `verify:*:readonly` preflights documented in [`docs/SCRIPT_REFERENCE.md`](../SCRIPT_REFERENCE.md#3-package-command-catalog).)*

---

### Scenario 16: Maintaining Project & AI-Environment Quality
**Pipeline**: `config-health` & static inventory → ECC/Gravitas diagnostics → optional Gravitas `gc --apply` after approval → `verify-integration.mjs` **only in an approved disposable copy**

- **Goal**: Continuously audit configuration hygiene, prune stale session ledgers, prevent skill/hook drift across all 3 ecosystems, and verify zero regression on `new-app/` and normative `docs/`.
- **Capabilities loaded**:
  - **Skills**: `.github/skills/config-health/SKILL.md`, `.github/skills/config-gc/SKILL.md`, `.github/skills/skill-stocktake/SKILL.md`, `.github/skills/skill-comply/SKILL.md`, `.github/skills/ecc-tools-cost-audit/SKILL.md`
  - **Agents**: `harness-optimizer`, `agent-evaluator`
- **Executable Workflow**:
  1. **Run All 3-Ecosystem Health Doctors & Memory Diagnostics**:
     ```bash
     ./scripts/ai-env/ecc doctor --json
     ./scripts/ai-env/gravitas doctor
     ./scripts/ai-env/gravitas status
     ECC_MEMORY_PROJECT_ROOT="$PWD/.ecc-memory" ./scripts/ai-env/ecc memory doctor --json
     ```
  2. **Garbage-Collect Stale Gravitas Session Ledgers (`gravitas gc`)**:
     ```bash
     # Dry-run report of sessions older than 14 days:
     ./scripts/ai-env/gravitas gc --older-than-days 14

     # Apply deletion once confirmed:
     ./scripts/ai-env/gravitas gc --older-than-days 14 --apply
     ```
  3. **Audit Skill Inventory & Run Full Integration Suite (`/skill-health` + `verify-integration.mjs`)**:
     - In Claude Code: `/skill-health` or `/harness-audit` (in Copilot: load `.github/skills/config-health/SKILL.md` and `.github/skills/skill-stocktake/SKILL.md`).
     - Execute repository verification only in a disposable copy with explicit cleanup approval; the verifier is state-mutating, not read-only.
       ```bash
       # Approved disposable-copy workflow only:
       node scripts/ai-env/verify-integration.mjs
       ```

---

## Part 2 — Phase 9 Maintenance, Updates & Troubleshooting Runbook (3-Repository Ecosystem)

### 1. Updating Each Upstream Repository Safely (`ECC`, `EGM`, `Gravitas`)

All three upstream repositories are **commit-pinned** inside [`scripts/ai-env/bootstrap.sh`](../../scripts/ai-env/bootstrap.sh) for deterministic reproducibility:
- **ECC**: `ECC_SHA="4adeee6732a12d1540f49a4d50a38ce8c97f9a53"` (`v2.2.3`) $\rightarrow$ `.tools/ecc/`
- **Google EGM**: `EGM_SHA="46933754e63c0424daa9c270d7e0734245d79560"` (`v0.1.1`) $\rightarrow$ `.tools/egm-src/` & `.egm/`
- **Gravitas**: `GRAVITAS_SHA="e0d22cd4f7639b1af3899bc3e70d314b2ae6339a"` (`v4.0.0`) $\rightarrow$ `.tools/gravitas-src/`, `.tools/gravitas-venv/`, & `.gravitas-core/`

#### Safe Per-Repository Upgrade Procedure
1. **Update Everything Claude Code (`affaan-m/ECC`)**:
   - Update `ECC_SHA` in `scripts/ai-env/bootstrap.sh` to the audited 40-char commit SHA, then run:
     ```bash
     ./scripts/ai-env/bootstrap.sh
     ./scripts/ai-env/ecc-install --config scripts/ai-env/ecc-copilot-install.json --dry-run
     ./scripts/ai-env/ecc-install --config scripts/ai-env/ecc-copilot-install.json
     ./scripts/ai-env/ecc-install --config scripts/ai-env/ecc-claude-install.json
     ```
   - *(Note on `./scripts/ai-env/ecc auto-update`: while ECC includes an `auto-update` subcommand, prefer updating `ECC_SHA` in `bootstrap.sh` so all contributors and CI verify the exact same audited commit rather than floating `main`.)*
2. **Update Google Elephant Goldfish Model (`google/elephant-goldfish-model`)**:
   - Update `EGM_SHA` in `scripts/ai-env/bootstrap.sh`, then re-sync `.egm/`:
     ```bash
     ./scripts/ai-env/bootstrap.sh --refresh-egm
     ```
   - Confirm `.egm/UPSTREAM_VERSION.json` reflects the new SHA and `.claude/agents/egm-*.md` / `.github/prompts/egm-*.prompt.md` still match `.egm/agents/*.md`.
3. **Update Gravitas (`udaysharmadev/Gravitas`)**:
   - Check upstream release metadata offline-tolerantly if desired (`./scripts/ai-env/gravitas update`), then update `GRAVITAS_SHA` in `scripts/ai-env/bootstrap.sh`, rebuild the isolated Python venv, re-sync `.gravitas-core/`, and migrate any existing session contracts:
     This replacement is a human-approved maintenance package. First snapshot/backup the existing venv and session state, then rename it rather than recursively deleting it:
     ```bash
     BACKUP=".tools/gravitas-venv.backup-$(date +%Y%m%d%H%M%S)"
     mv .tools/gravitas-venv "$BACKUP"
     ./scripts/ai-env/bootstrap.sh --refresh-gravitas
     ./scripts/ai-env/gravitas doctor
     # Run migration only after reviewing its exact session scope.
     ```

---

### 2. Updating Installed Skills & Discovering Newly Introduced Upstream Capabilities

Before bumping a pinned SHA, inspect upstream additions across skills, agents, commands, and schemas inside `.tools/*`:
```bash
# 1. Inspect new upstream ECC skills/agents/commands since pinned ECC_SHA:
git -C .tools/ecc fetch origin main
git --no-pager -C .tools/ecc log --oneline HEAD..FETCH_HEAD -- skills/ agents/ commands/

# 2. Browse ECC installable profiles, modules, and natural-language recommendations:
./scripts/ai-env/ecc catalog
./scripts/ai-env/ecc consult "typescript sqlite hexagonal testing"
./scripts/ai-env/ecc plan --config scripts/ai-env/ecc-copilot-install.json

# 3. Inspect new upstream EGM skills, personas, or document standards:
git -C .tools/egm-src fetch origin main
git --no-pager -C .tools/egm-src log --oneline HEAD..FETCH_HEAD -- skills/ agents/ resources/

# 4. Inspect new upstream Gravitas skills, agents, CLI subcommands, or schemas:
git -C .tools/gravitas-src fetch origin main
git --no-pager -C .tools/gravitas-src log --oneline HEAD..FETCH_HEAD -- skills/ plugins/ adapters/ schemas/ gravitas_cli.py
```

---

### 3. Adding New Skills, Removing Obsolete Skills & Cleanly Uninstalling

#### A. Adding Excluded or Newly Released Skills (`73` ECC + `4` Gravitas Secondary Skills)
To preserve routing precision, `73` off-domain ECC skills (e.g., `swiftui-patterns`, `pytorch-patterns`, `seo`, `video-editing`) and `4` non-packaged secondary Gravitas skills (`gravitas-typescript`, `gravitas-python`, `gravitas-perf`, `gravitas-security`) are excluded by default.
```bash
# Option 1 — use an explicit reviewed skill ID:
SKILL_ID="example-skill-id"
./scripts/ai-env/ecc-install --target copilot --skills "$SKILL_ID" --dry-run
# Apply only after reviewing the preview:
./scripts/ai-env/ecc-install --target copilot --skills "$SKILL_ID"
ln -snf "../../.github/skills/$SKILL_ID" ".claude/skills/$SKILL_ID"
ln -snf "../../.github/skills/$SKILL_ID" ".agents/skills/$SKILL_ID"

# Option 2 — Opt in to an excluded secondary Gravitas skill (e.g., gravitas-typescript):
cp -R ".tools/gravitas-src/skills/gravitas-typescript" ".gravitas-core/skills/gravitas-typescript"
ln -snf "../../.gravitas-core/skills/gravitas-typescript" ".claude/skills/gravitas-typescript"
ln -snf "../../.gravitas-core/skills/gravitas-typescript" ".agents/skills/gravitas-typescript"
```

#### B. Removing Obsolete Skills Safely (Zero Dangling Symlinks)
```bash
# 1. Select an explicit component name and preview the removal.
COMPONENT="obsolete-component"
./scripts/ai-env/ecc-install --target copilot --without "$COMPONENT" --dry-run

# 2. List broken symlinks for a reviewed cleanup plan; do not auto-delete in this audit guide.
find .claude/skills .agents/skills -type l ! -exec test -e {} \; -print

# 3. Verify install state with static inventory/doctor checks.
# The full verifier writes/cleans state and is not an automatically safe follow-up.
./scripts/ai-env/ecc doctor
```

#### C. Clean Uninstall (Zero Impact on `new-app/` or Legacy `.agents/teamwork_preview_*`)
```bash
# Preview first (--dry-run), then remove ECC-managed files:
./scripts/ai-env/ecc uninstall --target copilot --dry-run
./scripts/ai-env/ecc uninstall --target claude-project --dry-run
./scripts/ai-env/ecc uninstall --target copilot
./scripts/ai-env/ecc uninstall --target claude-project

# Full removal requires a separately approved cleanup plan and rollback copy.
# Do not run a blanket recursive delete against tracked vendored assets or local session state.
# First list the exact paths, back them up, run installer dry-runs, and obtain scope approval.
```

---

### 4. Resolving Version, Runtime & Enterprise Zscaler TLS Conflicts

#### A. Corporate Zscaler / Custom CA TLS Errors During Python `.tools/gravitas-venv` Provisioning
- **Symptoms**: `SSL: CERTIFICATE_VERIFY_FAILED` or `uv` rustls handshake failure (`invalid peer certificate: UnknownIssuer`) when `bootstrap.sh` builds `.tools/gravitas-venv`.
- **Built-In Fix & Manual Recovery**:
  - `scripts/ai-env/bootstrap.sh` automatically detects `new-app/certs/zscaler.pem`, exports `SSL_CERT_FILE="$REPO_ROOT/new-app/certs/zscaler.pem"`, and invokes `uv pip install --system-certs --python .tools/gravitas-venv/bin/python .tools/gravitas-src` so macOS Keychain + corporate roots are trusted.
  - If your workstation uses a rotated corporate CA bundle outside `new-app/certs/zscaler.pem`, run:
    After operator approval, archive the venv rather than deleting it immediately:
    ```bash
    BACKUP=".tools/gravitas-venv.backup-$(date +%Y%m%d%H%M%S)"
    mv .tools/gravitas-venv "$BACKUP"
    SSL_CERT_FILE="/path/to/corporate-ca.pem" UV_NATIVE_TLS=true ./scripts/ai-env/bootstrap.sh --refresh-gravitas
    ```

#### B. Node 25 `EBADENGINE` Warnings vs Node 22 LTS
- **Symptoms**: `npm warn EBADENGINE Unsupported engine` during `./scripts/ai-env/bootstrap.sh` on macOS shells running **Node 25.x**.
- **Guidance**: For `.tools/ecc` and `.tools/agentshield` (pure JavaScript CLIs installed with `--ignore-scripts`), `EBADENGINE` on Node 25 is **benign**. For `new-app/` builds/tests (`better-sqlite3` native addon) and parity with `.github/workflows/ci.yml` (**Node 22 LTS**), switch to Node 22 (`nvm use 22` or `export PATH="/opt/homebrew/opt/node@22/bin:$PATH"`).

#### C. Broken `.tools/gravitas-venv` After Homebrew `python3` Upgrade
- **Symptoms**: `./scripts/ai-env/gravitas: bad interpreter: No such file or directory` after `brew upgrade python`.
- **Fix**: Rebuild the isolated virtualenv in seconds (Gravitas requires Python `>=3.9`, tested on `3.9`, `3.12`, `3.14` with zero third-party PyPI runtime dependencies):
  After an approved backup, archive the broken venv and rebuild:
  ```bash
  BACKUP=".tools/gravitas-venv.broken-$(date +%Y%m%d%H%M%S)"
  mv .tools/gravitas-venv "$BACKUP"
  ./scripts/ai-env/bootstrap.sh
  ```

#### D. Gravitas Research-Preview Host Hook Caveats
- Upstream Gravitas `v4.0.0` has documented host-adapter issues. This repository currently mounts neither Gravitas hooks nor active ECC hooks: `.claude/settings.json` registers zero lifecycle hooks. The available Gravitas CLI and agent instructions are manual/policy-assisted, not machine-enforced.

---

### 5. Harness Discovery, macOS `PATH`, EGM Goldfish, Gravitas Ledger & MCP Troubleshooting

1. **macOS Non-Login `PATH` (`/opt/homebrew/bin` missing in `/bin/sh`)**:
   - All `scripts/ai-env/*` wrappers (`bootstrap.sh`, `ecc`, `ecc-install`, `ecc-memory-mcp`, `ecc-plan-canvas`, `ecc-ui-canvas`, `ecc-control-pane`, `agentshield`, `gravitas`) and `.claude/settings.json` (`env.PATH`) automatically prepend `/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin` and `~/.nvm/versions/node/<latest>/bin`. For raw non-login `npm`/`node` calls, run `export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:$PATH"`.
2. **VS Code Copilot & Claude Code Zero-Duplicate Discovery (`265` Skills / `85` Copilot Agents)**:
   - `.vscode/settings.json` enables `.github/skills: true` (`255` ECC), `.egm/skills: true` (`8` EGM), and `.gravitas-core/skills: true` (`2` Gravitas), while keeping `.claude/skills: false`, `.claude/.agents/skills: false`, and `.agents/skills: false` so symlink bridges never load skills 2–3x. Similarly, `chat.agentFilesLocations` enables `.github/agents: true` (`72`), `.egm/com.github.copilot/agents: true` (`9`), and `.gravitas-core/copilot-agents: true` (`4`), keeping `.claude/agents: false`. Run **Developer: Reload Window** in VS Code if newly added prompts/agents do not appear.
3. **EGM Goldfish Isolation Refusals (`/egm-review`, `/egm-brainstorm`, `/egm-review-loop`)**:
   - By design, EGM refuses to simulate Goldfish reviews inline in the Elephant context. Enable **Agent mode with subagents** in VS Code Copilot or run in Claude Code (`omitClaudeMd: true` in `.claude/agents/egm-*.md`). If nested subagents are unsupported, use **direct dispatch** from the Elephant to each Goldfish persona instead of nesting via `egm-synthesizer`, and keep `EGM package root: .egm` in context.
4. **Gravitas Verification Failures (`STALE`, Retry-Ban, or Missing Anchor)**:
   - Run `./scripts/ai-env/gravitas explain --session-dir .gravitas/sessions/example-session-id` only after an approved session directory exists; use its concrete ID in the command.
   - If a file was edited *after* `gravitas validator` ran (`timestamp <= last_write_time`), re-run `./scripts/ai-env/gravitas validator ...` so fresh post-write `PASS` evidence is recorded.
   - If an approved recovery plan intentionally backfills a pre-existing ledger, use an explicit session path such as `.gravitas/sessions/example-session-id`; `--backfill-anchors` is mutating and requires its own scope/rollback approval.
5. **Future Claude Hook Tuning & `<10` MCP Context Budget**:
   - The checked `.claude/settings.json` registers zero hooks, so profile/disable variables have no active effect now. Only after an approved re-registration may they tune hook latency; never use `git commit --no-verify`.
   - Keep active MCP servers **`<10`** (`<80` total tools); workspace `.vscode/mcp.json` and `.mcp.json` register only `ecc-memory` (`./scripts/ai-env/ecc-memory-mcp`). Repair/check the vault via `ECC_MEMORY_PROJECT_ROOT="$PWD/.ecc-memory" ./scripts/ai-env/ecc memory doctor --json`.

---

### 6. Validating Updates End-to-End (`verify-integration.mjs`)

After an update, prefer static/read-only checks first. The complete `verify-integration.mjs` suite is **mutating and cleanup-capable**, so run it only in a disposable copy with explicit command/cleanup approval; do not execute it directly against protected or valuable session state:
```bash
# 1. Run full 3-repository integration, symlink, MCP, CLI, and non-regression suite:
node scripts/ai-env/verify-integration.mjs

# 2. Run ECC & Gravitas doctors + security scanners:
./scripts/ai-env/ecc doctor --json
./scripts/ai-env/gravitas doctor
./scripts/ai-env/agentshield scan
./scripts/ai-env/ecc security-ioc-scan

# 3. Confirm protected product & normative files remain 100% untouched:
git --no-pager status --porcelain -- new-app .github/workflows/ci.yml docs/SSOT.md docs/CURRENT_STATE_AUDIT.md docs/VALIDATION_AND_READINESS.md
```

---

## Verification & Validation Evidence

The earlier `16 / 16 PASS` and typecheck claims were historical assertions from a previous verification attempt. They are **not current evidence**. The 2026-11-29 audit did not execute `verify-integration.mjs` because it creates/removes state and can delete `new-app/.gravitas`; it did not run npm typechecks, lint, builds, E2E, Playwright, MCP bootstrap, AgentShield, or provider commands because the separate command-manifest approval was unavailable.

| Evidence surface | 2026-11-29 status | Exact limitation |
|---|---|---|
| Static inventories | **PASS (static)** | `265` skills, `85` Copilot agents, `86` Claude agents, `112` commands, `20` prompts, `121` Copilot rules, and local EGM/Gravitas files were inventoried. |
| EGM identity | **PASS (static)** | Local vendored/upstream source metadata match `0.1.1` at `46933754e63c`; host-reported fresh-review results were retained only in session evidence, so they do not establish runtime isolation or release acceptance from the checkout. |
| Claude hooks | **FAIL / disabled** | `.claude/settings.json` registers `0` hooks; `28` definitions are only backed up. Direct script execution does not prove lifecycle registration. |
| Gravitas containment | **PARTIAL / manual** | CLI and policy files exist, but no native Copilot/Claude interception is mounted. |
| Gravitas AzureTasks template | **FAIL** | It does not validate against `contract.json`; it lacks required keys and uses `description` where `statement` is required. |
| EGM package generation | **FAIL (static)** | The checked curated bundle lacks required `assets/icon.svg`. |
| Documentation links | **PASS (static)** | Changed/new maintained Markdown was checked by a read-only verifier with zero broken relative links. |
| Product tests/build/typecheck | **NOT RUN** | Command-manifest approval and isolated state setup were required. No product PASS claim is made. |
| Non-regression worktree | **PARTIAL** | The audit changed only allowlisted docs; unrelated pre-existing runtime/test/CI changes remain in the dirty worktree and were not overwritten. |

See [PROJECT_GAP_REGISTER.md](../PROJECT_GAP_REGISTER.md) GAP-065–072 for the canonical AI-environment gap set.