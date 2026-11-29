# Unified Workflows, Practical Usage Handbook & Maintenance Guide

| Field | Value |
|---|---|
| Document status | Operational 16-scenario handbook & Phase 9 maintenance reference for the 3-repository AI-agent ecosystem |
| Reviewed | 2026-11-29 |
| Authority | **Non-normative developer-environment reference.** [`docs/SSOT.md`](../SSOT.md) governs target product behavior and [`docs/README.md`](../README.md) governs the implementation phase boundary. |
| Pinned 3-repo stack | **Everything Claude Code (ECC)** `v2.2.3` (`4adeee6732a1`, MIT) + **Google Elephant Goldfish Model (EGM)** `v0.1.1` (`46933754e63c`, Apache-2.0) + **Gravitas** `v4.0.0` (`e0d22cd4f763`, MIT — Research Preview) |
| Installed footprint | `265` unique skills (`255` ECC + `8` EGM + `2` Gravitas, `0` duplicates; `73` ECC + `4` Gravitas secondary skills excluded), `85` Copilot agents (`72` ECC + `9` EGM + `4` Gravitas), `20` Copilot slash prompts, `86` Claude agents (`72` ECC + `10` EGM + `4` Gravitas), `112` Claude commands (`99` ECC + `8` EGM + `5` Gravitas), `5` EGM standards, `5` Gravitas schemas, `28` Claude hook entries (`8` events), `1` local stdio MCP (`ecc-memory`) |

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
     ./scripts/ai-env/gravitas decide --signals '{"dependent_files": true, "files": 5, "high_stakes": true}'
     ```
     - **VS Code Copilot**: `/gravitas-contract` (reads `.gravitas-core/contract-template.azuretasks.json` in `mode: "plan"`).
     - **Claude Code**: `/gravitas-decide '{"dependent_files": true, "files": 5, "high_stakes": true}'` (or `/project-init` / `/orch-build-mvp` for brand-new standalone repos).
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
     ```bash
     mkdir -p .gravitas/sessions/w-planner-confirm
     cp .gravitas-core/contract-template.azuretasks.json .gravitas/sessions/w-planner-confirm/contract.json
     ./scripts/ai-env/gravitas decide --signals '{"dependent_files": true, "files": 4, "high_stakes": true}'
     ```
     - **VS Code Copilot**: `/gravitas-contract Populate .gravitas/sessions/w-planner-confirm/contract.json from docs/egm-artifacts/w-planner-confirm-spec.md.`
     - **Claude Code**: `/gravitas-decide '{"dependent_files": true, "files": 4, "high_stakes": true}'` and customize `.gravitas/sessions/w-planner-confirm/contract.json`.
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
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-001 --criterion-id AC-001 -- npm --prefix new-app run typecheck
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-002 --criterion-id AC-001 -- npm --prefix new-app run lint
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-003 --criterion-id AC-002 -- npm --prefix new-app test
     ./scripts/ai-env/gravitas verify --session-dir "$SESSION"
     ```
     *(In Copilot & Claude: invoke `/gravitas-verify` followed by `/quality-gate`.)*

---

### Scenario 6: Fixing Bugs
**Pipeline**: `gravitas repro --phase before` $\rightarrow$ `/egm-lite` + `orch-fix-defect` + `/build-fix` $\rightarrow$ `gravitas repro --phase after`

- **Goal**: Enforce Gravitas's **reproduction-first invariant** (prove the bug fails *before* editing and passes *after* editing, or record an explicit `UNVERIFIABLE` reason) combined with EGM blast-radius bounds and ECC minimal-diff repair.
- **Phase-gate status**: Reproduction diagnosis is read-only unless adding/editing tests or `new-app/src/` (which requires phase-gate sign-off).
- **Capabilities loaded**:
  - **Skills**: `.gravitas-core/skills/gravitas/SKILL.md`, `.egm/skills/egm-lite/SKILL.md`, `.github/skills/orch-fix-defect/SKILL.md`, `.github/skills/error-handling/SKILL.md`
  - **Agents**: `gravitas-investigator`, `build-error-resolver`, `react-build-resolver`, `tdd-guide`
- **Executable Workflow**:
  1. **Record Pre-Fix Failing Reproduction (`gravitas repro --phase before`)**:
     ```bash
     mkdir -p .gravitas/sessions/bugfix-001
     ./scripts/ai-env/gravitas repro \
       --session-dir .gravitas/sessions/bugfix-001 \
       --criterion-id AC-001 \
       --reproducer-id REP-001 \
       --phase before \
       --cwd new-app \
       -- npm test -- tests/integration/immutable-plan.test.ts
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
       --cwd new-app \
       -- npm test -- tests/integration/immutable-plan.test.ts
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
     # Inspect current session state, failures, and required next actions:
     ./scripts/ai-env/gravitas explain

     # Record root-cause diagnosis to lift a failure fingerprint ban and require re-read + fresh validator PASS:
     ./scripts/ai-env/gravitas resolve-failure \
       --session-dir .gravitas/sessions/debug-001 \
       --fingerprint <16-hex-fingerprint> \
       --reason "tsx watch does not bundle Vite static assets; must run npm run build before Playwright" \
       --file new-app/playwright.config.ts \
       --criterion-id AC-001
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
     mkdir -p .gravitas/sessions/refactor-001
     ./scripts/ai-env/gravitas validator --session-dir .gravitas/sessions/refactor-001 --validator-id VAL-001 -- npm --prefix new-app run typecheck
     ./scripts/ai-env/gravitas validator --session-dir .gravitas/sessions/refactor-001 --validator-id VAL-002 -- npm --prefix new-app run lint
     ./scripts/ai-env/gravitas validator --session-dir .gravitas/sessions/refactor-001 --validator-id VAL-003 -- npm --prefix new-app test
     ./scripts/ai-env/gravitas verify --session-dir .gravitas/sessions/refactor-001
     ```

---

### Scenario 9: Reviewing Pull Requests
**Pipeline**: `/orch-review` & `/code-review` $\rightarrow$ `/review-pr` / `santa-method` $\rightarrow$ `gravitas-verifier` (`/gravitas-verify`) $\rightarrow$ EGM Phase 4 Isolated Goldfish Diff Review

- **Goal**: Conduct rigorous, multi-perspective PR verification combining specialist static analysis, dual-independent convergence, skeptic evidence falsification, and zero-history spec compliance.
- **Phase-gate status**: 100% read-only; safe at all times.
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
  3. **Execute All `new-app/` Verification Suites & Coverage (`/test-coverage`)**:
     ```bash
     npm --prefix new-app test
     npm --prefix new-app run test:coverage
     npm --prefix new-app run test:adversarial
     npm --prefix new-app run test:e2e
     # Playwright starts compiled dist/index.js via npm start — build first:
     npm --prefix new-app run build && npm --prefix new-app run test:playwright
     ```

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
     ./scripts/ai-env/gravitas decide --signals '{"dependent_files": true, "files": 2, "high_stakes": false}'
     # Run existing synthetic ReadCoordinator benchmark from new-app/ (offline; not a live Azure claim):
     (cd new-app && node scripts/benchmark-read-coordination.mjs)
     ```
  2. **Profile & Optimize (`performance-optimizer` + `benchmark-optimization-loop`)**:
     ```text
     Load .github/skills/benchmark-optimization-loop/SKILL.md, .github/skills/react-performance/SKILL.md, and .github/skills/latency-critical-systems/SKILL.md with @performance-optimizer. Propose measurable optimizations, re-run benchmarks after each change, and revert any change that fails to improve p95/throughput or breaks Vitest.
     ```
  3. **Verify Non-Regression**:
     ```bash
     npm --prefix new-app run typecheck && npm --prefix new-app test
     ```

---

### Scenario 12: Conducting Security Reviews
**Pipeline**: `/gravitas-highstakes` $\rightarrow$ `/security-review` (`/security-scan`) + `web-perimeter-owasp-2025-audit` $\rightarrow$ `./scripts/ai-env/agentshield scan` $\rightarrow$ `./scripts/ai-env/ecc security-ioc-scan`

- **Goal**: Enforce high-stakes blast-radius review on auth/credential/DB/deployment surfaces, audit `new-app/` against OWASP 2025, and scan AI-agent configs and dependencies for prompt-injection traps and supply-chain IOCs.
- **Phase-gate & secret rule**: 100% read-only audit; **never** read or echo `new-app/.env`, `*.db*`, `people.json`, or `.task-journal*.json`.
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
     ```bash
     ./scripts/ai-env/agentshield scan --path .claude
     ./scripts/ai-env/agentshield scan
     ./scripts/ai-env/ecc security-ioc-scan
     npm --prefix new-app audit --audit-level=high
     ```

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
     ```bash
     node scripts/ai-env/verify-integration.mjs
     ```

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
     - **Copilot / Claude**: `Invoke @commit-reviewer with .github/skills/conventional-commit-review/SKILL.md on git diff --staged.` (Format: `<type>(<scope>): <why-focused summary>` under 72 chars; never pass `--no-verify`—`block-no-verify.js` blocks it).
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
     ./scripts/ai-env/gravitas validators --root new-app --depth full --release
     SESSION=".gravitas/sessions/release-rc1"
     mkdir -p "$SESSION"
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-001 -- npm --prefix new-app run typecheck
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-002 -- npm --prefix new-app run typecheck:tests
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-003 -- npm --prefix new-app run lint
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-004 -- npm --prefix new-app run test:coverage
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-005 -- npm --prefix new-app run test:adversarial
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-006 -- npm --prefix new-app run test:e2e
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-007 -- npm --prefix new-app run build
     ./scripts/ai-env/gravitas validator --session-dir "$SESSION" --validator-id VAL-008 -- npm --prefix new-app run test:playwright
     ./scripts/ai-env/gravitas verify --session-dir "$SESSION"
     ```
  3. **Run `/quality-gate`, Security Scans & Optional Authorized Read-Only Preflights**:
     ```bash
     ./scripts/ai-env/agentshield scan && ./scripts/ai-env/ecc security-ioc-scan
     ```
     *(Only if explicitly authorized by a human operator for a target tenant/staging environment, run the read-only `verify:*:readonly` preflights documented in [`docs/SCRIPT_REFERENCE.md`](../SCRIPT_REFERENCE.md#3-package-command-catalog).)*

---

### Scenario 16: Maintaining Project & AI-Environment Quality
**Pipeline**: `config-health` & `skill-stocktake` (`/skill-health`) $\rightarrow$ `./scripts/ai-env/ecc doctor` $\rightarrow$ `./scripts/ai-env/gravitas doctor` & `gravitas gc` $\rightarrow$ `node scripts/ai-env/verify-integration.mjs`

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
     - Execute automated repository verification:
       ```bash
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
     ```bash
     rm -rf .tools/gravitas-venv
     ./scripts/ai-env/bootstrap.sh --refresh-gravitas
     ./scripts/ai-env/gravitas doctor
     ./scripts/ai-env/gravitas migrate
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
# Option 1 — Install an excluded ECC skill into .github/skills/<skill-id> + symlink bridges:
./scripts/ai-env/ecc-install --target copilot --skills <skill-id> --dry-run
./scripts/ai-env/ecc-install --target copilot --skills <skill-id>
ln -snf "../../.github/skills/<skill-id>" ".claude/skills/<skill-id>"
ln -snf "../../.github/skills/<skill-id>" ".agents/skills/<skill-id>"

# Option 2 — Opt in to an excluded secondary Gravitas skill (e.g., gravitas-typescript):
cp -R ".tools/gravitas-src/skills/gravitas-typescript" ".gravitas-core/skills/gravitas-typescript"
ln -snf "../../.gravitas-core/skills/gravitas-typescript" ".claude/skills/gravitas-typescript"
ln -snf "../../.gravitas-core/skills/gravitas-typescript" ".agents/skills/gravitas-typescript"
```

#### B. Removing Obsolete Skills Safely (Zero Dangling Symlinks)
```bash
# 1. Remove the canonical skill directory (or add --without <component> in ecc-copilot-install.json):
rm -rf ".github/skills/<obsolete-skill-id>"

# 2. Prune any dangling symlinks in .claude/skills/ and .agents/skills/:
find .claude/skills .agents/skills -type l ! -exec test -e {} \; -print -delete

# 3. Verify install-state health (and sync expected counts in verify-integration.mjs + catalog docs):
./scripts/ai-env/ecc doctor
```

#### C. Clean Uninstall (Zero Impact on `new-app/` or Legacy `.agents/teamwork_preview_*`)
```bash
# Preview first (--dry-run), then remove ECC-managed files:
./scripts/ai-env/ecc uninstall --target copilot --dry-run
./scripts/ai-env/ecc uninstall --target claude-project --dry-run
./scripts/ai-env/ecc uninstall --target copilot
./scripts/ai-env/ecc uninstall --target claude-project

# Optional full removal of EGM, Gravitas Core, symlinked skills, and gitignored local caches
# (Preserves all 17 legacy .agents/teamwork_preview_* directories and 100% of new-app/ + docs/SSOT.md):
rm -rf .egm .gravitas-core .agents/skills .tools .ecc-memory .gravitas
```

---

### 4. Resolving Version, Runtime & Enterprise Zscaler TLS Conflicts

#### A. Corporate Zscaler / Custom CA TLS Errors During Python `.tools/gravitas-venv` Provisioning
- **Symptoms**: `SSL: CERTIFICATE_VERIFY_FAILED` or `uv` rustls handshake failure (`invalid peer certificate: UnknownIssuer`) when `bootstrap.sh` builds `.tools/gravitas-venv`.
- **Built-In Fix & Manual Recovery**:
  - `scripts/ai-env/bootstrap.sh` automatically detects `new-app/certs/zscaler.pem`, exports `SSL_CERT_FILE="$REPO_ROOT/new-app/certs/zscaler.pem"`, and invokes `uv pip install --system-certs --python .tools/gravitas-venv/bin/python .tools/gravitas-src` so macOS Keychain + corporate roots are trusted.
  - If your workstation uses a rotated corporate CA bundle outside `new-app/certs/zscaler.pem`, run:
    ```bash
    rm -rf .tools/gravitas-venv
    SSL_CERT_FILE="/path/to/corporate-ca.pem" UV_NATIVE_TLS=true ./scripts/ai-env/bootstrap.sh --refresh-gravitas
    ```

#### B. Node 25 `EBADENGINE` Warnings vs Node 22 LTS
- **Symptoms**: `npm warn EBADENGINE Unsupported engine` during `./scripts/ai-env/bootstrap.sh` on macOS shells running **Node 25.x**.
- **Guidance**: For `.tools/ecc` and `.tools/agentshield` (pure JavaScript CLIs installed with `--ignore-scripts`), `EBADENGINE` on Node 25 is **benign**. For `new-app/` builds/tests (`better-sqlite3` native addon) and parity with `.github/workflows/ci.yml` (**Node 22 LTS**), switch to Node 22 (`nvm use 22` or `export PATH="/opt/homebrew/opt/node@22/bin:$PATH"`).

#### C. Broken `.tools/gravitas-venv` After Homebrew `python3` Upgrade
- **Symptoms**: `./scripts/ai-env/gravitas: bad interpreter: No such file or directory` after `brew upgrade python`.
- **Fix**: Rebuild the isolated virtualenv in seconds (Gravitas requires Python `>=3.9`, tested on `3.9`, `3.12`, `3.14` with zero third-party PyPI runtime dependencies):
  ```bash
  rm -rf .tools/gravitas-venv && ./scripts/ai-env/bootstrap.sh
  ```

#### D. Gravitas Research-Preview Host Hook Caveats
- Upstream Gravitas `v4.0.0` documents two open P1 host-adapter issues (`post_tool.py` validator self-staleness in Antigravity Native and OpenCode 2.x `{ id, setup(ctx) }` plugin signature mismatch). This repository intentionally integrates **Gravitas Core** (`.gravitas-core/`) + the **deterministic `gravitas` CLI** (`./scripts/ai-env/gravitas`) alongside ECC's `.claude/settings.json` hooks rather than co-mounting experimental Gravitas `PreToolUse`/`Stop` hooks, giving deterministic evidence chains with zero hook collisions.

---

### 5. Harness Discovery, macOS `PATH`, EGM Goldfish, Gravitas Ledger & MCP Troubleshooting

1. **macOS Non-Login `PATH` (`/opt/homebrew/bin` missing in `/bin/sh`)**:
   - All `scripts/ai-env/*` wrappers (`bootstrap.sh`, `ecc`, `ecc-install`, `ecc-memory-mcp`, `ecc-plan-canvas`, `ecc-ui-canvas`, `ecc-control-pane`, `agentshield`, `gravitas`) and `.claude/settings.json` (`env.PATH`) automatically prepend `/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin` and `~/.nvm/versions/node/<latest>/bin`. For raw non-login `npm`/`node` calls, run `export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:$PATH"`.
2. **VS Code Copilot & Claude Code Zero-Duplicate Discovery (`265` Skills / `85` Copilot Agents)**:
   - `.vscode/settings.json` enables `.github/skills: true` (`255` ECC), `.egm/skills: true` (`8` EGM), and `.gravitas-core/skills: true` (`2` Gravitas), while keeping `.claude/skills: false`, `.claude/.agents/skills: false`, and `.agents/skills: false` so symlink bridges never load skills 2–3x. Similarly, `chat.agentFilesLocations` enables `.github/agents: true` (`72`), `.egm/com.github.copilot/agents: true` (`9`), and `.gravitas-core/copilot-agents: true` (`4`), keeping `.claude/agents: false`. Run **Developer: Reload Window** in VS Code if newly added prompts/agents do not appear.
3. **EGM Goldfish Isolation Refusals (`/egm-review`, `/egm-brainstorm`, `/egm-review-loop`)**:
   - By design, EGM refuses to simulate Goldfish reviews inline in the Elephant context. Enable **Agent mode with subagents** in VS Code Copilot or run in Claude Code (`omitClaudeMd: true` in `.claude/agents/egm-*.md`). If nested subagents are unsupported, use **direct dispatch** from the Elephant to each Goldfish persona instead of nesting via `egm-synthesizer`, and keep `EGM package root: .egm` in context.
4. **Gravitas Verification Failures (`STALE`, Retry-Ban, or Missing Anchor)**:
   - Run `./scripts/ai-env/gravitas explain` to inspect why a session has unverified criteria or blocked fingerprints.
   - If a file was edited *after* `gravitas validator` ran (`timestamp <= last_write_time`), re-run `./scripts/ai-env/gravitas validator ...` so fresh post-write `PASS` evidence is recorded.
   - If verifying a pre-existing ledger after clearing `.tools/gravitas-anchors/`, run `./scripts/ai-env/gravitas verify --session-dir <dir> --backfill-anchors`.
5. **Claude Hook Latency Tuning & `<10` MCP Context Budget**:
   - Tune Claude hooks via `ECC_HOOK_PROFILE=minimal|standard|strict`, `ECC_DISABLED_HOOKS="stop:desktop-notify,stop:format-typecheck"`, or temporary `ECC_HOOKS_ENABLED=false` (never use `git commit --no-verify`).
   - Keep active MCP servers **`<10`** (`<80` total tools); workspace `.vscode/mcp.json` and `.mcp.json` register only `ecc-memory` (`./scripts/ai-env/ecc-memory-mcp`). Repair/check the vault via `ECC_MEMORY_PROJECT_ROOT="$PWD/.ecc-memory" ./scripts/ai-env/ecc memory doctor --json`.

---

### 6. Validating Updates End-to-End (`verify-integration.mjs`)

After **any** update to ECC, EGM, Gravitas, skills, hooks, prompts, or documentation, run the complete non-destructive validation suite from the repository root and require `0` failures before committing:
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

Executed on `2026-11-29` via `node scripts/ai-env/verify-integration.mjs` (**`16 / 16` checks `PASS`, `0` failed**) and `npm --prefix new-app run typecheck` (**`0` errors**):

| # | Check Category | Command / Assertion | Status | Verified Result |
|---|---|---|---|---|
| 1 | Installation | ECC runtime hydrated at pinned `v2.2.3` SHA | **PASS** | `ECC v2.2.3 @ 4adeee6732a1` |
| 2 | Installation | Google EGM canonical bundle intact at `v0.1.1` SHA | **PASS** | `EGM v0.1.1 @ 46933754e63c` |
| 3 | Installation | Gravitas CLI & canonical core bundle intact at `v4.0.0` SHA | **PASS** | `Gravitas v4.0.0 @ e0d22cd4f763 (mode=installed, skill=true, evidence_chain=true)` |
| 4 | Installation | AgentShield CLI wrapper operational | **PASS** | `ecc-agentshield v1.6.0` |
| 5 | Integration | `./scripts/ai-env/ecc doctor --json` across `copilot` & `claude-project` | **PASS** | `checked=2, ok=2, warnings=0, errors=0` |
| 6 | Skill Discovery | All `265` unique skills (`255` ECC + `8` EGM + `2` Gravitas) discoverable with zero duplicates | **PASS** | `265` skills verified; `0` duplicates; `.claude/skills` & `.agents/skills` symlinks and EGM `../../` paths intact |
| 7 | Agent & Command Discovery | Copilot agents (`85`), Copilot prompts (`20`), Claude agents (`86`), Claude commands (`112`) | **PASS** | Frontmatter schemas, `omitClaudeMd: true` Goldfish isolation, and `Prompt Defense Baseline` verified |
| 8 | Hooks & Automation | `.claude/settings.json` hooks + `block-no-verify.js` live smoke test | **PASS** | Safe `git status` allowed; `git commit --no-verify` blocked; `Read(new-app/.env)` deny rules active |
| 9 | MCP Integration | `./scripts/ai-env/ecc-memory-mcp` JSON-RPC 2.0 `initialize` + `tools/list` round-trip | **PASS** | `ecc-memory-vault` exposed `[memory_doctor, memory_read, memory_save, memory_search]` |
| 10 | Functional Workflow 1 | Project Analysis (`gravitas context` on `new-app/src/index.ts` + onboarding/bootstrap skills) | **PASS** | AST/regex symbol/dependency index built & queried cleanly; transient `.gravitas` cleaned |
| 11 | Functional Workflow 2 | Feature Planning (`gravitas decide` + `/egm-draft` + `/plan`) | **PASS** | `planning=deep, verification=impact, delegation=none` |
| 12 | Functional Workflow 3 | Implementation Containment (`gravitas guard` out-of-scope write test) | **PASS** | Deterministically denied write outside `allowed_write_scope` (`Scope violation`) |
| 13 | Functional Workflow 4 & 6 | Debugging, Edge-Cases & Testing (`gravitas edge-cases` + `gravitas validators` on `new-app/`) | **PASS** | Discovered `[eslint, jest, npm-lint, npm-test, npm-typecheck, tsc, vitest]` + generated boundary vectors |
| 14 | Functional Workflow 5 & 8 | Code Review & Security (`agentshield scan --path .claude` + `ecc security-ioc-scan`) | **PASS** | `critical=0` (`defenses=28`); supply-chain IOC scan passed (`343` files inspected) |
| 15 | Functional Workflow 7 | Documentation & Local Relative-Link Integrity (`16` authoritative files) | **PASS** | `0` broken local Markdown links across all `13` Markdown files (`3,340+` lines in `docs/ai-agent-environment/`) |
| 16 | Safety & Non-Regression | `git status --porcelain` on protected paths + `npm --prefix new-app run typecheck` | **PASS** | `0` changes to `new-app/`, `ci.yml`, `SSOT.md`, `CURRENT_STATE_AUDIT.md`, `VALIDATION_AND_READINESS.md`; all `16` `teamwork_preview_*` dirs intact; `tsc --noEmit` passed |
