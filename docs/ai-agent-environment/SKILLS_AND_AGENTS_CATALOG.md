# Skills & Specialized Agents Catalog (`AzureTasks` / 3in1 Task Studio)

This document is the authoritative, ground-truth catalog of every installed **AI skill (`265` total = `255` ECC + `8` EGM + `2` Gravitas)**, **intentionally excluded skill (`77` total = `73` ECC + `4` Gravitas)**, **specialized agent persona (`85` VS Code Copilot / `86` Claude Code = `72` ECC + `9/10` EGM + `4` Gravitas)**, **document evaluation standard (`5` EGM)**, and **contract/evidence JSON schema (`5` Gravitas)** in the `yhsomani/AzureTasks` repository.

- **Parent Overview**: [README.md](./README.md)
- **Commands, Prompts, CLI, MCP & Hooks Reference**: [COMMANDS_AND_HOOKS_REFERENCE.md](./COMMANDS_AND_HOOKS_REFERENCE.md)
- **Google Elephant Goldfish Model (EGM) Guide**: [ELEPHANT_GOLDFISH_GUIDE.md](./ELEPHANT_GOLDFISH_GUIDE.md)
- **Unified Workflows & Troubleshooting**: [UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md](./UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md)
- **Repository Operating Contracts**: [AGENTS.md](../../AGENTS.md) | [CLAUDE.md](../../CLAUDE.md)
- **Normative Product Authorities**: [SSOT.md](../SSOT.md) | [CURRENT_STATE_AUDIT.md](../CURRENT_STATE_AUDIT.md) | [VALIDATION_AND_READINESS.md](../VALIDATION_AND_READINESS.md)
- **Implementation References**: [DEVELOPER_GUIDE.md](../DEVELOPER_GUIDE.md) | [SCRIPT_REFERENCE.md](../SCRIPT_REFERENCE.md)

---

## Inventory Snapshot (`3`-Repository Unified Ecosystem)

| Surface | Count | Canonical Location(s) | Cross-Harness Projections |
|---|---:|---|---|
| **Google EGM Skills** | `8` | `.egm/skills/<id>/SKILL.md` (`v0.1.1` @ `46933754`, Apache-2.0) | Symlinked in `.claude/skills/<id>` and `.agents/skills/<id>`; enabled directly in VS Code via `.vscode/settings.json` |
| **Gravitas Execution & Safety Skills** | `2` | `.gravitas-core/skills/{gravitas,gravitas-highstakes}/SKILL.md` (`v4.0.0` @ `e0d22cd4`, MIT — Research Preview) | Symlinked in `.claude/skills/<id>` and `.agents/skills/<id>`; enabled directly in VS Code via `.vscode/settings.json` |
| **Everything Claude Code (ECC) Installed Skills** | `255` | `.github/skills/<id>/SKILL.md` (`v2.2.3` @ `4adeee67`, MIT) | Symlinked in `.claude/skills/<id>` and `.agents/skills/<id>`; enabled directly in VS Code via `.vscode/settings.json` |
| **Total Installed Skills (Zero Duplicate IDs)** | **`265`** | `.egm/skills/*` + `.gravitas-core/skills/*` + `.github/skills/*` | `0` ID collisions across all harnesses |
| **Excluded Skills (`73` ECC + `4` Gravitas)** | **`77`** | `73` vertical ECC skills in `.tools/ecc/skills/` + `4` repo-only Gravitas micro-skills in `.tools/gravitas-src/skills/` | ECC skills opt-in via `./scripts/ai-env/ecc-install --skills <id>`; Gravitas micro-skills superseded by ECC stack skills |
| **Google EGM Personas** | `10` | `.egm/agents/*.md` | `10` Claude adapters (`.claude/agents/egm-*.md`); `9` Copilot profiles (`.egm/com.github.copilot/agents/*.agent.md`: `egm.agent.md` + `8` Goldfish reviewers) |
| **Gravitas v4 Conditional Specialists** | `4` | `.gravitas-core/agents/{investigator,verifier,impact-auditor,test-adversary}.md` | `4` Copilot profiles (`.gravitas-core/copilot-agents/gravitas-*.agent.md`) + `4` Claude adapters (`.claude/agents/gravitas-*.md`) *(5 legacy v3 docs kept unindexed)* |
| **ECC Specialized Subagents** | `72` | `.github/agents/*.md` & `.claude/agents/*.md` | Copilot frontmatter stripped to `name`/`description`; Claude frontmatter retains `model`/`tools`/`color` |
| **Total Harness Agent Files** | **`85` / `86`** | `85` VS Code Copilot agents (`72` ECC + `9` EGM + `4` Gravitas) | `86` Claude Code agents (`72` ECC + `10` EGM + `4` Gravitas) |
| **Google EGM Document Standards** | `5` | `.egm/resources/document_standards/*.md` | Referenced by path during zero-context Goldfish reviews |
| **Gravitas Contract & Evidence Schemas** | `5` | `.gravitas-core/schemas/*.json` + `.gravitas-core/contract-template.azuretasks.json` | JSON Schema `2020-12` validation for `contract.json`, `evidence.jsonl`, episodes, and benchmarks |

---

## 1. Automatic Discovery & Intelligent Skill Selection Rules

### 1.1 The 8-Step Agent Discovery & Execution Protocol

Every AI coding session (VS Code GitHub Copilot, Claude Code, OpenAI Codex, Gemini/Antigravity) operating in `AzureTasks` **must** execute the following 8-step discovery protocol defined in [AGENTS.md](../../AGENTS.md):

1. **Inspect Normative Authority & Phase Boundary**:
   - Read [docs/README.md](../README.md) first to verify phase-gate status, then inspect relevant requirements (`REQ-*`), journeys (`J01–J14`), screens (`S01–S13`), edge cases (`E-*`), work packages (`W-*`), and open decisions (`DEC-001..DEC-014`) in [SSOT.md](../SSOT.md) and [VALIDATION_AND_READINESS.md](../VALIDATION_AND_READINESS.md).
   - Respect the implementation phase gate: never modify `new-app/src/`, `new-app/package.json`, `new-app/package-lock.json`, `.github/workflows/ci.yml`, or `.db*` files without explicit user authorization tied to `REQ`/`W`/`DEC` IDs.
2. **Classify Task Intent, Domain & Lifecycle Stage**:
   - Determine whether the prompt belongs to **Pre-Code Spec-Driven Development** (ideation, trade-offs, drafting, spec review), **Spec-to-Code Drift Auditing**, **Architecture & Planning**, **Domain/Backend Engineering**, **Database & Persistence**, **Frontend SPA & Accessibility**, **Testing & QA**, **Build/Defect Resolution**, **Security/Config Hardening**, or **Multi-Agent Orchestration**.
3. **Shortlist via the Task-to-Capability Mapping Matrix**:
   - Consult Section 1.3 below (or invoke `/ecc-guide`) to map the classified task to exact installed skills, specialist agents, and slash commands.
4. **Enforce Strict Token-Budget Discipline (Load 1–3 Skills Only)**:
   - Follow ECC's `lean@1` 8,000-token context-budget principle (`context-budget`, `token-budget-advisor`) and Gravitas's zero-LLM planning policy (`./scripts/ai-env/gravitas decide`): **select and read only the 1–3 `SKILL.md` files directly needed for the active task**.
   - **Never** bulk-read unrelated `SKILL.md` directories "just in case". The `265` installed skills are an on-demand library—skill descriptions are indexed lightly by the harness, while full `SKILL.md` bodies are loaded lazily.
5. **Read Canonical Instructions & Define Execution Contracts Before Acting**:
   - Load the chosen `SKILL.md` file(s) (`view` / `Read`). When executing any EGM workflow, read `.egm/resources/execution_instructions.md` and resolve `../../agents/` and `../../resources/` against `<repo>/.egm`. When executing non-trivial code mutations, define a Gravitas task contract (`mode`, `allowed_write_scope`, `AC-*`, `VAL-*` modeled on `.gravitas-core/contract-template.azuretasks.json`), read every target file in full before editing, and never repeat an identical failed command without `./scripts/ai-env/gravitas resolve-failure`.
6. **Apply Deterministic Conflict Precedence**:
   - Resolve competing instructions strictly in this order:
     1. Explicit user safety/scope constraints in the active prompt
     2. [SSOT.md](../SSOT.md) & [docs/README.md](../README.md) phase-gate boundary
     3. [AGENTS.md](../../AGENTS.md) & [CLAUDE.md](../../CLAUDE.md) repository invariants
     4. Gravitas execution contract invariants (`allowed_write_scope`, Read-Before-Write, `gravitas-highstakes` human checkpoint, fresh owned validator `PASS`)
     5. Loaded EGM/ECC `SKILL.md` workflows & path-scoped `.instructions.md` / `.claude/rules/ecc/` rules
     6. General model defaults
7. **Delegate Isolated Subagents Properly**:
   - **EGM Goldfish Rule**: Never simulate a Goldfish review inline in the main **Elephant** conversation. Spawn fresh, read-only subagents with **zero parent conversation history** (`omitClaudeMd: true` in Claude; `include-custom-instructions: false` in Copilot; `fork_turns: "none"` in Codex). If subagent spawning is unavailable in the host harness, halt and report rather than faking isolation.
   - **Gravitas Conditional Specialists Rule**: Spawn `gravitas-investigator` (high-uncertainty recon), `gravitas-impact-auditor` (public API / fan-out `>5` blast radius), `gravitas-test-adversary` (boundary/injection edge cases via `gravitas edge-cases`), and `gravitas-verifier` (independent adversarial `VERDICT: PASS|FAIL` completion gate) when `gravitas decide` or task risk calls for them.
   - **ECC Specialist Rule**: Dispatch parallel read-only reviewers (`code-reviewer`, `typescript-reviewer`, `react-reviewer`, `database-reviewer`, `security-reviewer`, `silent-failure-hunter`) for multi-dimension diff verification (`/orch-review`).
8. **Verify Incrementally with Tamper-Evident Proof & Report Transparently**:
   - Run the smallest targeted verification command (`npm --prefix new-app run typecheck`, targeted `vitest run`, `./scripts/ai-env/gravitas validator`, `./scripts/ai-env/ecc doctor`, or `./scripts/ai-env/agentshield scan`) and state in the final summary exactly which skills, agents, and commands were loaded and executed.

### 1.2 Cross-Harness Deduplication & Token Hygiene Mechanics

- **Zero Duplicate Skill Loading in VS Code**: `.vscode/settings.json` sets `"chat.agentSkillsLocations": { ".github/skills": true, ".egm/skills": true, ".gravitas-core/skills": true, ".claude/skills": false, ".claude/.agents/skills": false, ".agents/skills": false }` and `"chat.agentFilesLocations": { ".github/agents": true, ".egm/com.github.copilot/agents": true, ".gravitas-core/copilot-agents": true, ".claude/agents": false, ".agents/agents": false }`. Copilot indexes each of the `265` skills and `85` Copilot agents exactly once while `.claude/skills/*` and `.agents/skills/*` remain valid symlinks for Claude Code, Codex, and Gemini/Antigravity.
- **MCP Schema Discipline**: Only `1` local, zero-secret stdio MCP server (`ecc-memory` via `./scripts/ai-env/ecc-memory-mcp`) is enabled by default in `.vscode/mcp.json` and `.mcp.json` (well below ECC's `<10` MCP warning ceiling; both EGM and Gravitas mount `0` MCP servers), preserving maximum context window capacity for `SSOT.md` and `new-app/` source analysis.
- **Compaction Safety (`strategic-compact` + `gravitas summarize`)**: Before compacting long sessions (`/compact`), persist intermediate plans, checklists, or execution contracts to `docs/egm-artifacts/`, `.ecc-memory/`, or `./scripts/ai-env/gravitas summarize --session-dir <dir>` so architectural and verification state survives context summarization.

### 1.3 Comprehensive Task-to-Capability Mapping Table

| Engineering Domain / Task | Primary Installed Skills (`SKILL.md`) | Specialist Agents | VS Code Copilot Prompt | Claude Code Command / CLI |
|---|---|---|---|---|
| **1. Project Architecture & Onboarding** | `.github/skills/codebase-onboarding`, `.github/skills/repo-scan`, `.github/skills/architecture-decision-records`, `.egm/skills/egm-bootstrap`, `.gravitas-core/skills/gravitas`, `.github/skills/context-and-decisions` | `architect`, `code-architect`, `code-explorer`, `gravitas-investigator`, `egm-bootstrap-orchestrator` | `/egm-bootstrap`, `/gravitas-contract`, `/plan`, `/ecc-guide` | `/egm-bootstrap`, `/gravitas-context`, `/plan`, `/update-codemaps` |
| **2. Spec Brainstorming & Drafting (`DEC-001..DEC-014`)** | `.egm/skills/egm-brainstorm`, `.egm/skills/egm-draft`, `.egm/skills/egm-review`, `.egm/skills/egm-review-loop`, `.egm/skills/egm-resolve`, `.github/skills/intent-driven-development` | `egm-synthesizer`, `egm-zoom-out`, `egm-comprehension`, `egm-design`, `egm-structural`, `egm-style`, `egm-implementation-readiness`, `egm-codebase-details`, `egm-inventive-catalyst` | `/egm-brainstorm`, `/egm-draft`, `/egm-review`, `/egm-resolve` | `/egm-brainstorm`, `/egm-draft`, `/egm-review`, `/egm-review-loop`, `/egm-resolve`, `/prp-prd` |
| **3. Execution Contracts, Blast-Radius & High-Stakes Gates** | `.gravitas-core/skills/gravitas`, `.gravitas-core/skills/gravitas-highstakes`, `.github/skills/change-impact`, `.github/skills/safety-guard` | `gravitas-investigator`, `gravitas-impact-auditor`, `gravitas-verifier` | `/gravitas-contract`, `/gravitas-highstakes`, `/gravitas-verify` | `/gravitas-decide`, `/gravitas-context`, `/gravitas-validators`, `/gravitas-highstakes`, `/gravitas-verify` |
| **4. Frontend Development (`React 19` / `Vite 8` / `Tailwind 4` / a11y)** | `.github/skills/react-patterns`, `.github/skills/vite-patterns`, `.github/skills/frontend-patterns`, `.github/skills/frontend-a11y`, `.github/skills/accessibility`, `.github/skills/design-system`, `.github/skills/frontend-design-direction`, `.github/skills/make-interfaces-feel-better`, `.github/skills/ui-canvas` | `react-reviewer`, `a11y-architect`, `react-build-resolver`, `gan-evaluator` | `/tdd`, `/plan`, `/code-review` | `/react-test`, `/react-review`, `/react-build`, `/ui-canvas`, `./scripts/ai-env/ecc-ui-canvas` |
| **5. Backend & Hexagonal Architecture (`Express 5` / use-cases / ports)** | `.github/skills/hexagonal-architecture`, `.github/skills/typescript-patterns`, `.github/skills/backend-patterns`, `.github/skills/api-design`, `.github/skills/contract-first`, `.github/skills/error-handling`, `.gravitas-core/skills/gravitas` | `architect`, `code-architect`, `typescript-reviewer`, `type-design-analyzer`, `silent-failure-hunter`, `gravitas-impact-auditor` | `/gravitas-contract`, `/plan`, `/tdd`, `/code-review` | `/feature-dev`, `/gravitas-decide`, `/plan`, `/code-review`, `/multi-backend` |
| **6. Database & Migrations (`better-sqlite3` / `pg` / `Drizzle`)** | `.github/skills/database-migrations`, `.github/skills/postgres-patterns`, `.github/skills/prisma-patterns`, `.github/skills/redis-patterns`, `.gravitas-core/skills/gravitas-highstakes` | `database-reviewer`, `architect`, `gravitas-impact-auditor` | `/gravitas-highstakes`, `/plan`, `/tdd`, `/security-review` | `/gravitas-highstakes`, `/plan`, `/code-review`, `npm --prefix new-app run verify:db` |
| **7. Security Assessment & Agent Config Hardening** | `.github/skills/security-review`, `.github/skills/web-perimeter-owasp-2025-audit`, `.gravitas-core/skills/gravitas-highstakes`, `.github/skills/agent-security-hardening`, `.github/skills/security-scan`, `.github/skills/gateguard`, `.github/skills/safety-guard`, `.github/skills/mcp-dependency-review` | `security-reviewer`, `gravitas-test-adversary`, `gravitas-impact-auditor` | `/security-review`, `/gravitas-highstakes` | `/security-scan`, `/gravitas-highstakes`, `./scripts/ai-env/agentshield scan --path .claude`, `./scripts/ai-env/ecc security-ioc-scan` |
| **8. Debugging & Build Fixing (`tsc` / `Vite` / runtime)** | `.egm/skills/egm-lite`, `.gravitas-core/skills/gravitas`, `.github/skills/orch-fix-defect`, `.github/skills/error-handling`, `.github/skills/agent-introspection-debugging` | `build-error-resolver`, `react-build-resolver`, `silent-failure-hunter`, `gravitas-investigator` | `/build-fix`, `/egm-lite`, `/gravitas-verify` | `/build-fix`, `/react-build`, `/orch-fix-defect`, `/egm-lite`, `./scripts/ai-env/gravitas repro` |
| **9. Unit, Integration, Adversarial & Playwright E2E Testing** | `.github/skills/tdd-workflow`, `.github/skills/react-testing`, `.github/skills/e2e-testing`, `.gravitas-core/skills/gravitas`, `.github/skills/verification-loop`, `.github/skills/browser-qa`, `.github/skills/test-collaboration`, `.github/skills/module-regression` | `tdd-guide`, `e2e-runner`, `pr-test-analyzer`, `gravitas-test-adversary`, `gravitas-verifier` | `/tdd`, `/test-coverage`, `/quality-gate`, `/gravitas-verify` | `/test-coverage`, `/react-test`, `/quality-gate`, `/gravitas-verify`, `./scripts/ai-env/gravitas edge-cases` |
| **10. Code Review & PR Verification** | `.github/skills/santa-method`, `.github/skills/delivery-gate`, `.gravitas-core/skills/gravitas`, `.github/skills/conventional-commit-review`, `.github/skills/change-impact` | `code-reviewer`, `typescript-reviewer`, `react-reviewer`, `database-reviewer`, `security-reviewer`, `silent-failure-hunter`, `gravitas-verifier`, `comment-analyzer`, `type-design-analyzer`, `commit-reviewer` | `/code-review`, `/orch-review`, `/gravitas-verify` | `/code-review`, `/orch-review`, `/review-pr`, `/gravitas-verify`, `/astra-review`, `/santa-loop` |
| **11. Documentation & Spec-to-Code Drift Detection** | `.egm/skills/egm-drift-report`, `.github/skills/living-docs-governance`, `.github/skills/docs-governance`, `.github/skills/module-governance`, `.github/skills/architecture-decision-records` | `doc-updater`, `docs-lookup`, `egm-codebase-details`, `egm-implementation-readiness`, `spec-miner` | `/egm-drift-report` | `/egm-drift-report`, `/update-docs`, `/update-codemaps` |
| **12. Refactoring & Dead-Code Cleanup** | `.egm/skills/egm-lite`, `.gravitas-core/skills/gravitas`, `.github/skills/orch-refine-code`, `.github/skills/plankton-code-quality`, `.github/skills/inherit-legacy-style` | `refactor-cleaner`, `code-simplifier`, `gravitas-impact-auditor`, `gravitas-verifier` | `/refactor`, `/egm-lite`, `/gravitas-contract` | `/refactor-clean`, `/orch-refine-code`, `/egm-lite`, `/gravitas-context` |
| **13. Performance & Latency Optimization** | `.github/skills/react-performance`, `.github/skills/latency-critical-systems`, `.github/skills/benchmark`, `.github/skills/benchmark-methodology`, `.github/skills/benchmark-optimization-loop`, `.github/skills/data-throughput-accelerator`, `.github/skills/parallel-execution-optimizer` | `performance-optimizer` | `/quality-gate` | `/quality-gate`, `/model-route`, `/cost-report` |
| **14. Multi-Step Orchestration & Cross-Session Memory** | `.github/skills/blueprint`, `.github/skills/plan-orchestrate`, `.gravitas-core/skills/gravitas`, `.github/skills/orch-pipeline`, `.github/skills/orch-add-feature`, `.github/skills/orch-change-feature`, `.github/skills/orch-build-mvp`, `.github/skills/team-agent-orchestration`, `.github/skills/unified-memory`, `.github/skills/plan-canvas` | `planner`, `loop-operator`, `gan-planner`, `gan-generator`, `gan-evaluator`, `gravitas-verifier` | `/plan`, `/gravitas-contract`, `/orch-review` | `/orch-add-feature`, `/orch-change-feature`, `/plan-canvas`, `/epic-decompose`, `/loop-start`, `./scripts/ai-env/ecc memory` |

### 1.4 End-to-End Multi-Skill Composition (`EGM` + `Gravitas` + `ECC` Unified Pipeline)

The three repositories are **strictly orthogonal lifecycle layers** that compose sequentially on complex `AzureTasks` initiatives without overlapping responsibilities:

1. **Stage 1 — Pre-Code Spec Authoring & Zero-Context Goldfish Verification (`EGM v0.1.1`)**:
   - Run `/egm-brainstorm` (`egm-brainstorm`) -> `/egm-draft` (`egm-draft`) -> `/egm-review` (`egm-review` + 8 isolated Goldfish personas) -> `/egm-resolve` (`egm-resolve`) to settle `DEC-001..DEC-014` trade-offs with explicit human decisions and author a zero-ambiguity spec in `docs/egm-artifacts/` aligned with [SSOT.md](../SSOT.md).
2. **Stage 2 — Deterministic Execution Contract, Ceremony Policy & High-Stakes Gate (`Gravitas v4.0.0`)**:
   - Invoke `/gravitas-contract` (`gravitas` skill) to run zero-LLM `./scripts/ai-env/gravitas decide --signals '...'` and `./scripts/ai-env/gravitas context --root new-app --changed ... --depth dependency`, compiling the EGM spec's `Target Scope & File Boundary` into an explicit `contract.json` (`mode`, `allowed_write_scope`, `AC-001..`, `VAL-001..` modeled on `.gravitas-core/contract-template.azuretasks.json`).
   - If the work touches credentials (`DEC-002`), SQLite/Postgres schemas (`DEC-003`), or CI/CD, load `gravitas-highstakes` (`/gravitas-highstakes`) + `gravitas-impact-auditor` to produce a blast-radius map, dry-run plan, rollback script, and explicit human checkpoint before any mutation.
3. **Stage 3 — Stack-Native Domain, Persistence & UI Implementation (`ECC v2.2.3`)**:
   - Load only the `1–3` domain skills required for the active slice—for example, `hexagonal-architecture` + `postgres-patterns` / `database-migrations` + `react-patterns` + `tdd-workflow` (`tdd-guide`)—while Gravitas's 6 invariants enforce Read-Before-Write, `allowed_write_scope` containment, and anti-exact-retry (`gravitas resolve-failure`).
4. **Stage 4 — Adversarial Boundary Testing & Security Review (`ECC` + `Gravitas`)**:
   - Generate deterministic boundary/injection seeds via `./scripts/ai-env/gravitas edge-cases --seeds '...'` (`gravitas-test-adversary`), run `/security-review` (`security-review` + `security-reviewer`), and execute `/orch-review` (`typescript-reviewer`, `react-reviewer`, `database-reviewer`, `silent-failure-hunter`).
5. **Stage 5 — Tamper-Evident Completion Proof & Spec-to-Code Drift Check (`Gravitas` + `EGM`)**:
   - Run `/gravitas-verify` (`./scripts/ai-env/gravitas validator` + `./scripts/ai-env/gravitas verify` + `gravitas-verifier`) so fresh post-mutation validator `PASS` entries (`timestamp > last_write_time`) are recorded in the SHA-256 hash-chained evidence ledger (`.tools/gravitas-anchors/`) with `VERDICT: PASS`, then run `/egm-drift-report` (`egm-drift-report`) to confirm zero divergence against [SSOT.md](../SSOT.md).

---

## 2. Complete Installed Skills Catalog (`265` Skills = `8` EGM + `2` Gravitas + `255` ECC)

### 2.1 Google Elephant Goldfish Model (EGM) Skills (`8` Installed Skills)

All `8` EGM skills originate from `google/elephant-goldfish-model` (`v0.1.1`, commit `46933754e63c0424daa9c270d7e0734245d79560`, Apache-2.0). Every EGM `SKILL.md` declares `disable-model-invocation: true` in YAML frontmatter so coding models never trigger multi-stage SDD gates silently; they activate only when explicitly invoked via slash prompt/command or when the agent explicitly reads the `SKILL.md` file at the user's request. All relative `../../agents/` and `../../resources/` references resolve against `<repo>/.egm`, and generated artifacts default to `docs/egm-artifacts/`.

#### 1. `egm-brainstorm` — Interactive Concept Drilling & 7-Lens Goldfish Shootdown
- **Name / ID**: `egm-brainstorm`
- **Source**: Google EGM `v0.1.1` (`Apache-2.0`)
- **Purpose**: Phase 1 Spec-Driven Development ideation workflow that replaces premature coding with structured, open-ended **Elephant** problem drilling followed by a parallel 7-lens **Goldfish** adversarial shootdown (`Mode: BRAINSTORM`).
- **Capabilities & Artifacts**:
  - Conducts single-question-per-turn structured interviews without sycophantic filler or `(Recommended)` bias.
  - Enforces a readiness gate before dispatching 7 stateless Goldfish brainstorm lenses in parallel (`egm-zoom-out` [YAGNI/contrarian], `egm-comprehension` [UX/ergonomics], `egm-design` [cost/quota/bottlenecks], `egm-structural` [tech debt/coupling], `egm-style` [scope precision], `egm-implementation-readiness` [migration/rollback], `egm-inventive-catalyst` [TRIZ contradiction elimination] / `egm-codebase-details` [3 AM debuggability]).
  - Writes `docs/egm-artifacts/concepts_brief.md` (or an RFC draft) instead of dumping multi-page prose into chat.
- **Locations**: Canonical `.egm/skills/egm-brainstorm/SKILL.md` | Symlinks `.claude/skills/egm-brainstorm`, `.agents/skills/egm-brainstorm`
- **Activation**: Explicit user invocation (`disable-model-invocation: true`).
- **Usage & Supported Commands**:
  - VS Code Copilot: `/egm-brainstorm <topic or DEC-* ID>` (`.github/prompts/egm-brainstorm.prompt.md`)
  - Claude Code: `/egm-brainstorm <topic or DEC-* ID>` (`.claude/commands/egm-brainstorm.md`)
- **When to Use vs. When Not to Use**:
  - **When to use**: Ambiguous requirements, open `DEC-001..DEC-014` architecture decisions, or multi-surface features where problem framing and hidden failure modes have not been settled.
  - **When not to use**: Trivial single-file bugfixes, typos, or already-approved specs ready for `/gravitas-contract` and `/tdd`.
- **Inputs & Outputs**:
  - **Inputs**: Problem statement, `DEC-*` ID, or initial idea + interactive human interview answers.
  - **Outputs**: `docs/egm-artifacts/concepts_brief.md` (synthesized problem framing + 7-lens Goldfish brainstorm shootdown).
- **Dependencies**: `.egm/resources/execution_instructions.md`, `.egm/agents/*.md`, `.egm/resources/document_standards/heilmeier-standard.md`, host subagent spawn capability.
- **Practical Example in `AzureTasks`**:
  - `/egm-brainstorm Resolve DEC-002 OS-native credential custody (macOS Keychain / Windows DPAPI / Linux Secret Service) for Azure DevOps PAT references without plaintext fallback in new-app` -> interviews operator on rotation/revocation/headless failure modes, runs 7 Goldfish lenses, and writes `docs/egm-artifacts/concepts_brief.md`.
- **Limitations**: Requires fresh-context subagent support for the Goldfish shootdown stage; never edits application code under `new-app/`.

#### 2. `egm-draft` — Section-by-Section Specification Authoring
- **Name / ID**: `egm-draft`
- **Source**: Google EGM `v0.1.1` (`Apache-2.0`)
- **Purpose**: Phase 2 specification compiler that transforms `concepts_brief.md`, a discussion summary, or chat requirements into a rigorous engineering design document with explicit human trade-off gates.
- **Capabilities & Artifacts**:
  - Polymorphic intake (`concepts_brief.md` -> `discussion_summary.md` -> live user prompt).
  - Compiles sections sequentially using `.egm/skills/egm-draft/references/design_doc.md`: `Overview & Goals`, `Technical Plan`, `Alternatives Considered`, and `## Detailed Implementation Plan` (establishing the semantic boundary between `FeatureRange` `1..L-1` and `DetailedRange` `L..End`).
  - Enforces **Human Trade-Off Ownership**: whenever multiple defensible options exist, presents up to 3 unranked options with concrete failure modes and **refuses to choose on the human's behalf** even if asked to "just pick one".
  - Runs contradiction check against `concepts_brief.md` and `docs/SSOT.md`; writes `docs/egm-artifacts/design_draft.md` (or target spec path).
- **Locations**: Canonical `.egm/skills/egm-draft/SKILL.md` | Symlinks `.claude/skills/egm-draft`, `.agents/skills/egm-draft`
- **Activation**: Explicit user invocation (`disable-model-invocation: true`).
- **Usage & Supported Commands**:
  - VS Code Copilot: `/egm-draft [brief-path or feature]` (`.github/prompts/egm-draft.prompt.md`)
  - Claude Code: `/egm-draft [brief-path or feature]` (`.claude/commands/egm-draft.md`)
- **When to Use vs. When Not to Use**:
  - **When to use**: Compiling an approved `concepts_brief.md` or architectural decision into a reviewable specification with explicit `FeatureRange` and `## Detailed Implementation Plan` (`Target Scope & File Boundary`).
  - **When not to use**: Small localized fixes (use `/egm-lite`) or active implementation phases (use `gravitas` + ECC skills).
- **Inputs & Outputs**:
  - **Inputs**: `docs/egm-artifacts/concepts_brief.md` (or discussion summary / prompt) + human trade-off selections (`Option A/B/C`).
  - **Outputs**: `docs/egm-artifacts/design_draft.md` (or named target spec file).
- **Dependencies**: `.egm/resources/execution_instructions.md`, `.egm/skills/egm-draft/references/design_doc.md`, `git config user.name` (or `GIT_AUTHOR_NAME`).
- **Practical Example in `AzureTasks`**:
  - `/egm-draft Draft the server-owned immutable plan and durable execution/reconciliation state machine spec for J05–J08 aligned with SSOT.md and DEC-003` -> authors spec in `docs/egm-artifacts/immutable-plan-reconciliation.md` with `Target Scope & File Boundary` and zero edits to `new-app/src/`.
- **Limitations**: Design-only scope guard strictly forbids modifying production application code during drafting.

#### 3. `egm-review` — Isolated 5-Stage Adversarial Goldfish Verification Pipeline
- **Name / ID**: `egm-review`
- **Source**: Google EGM `v0.1.1` (`Apache-2.0`)
- **Purpose**: Phase 3 orchestrator that stress-tests a design document or `SSOT.md` section across 5 sequential/parallel zero-context **Goldfish** review stages (`Stages 5..9`) without parent conversation bias.
- **Capabilities & Artifacts**:
  - Supports presets (`interactive`, `uninterrupted`, `feature_spec`, `implementation`) and semantic range splitting (`FeatureRange` vs. `DetailedRange`).
  - **Stage 5 (Initial Zoom Out)**: `egm-zoom-out` + `egm-inventive-catalyst` on full doc -> `zoom_out_report.md`.
  - **Stage 6 (Comprehension Test)**: `egm-comprehension` on `FeatureRange` & `DetailedRange` with **no** `GoldfishContext` and **no** rubric (must produce verbatim 2-part naive paraphrase first) -> `comprehension_report.md`.
  - **Stage 7 (Critic Review)**: `egm-design` + `egm-structural` + `egm-style` on `FeatureRange` via `egm-review-loop` -> `critic_report.md`.
  - **Stage 8 (Intermediate Zoom Out)**: `egm-zoom-out` auditing bloat introduced during Stages 6–7 -> `intermediate_zoom_out_report.md`.
  - **Stage 9 (Implementation Readiness)**: `egm-implementation-readiness` + `egm-codebase-details` + `egm-style` on `DetailedRange` checking live `new-app/` symbol/file accuracy and Zero-Decision Rule -> `implementation_readiness_report.md` (or `consolidated_review_report.md`).
- **Locations**: Canonical `.egm/skills/egm-review/SKILL.md` | Symlinks `.claude/skills/egm-review`, `.agents/skills/egm-review`
- **Activation**: Explicit user invocation (`disable-model-invocation: true`).
- **Usage & Supported Commands**:
  - VS Code Copilot: `/egm-review <doc-path> [preset]` (`.github/prompts/egm-review.prompt.md`)
  - Claude Code: `/egm-review <doc-path> [preset]` (`.claude/commands/egm-review.md`)
- **When to Use vs. When Not to Use**:
  - **When to use**: Stress-testing a drafted engineering design doc or normative `SSOT.md` section with zero-context adversarial reviewers before locking an execution contract.
  - **When not to use**: Reviewing raw source code diffs without a spec (use `/code-review`, `/orch-review`, or `/egm-lite` Phase 4).
- **Inputs & Outputs**:
  - **Inputs**: Target Markdown specification path + preset (`interactive` | `uninterrupted` | `feature_spec` | `implementation`).
  - **Outputs**: Stage reports (`zoom_out_report.md`, `comprehension_report.md`, `critic_report.md`, `intermediate_zoom_out_report.md`, `implementation_readiness_report.md` / `consolidated_review_report.md`) in `docs/egm-artifacts/`.
- **Dependencies**: `.egm/resources/execution_instructions.md`, `.egm/skills/egm-review-loop/SKILL.md`, `.egm/agents/*.md`, `.egm/resources/document_standards/*.md`.
- **Practical Example in `AzureTasks`**:
  - `/egm-review docs/SSOT.md feature_spec` or `/egm-review docs/egm-artifacts/immutable-plan-reconciliation.md interactive` -> dispatches zero-history Goldfish subagents against `new-app/src/` and writes stage reports to `docs/egm-artifacts/`.
- **Limitations**: Halts rather than simulating reviews inline if the host environment cannot spawn isolated read-only subagents; max 1 re-audit per stage in orchestrated mode.

#### 4. `egm-review-loop` — Iterative Multi-Round Adversarial Convergence Engine
- **Name / ID**: `egm-review-loop`
- **Source**: Google EGM `v0.1.1` (`Apache-2.0`)
- **Purpose**: Configurable multi-round Goldfish review state machine used standalone or as the engine inside Stages 7 and 9 of `egm-review`.
- **Capabilities & Artifacts**:
  - Accepts `TargetFile`, `SemanticTarget` (`FeatureRange` / `DetailedRange` / full), `Reviewers`, `Standards`, and `GoldfishContext`.
  - Re-scans line numbers before every round, tracks settled vs. newly introduced findings, detects churn/oscillation, enforces convergence (**2 consecutive clean rounds** with zero `🔴 Blocker` / `🟡 Major` findings), and caps execution at **5 rounds**.
- **Locations**: Canonical `.egm/skills/egm-review-loop/SKILL.md` | Symlinks `.claude/skills/egm-review-loop`, `.agents/skills/egm-review-loop`
- **Activation**: Explicit user invocation in Claude Code (`/egm-review-loop`) or read inline by the parent agent during `/egm-review`.
- **Usage & Supported Commands**:
  - Claude Code: `/egm-review-loop <target-file> [reviewers/standards]` (`.claude/commands/egm-review-loop.md`)
  - VS Code Copilot: Invoked automatically inside `/egm-review` (or by instructing Copilot to read `.egm/skills/egm-review-loop/SKILL.md`).
- **When to Use vs. When Not to Use**:
  - **When to use**: Iteratively auditing a specific semantic range (`FeatureRange` or `DetailedRange`) with selected Goldfish personas until 2 consecutive clean rounds (`0` Blocker / Major findings) are achieved.
  - **When not to use**: Single-pass full-pipeline spec verification (use `/egm-review`) or general code linting.
- **Inputs & Outputs**:
  - **Inputs**: `TargetFile`, `SemanticTarget`, `Reviewers`, `Standards`, and optional `GoldfishContext`.
  - **Outputs**: Converged round-by-round critic/readiness report in `docs/egm-artifacts/`.
- **Dependencies**: `.egm/resources/execution_instructions.md`, `.egm/agents/*.md`, `.egm/resources/document_standards/*.md`.
- **Practical Example in `AzureTasks`**:
  - `/egm-review-loop docs/egm-artifacts/immutable-plan-reconciliation.md reviewers=egm-implementation-readiness,egm-codebase-details standard=implementation-readiness-standard.md` -> iterates until 2 clean rounds confirm every `new-app/src/` path and schema invariant is decision-complete.
- **Limitations**: Because `disable-model-invocation: true` blocks nested `Skill` tool calls in Claude Code, parent agents must `Read` `.egm/skills/egm-review-loop/SKILL.md` and execute its loop steps directly.

#### 5. `egm-resolve` — Elephant-Context Finding Triage & Spec Resolution
- **Name / ID**: `egm-resolve`
- **Source**: Google EGM `v0.1.1` (`Apache-2.0`)
- **Purpose**: Phase 4 resolution workflow where the full-context **Elephant** evaluates stateless Goldfish review findings against project history, `SSOT.md`, and prior human decisions.
- **Capabilities & Artifacts**:
  - Classifies every Goldfish finding into one of 4 dispositions:
    1. `PROPOSE FIX` — Valid defect with a concrete spec edit
    2. `CONTEST` — Goldfish lacked broader project context (`SSOT.md` / intentional non-goal); Elephant defends current design
    3. `ESCALATE` — Genuine architectural trade-off requiring human decision (`DEC-*`)
    4. `DECLINE` — Out-of-scope or stylistic nit contradicting project conventions
  - Writes `docs/egm-artifacts/goldfish_review_report.md` and presents structured batch (`auto accept`, `continue`) or item-by-item (`interactive breakdown`) human approval gates before mutating the target spec, then marks `Status: resolved`.
- **Locations**: Canonical `.egm/skills/egm-resolve/SKILL.md` | Symlinks `.claude/skills/egm-resolve`, `.agents/skills/egm-resolve`
- **Activation**: Explicit user invocation (`disable-model-invocation: true`).
- **Usage & Supported Commands**:
  - VS Code Copilot: `/egm-resolve [report-or-spec-path]` (`.github/prompts/egm-resolve.prompt.md`)
  - Claude Code: `/egm-resolve [report-or-spec-path]` (`.claude/commands/egm-resolve.md`)
- **When to Use vs. When Not to Use**:
  - **When to use**: Immediately after `/egm-review` or `/egm-review-loop` so the full-context Elephant can triage stateless Goldfish findings against `SSOT.md` and project history.
  - **When not to use**: Before any Goldfish review report exists, or when attempting to silently override `ESCALATE` human decisions.
- **Inputs & Outputs**:
  - **Inputs**: Goldfish review report(s) in `docs/egm-artifacts/` + target specification + `docs/SSOT.md` context + human batch/item approvals.
  - **Outputs**: `docs/egm-artifacts/goldfish_review_report.md` (`PROPOSE FIX` / `CONTEST` / `ESCALATE` / `DECLINE`) + updated target spec (`Status: resolved`).
- **Dependencies**: Existing Goldfish report(s) in `docs/egm-artifacts/`, `.egm/resources/execution_instructions.md`, `docs/SSOT.md`.
- **Practical Example in `AzureTasks`**:
  - `/egm-resolve docs/egm-artifacts/critic_report.md` -> contests false-positive multi-tenant auth complaints by citing `SSOT.md` loopback Local Operator scope (`DEC-011`), escalates unresolved credential storage edge cases (`DEC-002`), and applies approved spec fixes.
- **Limitations**: Never auto-resolves `ESCALATE` architectural trade-offs without human input.

#### 6. `egm-lite` — 5-Phase Rapid Checklist & Adversarial Diff Review
- **Name / ID**: `egm-lite`
- **Source**: Google EGM `v0.1.1` (`Apache-2.0`)
- **Purpose**: Lightweight 5-phase SDD + adversarial diff-review state machine designed for bounded bug fixes, small refactors, and standalone PR/diff reviews without full RFC overhead.
- **Capabilities & Artifacts**:
  - **Phase 1 (Critique Pause)**: Challenges framing/XY problems -> `egm_lite_alternatives.md`.
  - **Phase 2A/2B (Checklist & Optional Spec Review)**: Produces `egm_lite_checklist.md` tagging unverified codebase assumptions with `[⚠️ UNVERIFIED]` and acknowledged constraints with `[⏳ ACK]`; optionally dispatches Goldfish checklist review.
  - **Phase 3 (Scoped Execution)**: Records starting Git SHA baseline, edits strictly within checklist scope (when authorized past `docs/README.md` phase gate), runs targeted `npm --prefix new-app` checks.
  - **Phase 4 (Adversarial Diff Review)**: Spawns fresh-context read-only Goldfish reviewers on `git diff` (also works standalone on any existing diff/PR without Phases 1–3).
  - **Phase 5 (Post-Review Resolution)**: Triages diff findings with the user.
- **Locations**: Canonical `.egm/skills/egm-lite/SKILL.md` | Symlinks `.claude/skills/egm-lite`, `.agents/skills/egm-lite`
- **Activation**: Explicit user invocation (`disable-model-invocation: true`).
- **Usage & Supported Commands**:
  - VS Code Copilot: `/egm-lite <bugfix, refactor, or diff target>` (`.github/prompts/egm-lite.prompt.md`)
  - Claude Code: `/egm-lite <bugfix, refactor, or diff target>` (`.claude/commands/egm-lite.md`)
- **When to Use vs. When Not to Use**:
  - **When to use**: Bounded bugfixes, small refactors, or standalone adversarial `git diff` reviews where a full 4-skill SDD cycle is unnecessary overhead.
  - **When not to use**: Cross-cutting architectural changes or open `DEC-*` design choices (use `/egm-brainstorm` -> `/egm-draft` -> `/gravitas-contract`).
- **Inputs & Outputs**:
  - **Inputs**: Bug symptom, bounded refactor target, or staged/branch `git diff`.
  - **Outputs**: `egm_lite_alternatives.md`, `egm_lite_checklist.md`, scoped diff (when authorized), and Goldfish diff review findings.
- **Dependencies**: `.egm/resources/execution_instructions.md`, `.egm/agents/*.md`, `git`, `docs/README.md` phase-gate check.
- **Practical Example in `AzureTasks`**:
  - Once implementation is authorized for `new-app/`: `/egm-lite Fix tsconfig.test.json obsolete bypassRules and personKey fixture type errors in new-app/tests` -> builds `docs/egm-artifacts/egm_lite_checklist.md`, verifies `npm --prefix new-app run typecheck:tests`, and runs a fresh Goldfish diff audit.
- **Limitations**: Phase 3 code edits remain gated by `docs/README.md` until implementation is explicitly approved by the user; Phases 1, 2, and standalone Phase 4 diff reviews are read-only safe anytime.

#### 7. `egm-bootstrap` — Bottom-Up "Peanuts and Hay" Codebase Contract Generator
- **Name / ID**: `egm-bootstrap`
- **Source**: Google EGM `v0.1.1` (`Apache-2.0`)
- **Purpose**: Bottom-up repository onboarding generator that builds verifiable component contracts (**Peanuts**: leaf module docs citing `Interface`, `Invariants`, and `Side Effects` with `[file:symbol]` references) and architectural rollups (**Hay**: directory/root index maps).
- **Capabilities & Artifacts**:
  - Performs BFS directory discovery (honoring `.gitignore` and `.egmignore`), triggers a safety confirmation gate if `>15` subdirectories are targeted, and partitions trees across up to 5 parallel workers (`egm-bootstrap-orchestrator`) and ~1,500-line AST-chunked `goldfish-explorer` scouts.
  - Supports `target_filename` override (e.g., `EGM_CONTRACT.md`) so human-authored `README.md` and normative `docs/*.md` files are never overwritten accidentally.
- **Locations**: Canonical `.egm/skills/egm-bootstrap/SKILL.md` | Symlinks `.claude/skills/egm-bootstrap`, `.agents/skills/egm-bootstrap`
- **Activation**: Explicit user invocation (`disable-model-invocation: true`).
- **Usage & Supported Commands**:
  - VS Code Copilot: `/egm-bootstrap <subdir> [target_filename=EGM_CONTRACT.md]` (`.github/prompts/egm-bootstrap.prompt.md`)
  - Claude Code: `/egm-bootstrap <subdir> [target_filename=EGM_CONTRACT.md]` (`.claude/commands/egm-bootstrap.md`)
- **When to Use vs. When Not to Use**:
  - **When to use**: Generating verifiable bottom-up `[file:symbol]` component contracts (`EGM_CONTRACT.md`) for an unfamiliar or undocumented source subtree.
  - **When not to use**: Overwriting human-curated `README.md` or normative `docs/SSOT.md` files, or scanning `node_modules/` / `.tools/`.
- **Inputs & Outputs**:
  - **Inputs**: Target directory path + `target_filename` (default `EGM_CONTRACT.md` in `AzureTasks`).
  - **Outputs**: Leaf "Peanut" contract docs (`Interface`, `Invariants`, `Side Effects`) and directory "Hay" index rollups.
- **Dependencies**: `.egm/resources/execution_instructions.md`, `.egm/skills/egm-bootstrap/references/templates.md`, `.egm/skills/egm-bootstrap/references/worker-return.schema.json`, `.egm/agents/bootstrap_orchestrator.md`.
- **Practical Example in `AzureTasks`**:
  - `/egm-bootstrap new-app/src/domain target_filename=EGM_CONTRACT.md` (writing output under `docs/egm-artifacts/` during documentation phase) -> extracts exact `[file:symbol]` domain entity invariants and side-effect boundaries without touching `docs/README.md` or `new-app/src/`.
- **Limitations**: Must skip `node_modules/`, `dist/`, `.tools/`, `playwright-report/`, `new-app/.env`, and `*.db*` SQLite files; in `AzureTasks`, never overwrite `docs/README.md` or root `README.md` without explicit user instruction.

#### 8. `egm-drift-report` — Specification-to-Code Divergence Auditor
- **Name / ID**: `egm-drift-report`
- **Source**: Google EGM `v0.1.1` (`Apache-2.0`)
- **Purpose**: Phase 5 post-implementation / brownfield governance skill that audits checked-in specifications (`docs/SSOT.md`, `docs/egm-artifacts/*.md`) against live source code (`new-app/src/`, `new-app/scripts/`) to surface unimplemented requirements, schema mismatches, silent shortcuts, and architectural drift.
- **Capabilities & Artifacts**:
  - Dispatches read-only Goldfish auditors (`egm-codebase-details`, `egm-implementation-readiness`) comparing documented contracts against actual code symbols, HTTP routes, and tests.
  - Writes a dated `{YYYY-MM-DD}_DRIFT_REPORT.md` inside `docs/egm-artifacts/` categorizing missing features, behavioral contradictions, and undocumented code behavior.
- **Locations**: Canonical `.egm/skills/egm-drift-report/SKILL.md` | Symlinks `.claude/skills/egm-drift-report`, `.agents/skills/egm-drift-report`
- **Activation**: Explicit user invocation (`disable-model-invocation: true`).
- **Usage & Supported Commands**:
  - VS Code Copilot: `/egm-drift-report <spec-file-or-dir>` (`.github/prompts/egm-drift-report.prompt.md`)
  - Claude Code: `/egm-drift-report <spec-file-or-dir>` (`.claude/commands/egm-drift-report.md`)
- **When to Use vs. When Not to Use**:
  - **When to use**: Auditing checked-in specifications (`docs/SSOT.md`, `docs/egm-artifacts/*.md`) against live `new-app/` source code after implementation slices or during brownfield readiness audits.
  - **When not to use**: Proving fresh test execution on an active edit session (pair with `/gravitas-verify` for owned validator execution evidence).
- **Inputs & Outputs**:
  - **Inputs**: Target specification file/directory + read-only access to `new-app/src/` and `new-app/tests/`.
  - **Outputs**: `docs/egm-artifacts/{YYYY-MM-DD}_DRIFT_REPORT.md` citing unimplemented specs, contradictions, and undocumented code behavior.
- **Dependencies**: `.egm/resources/execution_instructions.md`, `.egm/agents/codebase_details.md`, `.egm/agents/implementation_readiness.md`, `.egm/resources/document_standards/re-implementation-standard.md`.
- **Practical Example in `AzureTasks`**:
  - `/egm-drift-report docs/SSOT.md` -> compares `SSOT.md` target mutation/plan-token/credential invariants against `new-app/src/application/` and `new-app/src/infrastructure/`, cross-referencing [CURRENT_STATE_AUDIT.md](../CURRENT_STATE_AUDIT.md) and writing `docs/egm-artifacts/2026-11-29_DRIFT_REPORT.md`.
- **Limitations**: Strictly read-only against source code; distinguishes intentional `Target` specs (not yet authorized for implementation) from regressions.

---

### 2.2 Gravitas Deterministic Execution & High-Stakes Safety Skills (`2` Installed Skills)

Both Gravitas skills originate from **`udaysharmadev/Gravitas` (`v4.0.0`, commit `e0d22cd4f7639b1af3899bc3e70d314b2ae6339a`, MIT License — Research Preview)**, hydrated into `.tools/gravitas-src` and `.tools/gravitas-venv` and vendored at `.gravitas-core/skills/{gravitas,gravitas-highstakes}/` alongside `.gravitas-core/schemas/*.json` (`5` JSON Schemas) and `.gravitas-core/contract-template.azuretasks.json`.

#### 1. `gravitas` — Adaptive Planning Policy, Scoped Execution Contracts & Hash-Chained Evidence
- **Skill Name**: `gravitas`
- **Source Repository**: `udaysharmadev/Gravitas` (`v4.0.0` @ `e0d22cd4f7639b1af3899bc3e70d314b2ae6339a`, MIT License — Research Preview)
- **Purpose**: Bridges approved specifications and code execution by enforcing deterministic ceremony sizing, explicit write-scope contracts, content-hashed Read-Before-Write grounding, anti-exact-retry failure discipline, and SHA-256 hash-chained owned validator evidence before any task claims completion.
- **What It Does**:
  - Enforces the **6 Gravitas Core Invariants**: (1) Ground before mutating (read target files in full before writing), (2) Stay strictly inside `allowed_write_scope`, (3) Completion requires fresh owned validator `PASS` (`timestamp > last_write_time`) recorded in the tamper-evident evidence ledger, (4) Never exact-retry a failed action without root-cause diagnosis (`gravitas resolve-failure`), (5) Satisfy every declared `AC-*` and `VAL-*` criterion in `contract.json`, and (6) Explicitly declare `UNVERIFIABLE` items rather than guessing.
  - Bundles `PROMPT-TEMPLATE.md`, `SESSION_FAILURES.md`, **7 reference guides** (`references/adaptive-policy.md`, `context-budget.md`, `delegation.md`, `failure-recovery.md`, `task-contract.md`, `tools.md`, `verification.md`), **9 deep-dive resources** (`resources/agentic-eval.md`, `architecture-audit.md`, `context-retrieval.md`, `debugging-playbook.md`, `execution-plan.md`, `implementation-discipline.md`, `multi-agent-orchestration.md`, `refactor-discipline.md`, `verification-checklist.md`), and **5 standalone Python helpers** (`scripts/verify.py`, `scope_guard.py`, `session_logger.py`, `validate_contract.py`, `context_metrics.py`).
- **When to Use It**:
  - Multi-file feature implementations, bug fixes requiring reproduction-first discipline (`gravitas repro`), refactors across dependent modules (`new-app/src/{domain,application,infrastructure,presentation}`), or any task requiring auditable `AC-*` / `VAL-*` completion proof.
- **When Not to Use It**:
  - Pure conversational Q&A, early open-ended product ideation before scope exists (use `egm-brainstorm` / `egm-draft` first), or one-line documentation typo fixes where `gravitas decide --signals '{"trivial":true}'` selects `direct` zero-ceremony mode.
- **Required Dependencies**:
  - Python `>=3.10` isolated venv at `.tools/gravitas-venv` (`jsonschema>=4.0.0`, `PyYAML>=6.0`), CLI wrapper `./scripts/ai-env/gravitas`, `.gravitas-core/schemas/{contract.json,task-contract.schema.json,evidence.schema.json,episode.schema.json,benchmark_output.json}`, and project toolchain (`npm --prefix new-app` for `new-app` validators).
- **How It Is Activated**:
  - Model-routed when task contracts, scoped execution, or completion verification are requested, or explicitly loaded via `/gravitas-contract`, `/gravitas-verify`, `/gravitas-decide`, `/gravitas-context`, `/gravitas-validators`.
- **How to Invoke It**:
  - **VS Code Copilot**: `/gravitas-contract <task>` and `/gravitas-verify` (`.github/prompts/gravitas-{contract,verify}.prompt.md`), or instruct Copilot to read `.gravitas-core/skills/gravitas/SKILL.md`.
  - **Claude Code**: `/gravitas-decide`, `/gravitas-context`, `/gravitas-validators`, `/gravitas-verify` (`.claude/commands/gravitas-*.md`).
  - **Terminal CLI**: `./scripts/ai-env/gravitas <decide|context|validators|validator|repro|resolve-failure|edge-cases|verify|summarize|explain>` (see [COMMANDS_AND_HOOKS_REFERENCE.md](./COMMANDS_AND_HOOKS_REFERENCE.md)).
- **Inputs and Outputs**:
  - **Inputs**: Task objective, complexity signal JSON (`--signals`), changed file paths (`--changed`), and a task contract JSON modeled on `.gravitas-core/contract-template.azuretasks.json` (`mode`, `allowed_write_scope`, `acceptance_criteria`, `validators`).
  - **Outputs**: Deterministic policy record (`planning`, `context_depth`, `verification_depth`, `delegation`, `reason_codes`), ranked AST/import context pack (`repo-index.json`), validator escalation plan (`targeted -> impact -> suite -> full`), and SHA-256 hash-chained session ledger (`evidence.jsonl` + external anchor in `.tools/gravitas-anchors/`).
- **Related Skills**:
  - `gravitas-highstakes` (adds dry-run + rollback + human confirmation checkpoint), `egm-draft` / `egm-review` (upstream spec authoring), `egm-drift-report` (post-implementation spec alignment), `tdd-workflow`, `verification-loop`, `delivery-gate`, `hexagonal-architecture`.
- **Example Use Cases in `AzureTasks`**:
  - Compiling Work Package `W03` (server-owned immutable plan & durable reconciliation journal in `new-app/src/application/`) from an approved EGM spec into a `mode: "implement"` contract restricted to `allowed_write_scope: ["new-app/src/domain", "new-app/src/application", "new-app/tests"]`, discovering `tsc`, `eslint`, and `vitest` via `./scripts/ai-env/gravitas validators --root new-app --depth impact`, and recording fresh post-edit validator `PASS` anchors before completion.
- **Limitations**:
  - Upstream Gravitas `v4.0.0` is a **Research Preview**; cooperative policy checks do **not** replace OS-level sandboxing or `.claude/settings.json` secret/DB deny rules (`SECURITY.md`). Native Antigravity/OpenCode hooks are intentionally not co-mounted in `.claude/settings.json` due to upstream P1 Research Preview adapter issues (see [COMMANDS_AND_HOOKS_REFERENCE.md](./COMMANDS_AND_HOOKS_REFERENCE.md)); invoke `./scripts/ai-env/gravitas` directly instead.

#### 2. `gravitas-highstakes` — Mandatory Blast-Radius, Dry-Run & Rollback Gate for Sensitive Operations
- **Skill Name**: `gravitas-highstakes`
- **Source Repository**: `udaysharmadev/Gravitas` (`v4.0.0` @ `e0d22cd4f7639b1af3899bc3e70d314b2ae6339a`, MIT License — Research Preview)
- **Purpose**: Enforces a hard safety protocol—blast-radius mapping, non-destructive dry-run rehearsal, explicit rollback runbook, and mandatory human checkpoint—before mutating authentication, credentials, database schemas/migrations, CI/CD pipelines, deployment configs, or destructive state.
- **What It Does**:
  - Escalates Gravitas planning policy to `planning: "deep"`, `context_depth: "subsystem"`, `verification_depth: "full"` (overriding any `trivial` fast-path signal in `gravitas decide`).
  - Requires enumerating every affected caller, config consumer, schema table, and `SSOT.md` (`DEC-001..DEC-014`) invariant; preparing reversible migration/rollback commands; pausing for explicit operator confirmation before executing writes; and running full post-change verification.
- **When to Use It**:
  - Any proposed change touching `DEC-002` credential/PAT custody, `DEC-003` SQLite/Postgres operational schemas or Drizzle migrations (`new-app/drizzle/`), loopback/CORS/auth middleware, `.github/workflows/*.yml`, Docker/release scripts, or bulk/destructive file/data operations.
- **When Not to Use It**:
  - Purely read-only codebase exploration, Markdown documentation updates inside `docs/`, or isolated UI styling/unit-test additions with zero auth, credential, schema, or deployment impact.
- **Required Dependencies**:
  - `.gravitas-core/skills/gravitas/SKILL.md` (base contract invariants), `.gravitas-core/agents/impact-auditor.md` (`gravitas-impact-auditor`), `./scripts/ai-env/gravitas`, and [SSOT.md](../SSOT.md).
- **How It Is Activated**:
  - Explicitly via `/gravitas-highstakes` or automatically whenever `gravitas decide --signals` includes `"security": true`, `"auth": true`, `"migration": true`, `"destructive": true`, or `"broad_fanout": true`.
- **How to Invoke It**:
  - **VS Code Copilot**: `/gravitas-highstakes <proposed auth, DB, secret, or CI change>` (`.github/prompts/gravitas-highstakes.prompt.md`).
  - **Claude Code**: `/gravitas-highstakes <proposed auth, DB, secret, or CI change>` (`.claude/commands/gravitas-highstakes.md`).
  - **Terminal CLI**: `./scripts/ai-env/gravitas decide --signals '{"migration":true,"security":true,"files":4}'`.
- **Inputs and Outputs**:
  - **Inputs**: Proposed high-risk change scope, target schema/auth/config files, and `SSOT.md` `DEC-*` constraints.
  - **Outputs**: Written Blast-Radius Report (`low | medium | high | critical`), Dry-Run Verification Plan, Reversible Rollback Procedure, Human Confirmation Gate, and full validator `VERDICT: PASS|FAIL` audit.
- **Related Skills**:
  - `gravitas`, `database-migrations`, `postgres-patterns`, `security-review`, `web-perimeter-owasp-2025-audit`, `gateguard`, `safety-guard`, `deployment-patterns`.
- **Example Use Cases in `AzureTasks`**:
  - Before executing an approved `DEC-003` SQLite/Postgres migration in `new-app/` or modifying Azure DevOps write-back retry/reconciliation logic (`J06–J08`): `/gravitas-highstakes Audit migration blast radius, backup/restore rehearsal on isolated smoke DB, and rollback steps before touching new-app persistence adapters`.
- **Limitations**:
  - Never authorizes touching `new-app/.env`, live `new-app/*.db*` operational databases, or live Azure DevOps production tenants; dry-runs must target isolated test fixtures (`npm --prefix new-app run verify:db`).

---

### 2.3 Everything Claude Code (ECC) Installed Skills (`255` Installed Skills)

All `255` ECC skills originate from `affaan-m/ECC` (`v2.2.3`, commit `4adeee6732a12d1540f49a4d50a38ce8c97f9a53`, MIT License) configured via [`scripts/ai-env/ecc-copilot-install.json`](../../scripts/ai-env/ecc-copilot-install.json).
- **Canonical Path Pattern**: `.github/skills/<skill-id>/SKILL.md`
- **Symlink Projections**: `.claude/skills/<skill-id>` (Claude Code) and `.agents/skills/<skill-id>` (Codex / Gemini / Antigravity)
- **Activation Mechanism**: Model-routed on-demand (when task matches skill description or `AGENTS.md` routing table) OR explicit user/command reference (`Read .github/skills/<skill-id>/SKILL.md`).
- **Standardized *When to Use / When Not to Use* & *Inputs / Outputs* Conventions Across ECC Modules**:
  - **Module A (`workflow-quality`, `53` skills)**: *Use when* driving TDD (`RED -> GREEN -> REFACTOR`), E2E browser QA, commit/PR gates, or context-budget audits; *do not use* as a substitute for `SSOT.md` product authority or EGM pre-code spec resolution. *Inputs*: source/test paths, diffs, or session metrics -> *Outputs*: Arrange-Act-Assert tests, V8/Playwright reports, quality-gate verdicts, or learned instincts.
  - **Module B (`framework-language`, `76` skills)**: *Use when* writing or reviewing stack-specific code (`typescript-patterns`, `react-patterns`, `vite-patterns`, `hexagonal-architecture`, `frontend-a11y` for `new-app/`, or polyglot packs when matching files exist); *do not load* polyglot packs (`django-*`, `springboot-*`, `rust-*`, `golang-*`) during TypeScript/React work. *Inputs*: target module/component files + `contract.json` -> *Outputs*: idiomatic, type-safe, accessible implementation diffs and stack review findings.
  - **Module C (`agentic-patterns`, `38` skills)**: *Use when* decomposing multi-phase plans (`blueprint`, `plan-orchestrate`, `orch-*`), running dual-reviewer skeptic loops (`santa-method`), or bounding autonomous loops; *do not use* multi-agent swarms on single-file edits or live external tenants. *Inputs*: approved spec/plan + worktree state -> *Outputs*: DAG slice plans, orchestrated subagent reviews, or interactive `plan-canvas`/`ui-canvas` sessions.
  - **Module D (`security`, `23` skills)**: *Use when* auditing OWASP Top 10 surfaces, Express HTTP boundaries, `.claude/` agent configs (`security-scan`), MCP dependencies, or blast-radius safety; *do not use* offensive red-team concepts outside authorized local defensive review. *Inputs*: source routes/adapters, lockfiles, or `.claude/` configs -> *Outputs*: severity-ranked (`CRITICAL..LOW`) remediation reports and AgentShield baselines.
  - **Module E–I (`operator-workflows` [`21`], `devops-infra` [`19`], `database` [`8`], `optimization-workflows` [`8`], `memory & governance` [`9`])**: *Use when* touching the matching operational surface (SQLite/Postgres schemas, GitHub Actions CI, latency profiling, `.ecc-memory/` handoffs, or module/docs governance); *do not use* external SaaS ops skills (`slack-ops`, `jira-integration`, `gmail`/`linen`) unless explicitly requested outside `AzureTasks` v1 local scope. *Inputs*: schemas, workflow YAML, benchmark traces, or handoff notes -> *Outputs*: reversible migrations, hardened CI workflows, p95 latency diffs, or `ecc.memory.v1` notes.
- **Module Breakdown (`255` total)**:
  - `workflow-quality`: `53` skills
  - `framework-language`: `76` skills
  - `agentic-patterns`: `38` skills
  - `security`: `23` skills *(note: upstream `security` module manifest has `24` paths = `23` skill directories + `the-security-guide.md`)*
  - `operator-workflows`: `21` skills
  - `devops-infra`: `19` skills
  - `database`: `8` skills
  - `optimization-workflows`: `8` skills
  - `skill-unified-memory`: `1` skill
  - Documentation / Governance / Orchestration / Config-Health single & pair modules: `8` skills (`change-impact`, `config-health`, `context-and-decisions`, `dmux-workflows`, `docs-governance`, `module-governance`, `module-regression`, `test-collaboration`)
  - **Exact Sum**: `53 + 76 + 38 + 23 + 21 + 19 + 8 + 8 + 1 + 8 = 255` installed ECC skills.

---

#### Module A: `workflow-quality` (`53` Skills) — TDD, Verification, QA, Context Hygiene & Learning

**Common Location**: `.github/skills/<id>/SKILL.md` (mirrored at `.claude/skills/<id>` & `.agents/skills/<id>`) | **Source**: `affaan-m/ECC@2.2.3` (`workflow-quality`)

| # | Skill ID | Purpose & Core Capabilities | Activation / Commands | Dependencies | Limitations |
|---:|---|---|---|---|---|
| 1 | `agent-introspection-debugging` | Root-cause post-mortem analysis of failed agent tool traces, loops, and bad edits | On-demand; `/harness-audit` | Session/transcript logs | Read-only trace diagnosis; needs transcript context |
| 2 | `agent-self-evaluation` | Pre-response 5-axis self-critique rubric (accuracy, completeness, safety, evidence, clarity) | On-demand before final output | `agent-evaluator` agent | Self-grading does not replace zero-context Goldfish review |
| 3 | `agent-sort` | Classifies incoming engineering requests and routes to the best specialist subagent | On-demand; `/ecc-guide` | Installed agent catalog | Routing aid only; load target agent `.md` after selection |
| 4 | `ai-regression-testing` | Golden datasets, tolerance thresholds, and deterministic evals for LLM/prompt outputs | On-demand | Vitest / eval runner | Overkill for purely deterministic CRUD logic |
| 5 | `architecture-decision-records` | Authors MADR/Nygard ADR files capturing context, options, trade-offs, and consequences | On-demand; `/plan` | `docs/SSOT.md` (`DEC-*`) | In `AzureTasks`, align ADRs with `SSOT.md` Section 21 `DEC-*` |
| 6 | `brownfield-retrospective` | Extracts implicit conventions, risk hotspots, and coupling from existing codebases | On-demand | `git log`, `code-explorer` | Descriptive only; `SSOT.md` remains normative authority |
| 7 | `browser-qa` | Exploratory interactive/headless browser DOM, console, and visual flow verification | On-demand; Playwright | `@playwright/test` / browser tools | Requires running local dev/preview server |
| 8 | `ck` | Semantic code search (`ck`) workflow prior to falling back to regex/grep | On-demand | Optional `ck` binary (falls back to `grep`) | `ck` CLI not required; use IDE `usages`/`grep` if absent |
| 9 | `click-path-audit` | Audits UI navigation depth, dead links, keyboard traps, and operator click friction | On-demand (S01–S13 UX) | `new-app` web routes | Static/DOM audit; pair with usability testing for timing |
| 10 | `code-tour` | Generates VS Code `.tours/*.tour` step-by-step interactive codebase walkthroughs | On-demand | VS Code CodeTour extension | Line anchors drift if source files change rapidly |
| 11 | `codebase-onboarding` | Fast structural map of entrypoints, layers, scripts, schemas, and test harnesses | On-demand | `code-explorer` agent | Prefer reading `docs/DEVELOPER_GUIDE.md` first in this repo |
| 12 | `codehealth-mcp` | Cyclomatic complexity, file-size, churn, and maintainability hotspot gating | On-demand | Optional CodeHealth MCP or ESLint | External MCP optional; local ESLint/tsc cover baseline |
| 13 | `config-gc` | Detects and cleans orphaned agent rules, stale symlinks, and dead config entries | On-demand; `/prune` | `./scripts/ai-env/ecc doctor` | Never delete `.agents/teamwork_preview_*` in `AzureTasks` |
| 14 | `configure-ecc` | Guides selective ECC profile, module, hook, and target configuration | On-demand; `/project-init` | `./scripts/ai-env/ecc-install` | Use project configs (`scripts/ai-env/ecc-*-install.json`) |
| 15 | `context-budget` | Audits token footprint of loaded instruction files, rules, MCP schemas, and skills | On-demand | `./scripts/ai-env/ecc profile` | Advisory token estimator; keep `<10` MCPs active |
| 16 | `continuous-learning` | v1 Stop-hook pattern extractor saving reusable session lessons as skills | `/learn`, `/learn-eval` | Claude `evaluate-session.js` hook | Claude-centric Stop hook; manual `/learn` otherwise |
| 17 | `continuous-learning-v2` | Homunculus instinct engine (`0.3–0.9` confidence scoring, project->global promotion) | `/instinct-status`, `/evolve`, `/promote` | `observe-runner.js`, Python 3 | Background Haiku observer disabled on native Windows non-WSL |
| 18 | `conventional-commit-review` | Validates staged diffs against Conventional Commits (`feat`, `fix`, `docs`, etc.) & scope | On-demand; `/pr`, `/prp-commit` | `commit-reviewer` agent, `git diff` | Never bypass git hooks with `--no-verify` |
| 19 | `council` | Runs multi-role internal adversarial debate (Architect, Skeptic, Operator) on hard choices | On-demand | Subagent spawning | Does not authorize picking unapproved `DEC-*` choices |
| 20 | `council-multi-model` | Fan-out consensus review across external CLIs/models (Claude, Codex, Gemini) | On-demand; `/multi-plan` | External CLI auth if cross-model | Optional; falls back to single-host multi-agent council |
| 21 | `deepseek-harness-setup` | Configures Claude Code / OpenCode custom base URLs and model mappings for DeepSeek | On-demand | `DEEPSEEK_API_KEY` | Not used when running standard Copilot/Anthropic endpoints |
| 22 | `delivery-gate` | Final pre-PR readiness checklist across build, types, lint, tests, security, and docs | `/quality-gate`, `/pr` | `npm --prefix new-app` scripts | Local gate pass is not production/tenant certification |
| 23 | `dev-team` | Coordinates virtual PM, Architect, Backend, Frontend, and QA subagent roles | On-demand | Subagent tool (`task` / `Agent`) | Keep scope bounded to avoid context sprawl |
| 24 | `e2e-testing` | Playwright Page Object Model, accessible locators, network mocking, trace artifacts | `/tdd`, `/test-coverage` | `@playwright/test` (`new-app`), `e2e-runner` | Requires built/running web server; avoid brittle CSS selectors |
| 25 | `ecc-guide` | Built-in capability router recommending exact ECC/EGM commands, skills, and agents | `/ecc-guide` | `SKILLS_AND_AGENTS_CATALOG.md` | Routing recommender; load recommended `SKILL.md` next |
| 26 | `ecc-recipes` | Composable multi-command playbooks (greenfield feature, bugfix, security audit, PR prep) | On-demand; `/ecc-guide` | Installed ECC commands/skills | Adapt generic shell commands to `npm --prefix new-app` |
| 27 | `error-handling` | Typed domain errors, boundary translation, retry/idempotency rules, non-leaky HTTP errors | On-demand | `silent-failure-hunter` agent | Never auto-retry ambiguous Azure DevOps write mutations |
| 28 | `eval-harness` | Eval-Driven Development (EDD) capability & regression graders (`pass@k`, `pass^k`) | On-demand | Node/Vitest test runner | Probabilistic LLM evals require multiple trials (`k>=3`) |
| 29 | `git-workflow` | Branch hygiene, atomic commits, safe rebasing, conflict triage, and PR sizing | On-demand; `/pr` | `git`, `gh` | Never force-push protected branches or use `--no-verify` |
| 30 | `growth-log` | Appends recurring debugging lessons and engineering insights to a structured log | On-demand | `.ecc-memory` or local markdown | Never record PII, PATs, or employee roster data |
| 31 | `hookify-rules` | Authors project-local `.claude/hookify.*.local.md` regex/event prevention guardrails | `/hookify`, `/hookify-list`, `/hookify-configure`, `/hookify-help` | `hookify-runtime.js` (Claude) | Enforced automatically in Claude Code only (not Copilot) |
| 32 | `inherit-legacy-style` | Matches surrounding naming, module layout, and conventions during brownfield edits | On-demand | `new-app/src/` inspection | Do not copy legacy anti-patterns flagged in `CURRENT_STATE_AUDIT.md` |
| 33 | `intent-driven-development` | Extracts explicit invariants, non-goals, and acceptance criteria before design/coding | On-demand; pairs with `/egm-brainstorm` | `SSOT.md` | Complements (does not replace) `SSOT.md` `REQ-*` IDs |
| 34 | `iterative-retrieval` | 4-stage progressive context retrieval (`broad -> evaluate -> narrow -> synthesize`) for subagents | On-demand during exploration | `grep`, `glob`, `view` | Cap at <=3 retrieval cycles to bound latency |
| 35 | `living-docs-governance` | Keeps architecture maps, `README` indexes, and runbooks synchronized with code changes | On-demand; `/update-docs` | `doc-updater` agent | Never overwrite normative `SSOT.md` targets with current bugs |
| 36 | `loop-design-check` | Audits autonomous loop stop conditions, token caps, and blast radius before launch | Before `/loop-start` | `loop-operator` agent | Mandatory pre-flight before unattended agent loops |
| 37 | `plan-canvas` | Launches interactive browser DAG/step editor for reviewing implementation plans | `/plan-canvas`, `./scripts/ai-env/ecc-plan-canvas` | Node.js >=18, local browser | Local loopback UI; requires interactive user browser |
| 38 | `plankton-code-quality` | Automated micro-passes fixing lint warnings, dead imports, formatting, and naming nits | `/refactor`, `/quality-gate` | ESLint, Prettier (`new-app`) | Behavior-preserving only; gated by `docs/README.md` |
| 39 | `product-lens` | Evaluates technical proposals for operator workflow friction, scope creep, and edge cases | On-demand | `SSOT.md` (`J01–J14`, `S01–S13`) | Advisory product critique; human owns scope changes |
| 40 | `production-audit` | Audits timeouts, graceful shutdown, DB backup/restore, rate limits, and health probes | On-demand | `SSOT.md` Sections 20 & 27 | Offline code audit cannot certify live tenant/OS readiness |
| 41 | `repo-scan` | Rapid top-down structural, dependency, script, and risk inventory of a repository | On-demand | `glob`, `grep`, `code-explorer` | Read-only reconnaissance |
| 42 | `rules-distill` | Compresses repeated code-review findings into concise path-scoped rule files | On-demand | `.claude/rules/` / `.github/instructions/` | Require human review before mutating repo instruction files |
| 43 | `santa-method` | Dual independent reviewer + adversarial skeptic verification ("checking it twice") | `/orch-review`, `/santa-loop` | Subagent spawning | Doubles review token usage; reserve for high-impact diffs |
| 44 | `skill-comply` | Measures whether agent traces followed `SKILL.md` mandatory steps and sharpens triggers | On-demand | Skill transcripts | Meta-skill for skill maintenance |
| 45 | `skill-host-compat` | Audits `SKILL.md` frontmatter and path portability across Copilot, Claude, Codex, Cursor | `/skill-host-compat` | Node validator | Meta-skill for cross-harness authoring |
| 46 | `skill-scout` | Identifies missing skill coverage from repository dependencies and commit history | On-demand | `package.json`, `git log` | Recommends candidates from the 73 excluded skills or custom skills |
| 47 | `skill-stocktake` | Audits installed skills for overlap, staleness, and context-window overhead | `/skill-health` | `.github/skills/`, `.egm/skills/` | Read-only audit unless re-running `ecc-install` |
| 48 | `story-lifecycle` | Traces user journeys (`J01–J14`) from acceptance criteria through TDD to PR evidence | On-demand | `SSOT.md` traceability matrix | Must reference `REQ`/`J`/`S`/`E`/`W` IDs |
| 49 | `strategic-compact` | Advises manual `/compact` at clean phase boundaries (`160K`/`250K` tokens or `50` tool calls) | Automatic via `suggest-compact.js` (Claude) or manual | Session files / `docs/egm-artifacts/` | Write active plans to disk before compacting |
| 50 | `tdd-workflow` | Strict `RED -> GREEN -> REFACTOR` workflow enforcing Arrange-Act-Assert and `>=80%` coverage | `/tdd`, `/test-coverage` | `vitest`, `@vitest/coverage-v8`, `tdd-guide` | Gated on `docs/README.md` approval before editing `new-app/` |
| 51 | `ui-canvas` | Interactive browser canvas for iterating on screen wireframes, states, and component layouts | `/ui-canvas`, `./scripts/ai-env/ecc-ui-canvas` | Node.js >=18, local browser | Local design aid; align outputs with `SSOT.md` `S01–S13` |
| 52 | `verification-loop` | 6-phase post-change verification (`build`, `typecheck`, `lint`, `test+coverage`, `security`, `diff`) | `/quality-gate` | `npm --prefix new-app` scripts | Run targeted checks first, full loop before completion |
| 53 | `windows-desktop-e2e` | Windows UI Automation / WinAppDriver / Electron desktop E2E testing patterns | On-demand | Windows host + UIA driver | Not applicable to `AzureTasks` web SPA on macOS/Linux |

> **Practical `AzureTasks` Usage Example (`tdd-workflow` + `verification-loop` + `e2e-testing`)**:
> Once implementation work on `new-app/` is authorized (e.g., Work Package `W03` immutable plan execution), load `.github/skills/tdd-workflow/SKILL.md` and `.github/skills/verification-loop/SKILL.md`:
> 1. **RED**: Add failing Vitest unit/adversarial cases in `new-app/tests/` covering `before-dispatch` policy block, `accepted-verified`, `accepted-unverified`, `uncertain` non-replay reconciliation, and duplicate-submission idempotency (`npx --prefix new-app vitest run tests/adversarial`).
> 2. **GREEN & REFACTOR**: Implement minimal domain/use-case code in `new-app/src/domain/` and `new-app/src/application/`.
> 3. **E2E & Gate (`/quality-gate`)**: Verify operator journeys in Playwright (`npm --prefix new-app run test:playwright`) using accessible role/label locators (`e2e-testing`), then run `npm --prefix new-app run typecheck && npm --prefix new-app run typecheck:tests && npm --prefix new-app run lint && npm --prefix new-app run test:coverage`.

---

#### Module B: `framework-language` (`76` Skills) — TypeScript, React 19, Vite 8, Express/Hexagonal & Polyglot Craft

**Common Location**: `.github/skills/<id>/SKILL.md` (mirrored at `.claude/skills/<id>` & `.agents/skills/<id>`) | **Source**: `affaan-m/ECC@2.2.3` (`framework-language`)

| # | Skill ID | Purpose & Core Capabilities | Activation / Commands | Dependencies | Limitations |
|---:|---|---|---|---|---|
| 1 | `accessibility` | WCAG 2.2 AA auditing, ARIA roles/states, screen-reader announcements, keyboard focus | On-demand (`S01–S13`) | `a11y-architect` agent | Pair static audit with keyboard/DOM testing |
| 2 | `android-clean-architecture` | Multi-module Android domain/data/presentation Clean Architecture patterns | On-demand | Android/Gradle stack | Reference only in `AzureTasks` (Node/React repo) |
| 3 | `angular-developer` | Angular standalone components, Signals, RxJS, NgRx, and route guards | On-demand | Angular stack | Reference only (`new-app` uses React 19) |
| 4 | `api-design` | Versioned HTTP contracts, pagination, idempotency keys, RFC 7807 error envelopes | On-demand; `/plan` | Express 5 (`new-app`), `SSOT.md` | Must follow `SSOT.md` versioned HTTP wire contract |
| 5 | `backend-patterns` | Use-case/repository layering, bounded concurrency, rate limiting, resiliency | On-demand | Express 5 (`new-app`), `architect` | Never introduce silent retries on ambiguous remote writes |
| 6 | `bengali-nlp` | Bangla Unicode (`U+0980–U+09FF`) NFC normalization, conjuncts, tokenization | On-demand | `bengali-reviewer` agent | Specialized localization domain |
| 7 | `bun-runtime` | Bun bundler, `bun:test`, native SQLite, and Node compatibility patterns | On-demand | `bun` binary | `new-app` standardizes on Node.js 22+ & `npm` |
| 8 | `coding-standards` | Immutability, `<50`-line functions, `<800`-line files, explicit boundary validation | Always-aligned via rules; `/refactor` | ESLint, TypeScript (`new-app`) | Enforced alongside `.github/instructions/ecc/common/` |
| 9 | `compose-multiplatform-patterns` | Jetpack / Compose Multiplatform state hoisting, unidirectional flow, side effects | On-demand | Kotlin/KMP stack | Reference only in `AzureTasks` |
| 10 | `contract-first` | Schema-first API design (OpenAPI / JSON Schema / Zod) prior to route handlers | On-demand; `/plan` | TypeScript types / schemas | Align schemas strictly with `SSOT.md` |
| 11 | `cpp-coding-standards` | Modern C++17/20/23 RAII, smart pointers, `constexpr`, `std::span`, Core Guidelines | `/cpp-review` | C++ toolchain, `cpp-reviewer` | Reference only in `AzureTasks` |
| 12 | `cpp-testing` | GoogleTest, GoogleMock, Catch2, CTest, and ASan/UBSan test workflows | `/cpp-test`, `/cpp-build` | CMake / GoogleTest | Reference only in `AzureTasks` |
| 13 | `csharp-testing` | xUnit/NUnit, FluentAssertions, NSubstitute, ASP.NET `WebApplicationFactory` | On-demand | .NET SDK, `csharp-reviewer` | Reference only in `AzureTasks` |
| 14 | `dart-flutter-patterns` | Dart 3 sealed classes/records, Riverpod/BLoC, Flutter widget composition | `/flutter-build`, `/flutter-test` | Flutter SDK | Reference only in `AzureTasks` |
| 15 | `design-system` | Semantic design tokens, spacing/type scales, light/dark contrast, shared UI primitives | On-demand (`S01–S13`) | Tailwind CSS 4 (`new-app`) | Must implement `SSOT.md` Section 24 shared state vocabulary |
| 16 | `django-celery` | Idempotent Celery tasks, retry backoff, Beat schedules, dead-letter routing | On-demand | Python/Django/Celery | Reference only in `AzureTasks` |
| 17 | `django-patterns` | Django app modularization, QuerySet N+1 prevention, DRF serializers/viewsets | On-demand | `django-reviewer` agent | Reference only in `AzureTasks` |
| 18 | `django-tdd` | `pytest-django`, Factory Boy, and DRF APIClient Red-Green-Refactor workflows | On-demand | `pytest-django` | Reference only in `AzureTasks` |
| 19 | `django-verification` | `manage.py check --deploy`, migration drift check, pytest coverage loop | On-demand | Django CLI | Reference only in `AzureTasks` |
| 20 | `dotnet-patterns` | ASP.NET Core Minimal APIs, DI lifetimes, EF Core, `CancellationToken` propagation | On-demand | .NET SDK, `csharp-reviewer` | Reference only in `AzureTasks` |
| 21 | `fastapi-patterns` | Async FastAPI routes, Pydantic v2 validation, `Depends` DI, lifespan resources | `/fastapi-review` | Python/FastAPI, `fastapi-reviewer` | Reference only in `AzureTasks` |
| 22 | `flutter-dart-code-review` | Flutter widget rebuilds, async `BuildContext` safety, disposal, platform channels | `/flutter-review` | `flutter-reviewer` agent | Reference only in `AzureTasks` |
| 23 | `frontend-a11y` | Semantic landmarks, dialog focus traps, ARIA live regions, contrast & keyboard nav | On-demand (`S01–S13`) | `a11y-architect`, `@testing-library/react` | Primary skill for `new-app` accessible operator dialogs/tables |
| 24 | `frontend-design-direction` | Intentional information hierarchy, scannable dense operational layouts, anti-slop UI | On-demand (`S01–S13`) | Tailwind CSS 4, `lucide-react` | Subordinate to `SSOT.md` Section 23 exact screen contracts |
| 25 | `frontend-patterns` | Explicit loading/empty/stale/error/partial screen states, shared fetch deduplication | On-demand | React 19 (`new-app`), `react-reviewer` | Never hide unknown/stale states behind fabricated zeroes |
| 26 | `frontend-slides` | Self-contained HTML/CSS/JS presentation slide decks | On-demand | Browser | Only use if user explicitly requests presentation slides |
| 27 | `fsharp-testing` | Expecto, FsUnit, and FsCheck property-based functional testing | On-demand | .NET / F#, `fsharp-reviewer` | Reference only in `AzureTasks` |
| 28 | `generating-python-installer` | Packaging standalone Python CLIs with `uv`, `pipx`, or PyInstaller | On-demand | Python 3.10+ | Reference only in `AzureTasks` |
| 29 | `godot-patterns` | Godot 4 scene composition, signals, typed GDScript, custom `Resource` data | On-demand | Godot 4, `gdscript-reviewer` | Reference only in `AzureTasks` |
| 30 | `godot-testing` | GdUnit4 and GUT automated scene/script testing for Godot 4 | On-demand | Godot 4 | Reference only in `AzureTasks` |
| 31 | `golang-patterns` | Idiomatic Go small interfaces, `%w` error wrapping, `context.Context`, worker pools | `/go-review`, `/go-build` | Go toolchain, `go-reviewer` | Reference only in `AzureTasks` |
| 32 | `golang-testing` | Go table-driven subtests, `-race`, benchmarks, and `testing.F` fuzzing | `/go-test` | Go toolchain | Reference only in `AzureTasks` |
| 33 | `hexagonal-architecture` | Strict Ports & Adapters isolation (`domain/` -> `application/` -> `infrastructure/` -> `presentation/`) | On-demand; `/plan`, `/code-review` | `new-app/src/` layout, `architect` | **Core `AzureTasks` architectural pattern** (`SSOT.md` Sec 2) |
| 34 | `i18n-sync` | Synchronizes locale dictionaries, detects missing keys and interpolation mismatches | On-demand | JSON/TS locale bundles | Applicable if multi-locale strings are introduced |
| 35 | `java-coding-standards` | Java 17/21 records, sealed interfaces, immutability, streams, null safety | `/gradle-build` | JDK, `java-reviewer` | Reference only in `AzureTasks` |
| 36 | `kotlin-coroutines-flows` | Structured concurrency, `StateFlow`/`SharedFlow`, dispatcher injection, cancellation | `/kotlin-review` | Kotlin, `kotlin-reviewer` | Reference only in `AzureTasks` |
| 37 | `kotlin-exposed-patterns` | JetBrains Exposed DSL/DAO schema definitions and transaction boundaries | On-demand | Kotlin / Exposed | Reference only in `AzureTasks` |
| 38 | `kotlin-ktor-patterns` | Ktor routing, typed plugins, `kotlinx.serialization`, auth, coroutine safety | On-demand | Kotlin / Ktor | Reference only in `AzureTasks` |
| 39 | `kotlin-patterns` | Idiomatic Kotlin sealed hierarchies, value classes, nullability, scope functions | `/kotlin-review`, `/kotlin-build` | `kotlin-reviewer` agent | Reference only in `AzureTasks` |
| 40 | `kotlin-testing` | Kotest, JUnit 5, MockK, `runTest`, and Turbine Flow assertions | `/kotlin-test` | Gradle / Kotlin | Reference only in `AzureTasks` |
| 41 | `laravel-patterns` | Laravel Action classes, FormRequests, Eloquent eager loading, queues, events | On-demand | PHP / Laravel, `php-reviewer` | Reference only in `AzureTasks` |
| 42 | `laravel-plugin-discovery` | Evaluates and integrates Composer/Laravel ecosystem packages safely | On-demand | PHP / Composer | Reference only in `AzureTasks` |
| 43 | `laravel-tdd` | Pest / PHPUnit feature & unit TDD with factories and `RefreshDatabase` | On-demand | PHP / Pest | Reference only in `AzureTasks` |
| 44 | `laravel-verification` | Laravel Pint, Larastan/PHPStan, route/config cache, and Pest gate | On-demand | PHP / Artisan | Reference only in `AzureTasks` |
| 45 | `leanrea` | Lean reactive UI state management minimizing derived-state synchronization bugs | On-demand | React 19 (`new-app`) | Favor pure selectors over redundant `useEffect` syncing |
| 46 | `make-interfaces-feel-better` | Responsive micro-feedback, optimistic/pending clarity, skeleton stability, polish | On-demand (`S01–S13`) | Tailwind CSS 4, React 19 | Never fake remote mutation success before read-back |
| 47 | `mcp-server-patterns` | Designing stdio/HTTP MCP servers with strict JSON Schema validation & least privilege | On-demand | Node.js, `ajv` (`ecc-memory-mcp`) | Keep custom MCP tool surfaces small and deterministic |
| 48 | `motion-advanced` | Spring physics, shared-element layout transitions, scroll-driven choreography | On-demand | CSS / animation libs | Respect `prefers-reduced-motion` mandatory fallback |
| 49 | `motion-foundations` | Duration/easing tokens (`120–220ms` UI feedback) and `prefers-reduced-motion` rules | On-demand | Tailwind CSS 4 | Avoid distracting motion in dense operational tables |
| 50 | `motion-patterns` | Accessible drawer, modal, toast, and accordion transition patterns | On-demand | CSS / React 19 | Preserve keyboard focus order across transitions |
| 51 | `nestjs-patterns` | NestJS modules, DI providers, guards, interceptors, pipes, DTO validation | On-demand | NestJS | `new-app` uses Express 5 + manual composition root |
| 52 | `nextjs-turbopack` | Next.js App Router, RSC client/server boundaries, Server Actions, Turbopack | On-demand | Next.js | `new-app` uses Vite 8 + Express 5 SPA (not Next.js) |
| 53 | `nuxt4-patterns` | Nuxt 4 `app/` directory, Nitro server routes, composables, SSR hydration | On-demand | Nuxt 4, `vue-reviewer` | Reference only in `AzureTasks` |
| 54 | `perl-patterns` | Modern Perl `v5.36+` signatures, `strict`/`warnings`, Moo/Moose idioms | On-demand | Perl 5 | Reference only in `AzureTasks` |
| 55 | `perl-testing` | `Test2::V0` / `Test::More` and `prove` test suites | On-demand | Perl `prove` | Reference only in `AzureTasks` |
| 56 | `python-patterns` | PEP 8, `typing.Protocol`, dataclasses, context managers, `asyncio` safety | `/python-review` | Python 3.10+, `python-reviewer` | Useful if authoring local Python tooling; app is TypeScript |
| 57 | `python-testing` | `pytest` fixtures, `@pytest.mark.parametrize`, `monkeypatch`, coverage | On-demand | `pytest` | Reference only (`new-app` uses Vitest & `node --test`) |
| 58 | `quarkus-patterns` | Quarkus CDI/ArC, RESTEasy Reactive, Panache, GraalVM native image rules | On-demand | Java / Quarkus, `java-reviewer` | Reference only in `AzureTasks` |
| 59 | `quarkus-tdd` | `@QuarkusTest`, `@InjectMock`, Dev Services Red-Green-Refactor workflow | On-demand | Maven/Gradle Quarkus | Reference only in `AzureTasks` |
| 60 | `quarkus-verification` | Quarkus compile, native check, OpenAPI schema, and JUnit gate | On-demand | Maven/Gradle | Reference only in `AzureTasks` |
| 61 | `rails-patterns` | Rails conventions, Hotwire/Turbo, query/service objects, Sidekiq idempotency | On-demand | Ruby on Rails, `ruby-reviewer` | Reference only in `AzureTasks` |
| 62 | `react-native-patterns` | Expo / React Native navigation, FlashList, Reanimated, native module safety | On-demand | React Native | `AzureTasks` mobile support is responsive web (`SSOT.md` Sec 3.3) |
| 63 | `react-patterns` | React 19 functional composition, custom hooks, state colocation, controlled dialogs | `/react-review`, `/tdd` | `react@^19.3.1` (`new-app`), `react-reviewer` | **Core `AzureTasks` frontend skill** |
| 64 | `react-performance` | Eliminating cascading renders, memoization discipline, list virtualization, chunking | `/react-review`, `/quality-gate` | React 19, Vite 8, `performance-optimizer` | Align with `SSOT.md` Section 25 bounded caching & fast load |
| 65 | `react-testing` | `@testing-library/react` user-event queries (`getByRole`), jsdom + Vitest patterns | `/react-test`, `/tdd`, `/test-coverage` | `@testing-library/react@^16.3.3`, `vitest` | **Core `AzureTasks` UI testing skill** |
| 66 | `rust-patterns` | Ownership/lifetimes, `thiserror`/`anyhow`, zero-copy traits, `tokio` async safety | `/rust-review`, `/rust-build` | Cargo / Rust, `rust-reviewer` | Reference only in `AzureTasks` |
| 67 | `rust-testing` | Unit/doc/integration tests, `proptest`, `insta` snapshots, `cargo nextest` | `/rust-test` | Cargo / Rust | Reference only in `AzureTasks` |
| 68 | `springboot-patterns` | Spring Boot 3 constructor DI, layered services, Bean Validation, Actuator | On-demand | Java / Spring Boot, `java-reviewer` | Reference only in `AzureTasks` |
| 69 | `springboot-tdd` | `@WebMvcTest`, `@DataJpaTest`, Testcontainers JUnit 5 TDD | On-demand | Maven/Gradle | Reference only in `AzureTasks` |
| 70 | `springboot-verification` | Maven/Gradle build, Checkstyle/SpotBugs, JaCoCo coverage gate | On-demand | Maven/Gradle | Reference only in `AzureTasks` |
| 71 | `tinystruct-patterns` | Java `tinystruct` lightweight CLI and web framework conventions | On-demand | Java / tinystruct | Reference only in `AzureTasks` |
| 72 | `typescript-patterns` | Discriminated unions, branded IDs (`PlanId`, `WorkItemId`), `unknown` narrowing, strict generics | `/tdd`, `/code-review`, `/build-fix` | `typescript@^5.7.3` (`new-app`), `typescript-reviewer` | **Core `AzureTasks` language skill**; never cast to `any` |
| 73 | `ui-to-vue` | Converts static HTML/Figma/JSX mockups into typed Vue 3 `<script setup>` SFCs | On-demand | Vue 3 | Reference only (`new-app` uses React 19) |
| 74 | `vite-patterns` | Vite 8 config, dev proxy to Express, asset copying, Rollup chunking, ESM build | `/react-build`, `/build-fix` | `vite@^8.3.8` (`new-app`), `react-build-resolver` | **Core `AzureTasks` bundler skill** |
| 75 | `vue-patterns` | Vue 3 Composition API, `ref`/`computed` pitfalls, Pinia stores, Vue Router | `/vue-review` | Vue 3, `vue-reviewer` | Reference only in `AzureTasks` |
| 76 | `yoruba-localization-testing` | Yoruba tonal diacritics (NFC/NFD composition), font fallback, i18n QA | On-demand | Unicode test fixtures | Specialized localization domain |

> **Practical `AzureTasks` Usage Example (`hexagonal-architecture` + `typescript-patterns` + `react-patterns` + `frontend-a11y`)**:
> - **Backend (`new-app/src/`)**: Load `hexagonal-architecture` and `typescript-patterns` when designing domain rules (`new-app/src/domain/`), application use cases (`new-app/src/application/`), and outbound Azure DevOps / SQLite ports (`new-app/src/infrastructure/`). Model remote mutation outcomes as an exhaustive discriminated union (`'blocked_before_dispatch' | 'accepted_verified' | 'accepted_unverified' | 'uncertain_reconcile_required'`) so TypeScript forces explicit handling at every call site without `any`.
> - **Frontend (`new-app/src/presentation/web/`)**: Load `react-patterns`, `frontend-a11y`, and `vite-patterns` when building screens `S01–S13` (`React 19` + `Tailwind 4` + `Vite 8`), ensuring every confirmation dialog traps focus, announces validation/reconciliation banners via ARIA live regions, and renders explicit `unknown` / `stale` / `partial` states rather than fabricated `0` counts.

---

#### Module C: `agentic-patterns` (`38` Skills) — Orchestration, Multi-Agent Pipelines & Harnesses

**Common Location**: `.github/skills/<id>/SKILL.md` (mirrored at `.claude/skills/<id>` & `.agents/skills/<id>`) | **Source**: `affaan-m/ECC@2.2.3` (`agentic-patterns`)

| # | Skill ID | Purpose & Core Capabilities | Activation / Commands | Dependencies | Limitations |
|---:|---|---|---|---|---|
| 1 | `agent-architecture-audit` | Audits subagent boundaries, tool permissions, handoff schemas, and failure modes | `/harness-audit` | `harness-optimizer` agent | Read-only configuration & prompt audit |
| 2 | `agent-harness-construction` | Designs deterministic tool schemas, observation truncation, and context layout | On-demand | JSON Schema / TypeScript | Meta-engineering skill for agent tooling |
| 3 | `agent-payment-x402` | Integrates HTTP `402` (`x402`) machine-to-machine micropayment protocols | On-demand | `x402` endpoint/wallet | Not used in `AzureTasks` product scope |
| 4 | `agent-runtime-gateway-smoke-test` | Streaming, tool-call, timeout, and auth smoke tests for LLM proxy gateways | On-demand | Gateway URL + API key | External network check |
| 5 | `agentic-engineering` | Eval-first decomposition, explicit human-in-the-loop gates, tiered model routing | On-demand; `/plan` | `AGENTS.md` | Respect `SSOT.md` human approval gates |
| 6 | `agentic-os` | Organizes persistent queues, worktrees, state stores, and daemons for agent teams | On-demand | `./scripts/ai-env/ecc status` | Keep local state out of tracked git paths |
| 7 | `ai-first-engineering` | Structures modules, types, and fast deterministic tests for high AI coding accuracy | On-demand | TypeScript, Vitest | Align with `new-app/` hexagonal structure |
| 8 | `autonomous-agent-harness` | Configures checkpointed, sandboxed long-running coding harnesses | `/loop-start` | `loop-operator` agent | Never run unattended loops against live Azure DevOps |
| 9 | `autonomous-loops` | Sequential pipeline, Ralph-loop, and multi-worktree DAG execution patterns | `/loop-start`, `/loop-status` | `git worktree`, `loop-operator` | Requires explicit budget/iteration stop criteria |
| 10 | `blueprint` | Decomposes complex initiatives into phased, dependency-gated execution blueprints | `/plan`, `/epic-decompose` | `planner`, `architect` | Blueprints do not override `SSOT.md` work packages `W-*` |
| 11 | `content-hash-cache-pattern` | SHA-256 content-addressed caching for idempotent file/artifact pipelines | On-demand | Node `node:crypto` | Useful for deterministic export/plan hashing |
| 12 | `continuous-agent-loop` | Guarded iterative worker loop with stall detection, retry caps, and cost circuit breakers | `/loop-start`, `/loop-status` | `./scripts/ai-env/ecc loop-status` | Halt immediately on unexpected test or policy failures |
| 13 | `cost-aware-llm-pipeline` | Routes subtasks across `haiku` / `sonnet` / `opus` tiers with token budgets | `/model-route` | Host model selector | Advisory in single-model IDE sessions |
| 14 | `data-scraper-agent` | Structured extraction pipelines with backoff, rate limits, and schema validation | On-demand | HTTP client + Zod | Never scrape private/authenticated tenants without approval |
| 15 | `devfleet` | Dispatches parallel subagents across isolated `git worktree` branches | On-demand | `git worktree`, `dmux`/`tmux` | Partition file ownership strictly to prevent merge conflicts |
| 16 | `dynamic-workflow-mode` | Switches session posture cleanly between `research`, `dev`, and `review` modes | On-demand | `.tools/ecc/contexts/*.md` | Never mix silent code edits into `research`/`review` turns |
| 17 | `enterprise-agent-ops` | RBAC, audit logging, PII redaction, and policy governance for enterprise agents | On-demand | `ECC_GOVERNANCE_CAPTURE=1` | Align with `SSOT.md` privacy invariants |
| 18 | `gan-style-harness` | Generator-Evaluator-Planner adversarial build/critique loop with live Playwright grading | `/gan-design`, `/gan-build` | `gan-planner`, `gan-generator`, `gan-evaluator` | Gated by `docs/README.md` before modifying `new-app/` |
| 19 | `hermes-imports` | Converts NousResearch Hermes skills and configs into ECC format | On-demand | `.tools/ecc` | Only needed when importing external Hermes assets |
| 20 | `nanoclaw-repl` | Lightweight interactive NanoClaw REPL testing and tool-invocation loop | On-demand | Node/CLI | Specialized harness workflow |
| 21 | `openclaw-persona-forge` | Authors `SOUL.md` identity, tone, and hard safety boundaries for OpenClaw agents | On-demand | Markdown | Specialized OpenClaw persona authoring |
| 22 | `opensource-pipeline` | 3-stage private-to-public repo release (`opensource-forker` -> `sanitizer` -> `packager`) | On-demand | `opensource-*` agents | Never run without explicit repository owner authorization |
| 23 | `orch-add-feature` | 6-phase gated multi-agent workflow for adding a net-new feature slice | `/orch-add-feature` | `orch-pipeline`, `planner`, `tdd-guide` | Requires approved `REQ`/`W` authorization in `AzureTasks` |
| 24 | `orch-build-mvp` | 6-phase gated workflow for scaffolding a 0-to-1 vertical MVP slice | `/orch-build-mvp` | `orch-pipeline` | `AzureTasks` is an existing codebase (`new-app/`); prefer incremental slices |
| 25 | `orch-change-feature` | 6-phase gated workflow for safely evolving existing behavioral contracts & tests | `/orch-change-feature` | `orch-pipeline`, `change-impact` | Update `SSOT.md` first before changing normative behavior |
| 26 | `orch-fix-defect` | 6-phase gated workflow: reproduce bug with failing test -> root-cause fix -> skeptic review | `/orch-fix-defect` | `orch-pipeline`, `build-error-resolver` | Pairs well with `/egm-lite` for scoped `new-app` fixes |
| 27 | `orch-pipeline` | Shared 6-phase orchestration state machine (`Intake -> Explore -> Plan -> Build -> Review -> Verify`) | Powers `/orch-*` commands | Subagent spawning, `.tools/ecc/workflows/` | Fails closed if Phase 5 blockers remain unrefuted |
| 28 | `orch-refine-code` | 6-phase gated workflow for behavior-preserving structural refactoring | `/orch-refine-code` | `refactor-cleaner`, `code-simplifier` | All existing tests must pass before and after |
| 29 | `plan-orchestrate` | Partitions an approved multi-phase plan into dependency-ordered parallel agent waves | After `/plan` | `planner`, subagent `task` tool | Enforce disjoint file-ownership boundaries per wave |
| 30 | `prompt-caching-strategy` | Orders static system instructions, tool schemas, and dynamic turns for cache hits | On-demand | LLM API integration | Architectural reference for LLM API clients |
| 31 | `prompt-optimizer` | Rewrites ambiguous requests into grounded prompts with explicit constraints & DoD | On-demand | `AGENTS.md` | Preserve user intent; ask when `DEC-*` choices arise |
| 32 | `ralphinho-rfc-pipeline` | Decomposes approved RFCs into a DAG of atomic implementation units & merge gates | `/epic-decompose` | `git`, `planner` | Use after `/egm-resolve` signs off the design spec |
| 33 | `regex-vs-llm-structured-text` | Decision rule: use deterministic parsers/regex for structured inputs; LLM only for ambiguity | On-demand | TypeScript / Node | `AzureTasks` WIQL/date/identity matching must stay deterministic |
| 34 | `roundhouse-x402` | Multi-model fan-out query settlement over `x402` payment rails | On-demand | `x402` provider | Not used in `AzureTasks` |
| 35 | `search-first` | Mandatory check for existing repo helpers (`new-app/src/`) before writing new utilities | Always before `/plan` & `/tdd` | `usages`, `glob`, `grep` | **Core `AzureTasks` anti-duplication skill** |
| 36 | `team-agent-orchestration` | Lead/worker task claiming, file-boundary locking, and result synthesis | `/epic-claim`, `/epic-sync` | `./scripts/ai-env/ecc work-items` | Never allow two parallel subagents to edit the same file |
| 37 | `team-builder` | Designs minimal, non-overlapping specialist subagent rosters for a project | On-demand | `.github/agents/`, `.claude/agents/` | Reuse the `86` installed agents (`85` Copilot / `86` Claude) before creating new ones |
| 38 | `token-budget-advisor` | Monitors live context consumption and recommends skill pruning, subagents, or `/compact` | On-demand | `context-budget`, `strategic-compact` | Keep active `SKILL.md` reads to 1–3 per task |

> **Practical `AzureTasks` Usage Example (`search-first` + `blueprint` + `orch-fix-defect`)**:
> Before planning Work Package changes or fixing an audit gap from [CURRENT_STATE_AUDIT.md](../CURRENT_STATE_AUDIT.md), apply `search-first` (`grep`/`glob` across `new-app/src/domain/` and `new-app/src/infrastructure/`) to locate existing date/identity normalizers and journal helpers instead of duplicating them, draft a phased `blueprint` via `/plan` (visualizable in `./scripts/ai-env/ecc-plan-canvas`), and—once authorized—execute `/orch-fix-defect` + `/orch-review` so parallel reviewers and skeptic verifiers check every `CRITICAL`/`HIGH` finding.

---

#### Module D: `security` (`23` Skills; `24` Module Paths with `the-security-guide.md`) — AppSec, AgentSec & Compliance

**Common Location**: `.github/skills/<id>/SKILL.md` (mirrored at `.claude/skills/<id>` & `.agents/skills/<id>`) | **Source**: `affaan-m/ECC@2.2.3` (`security`)

| # | Skill ID | Purpose & Core Capabilities | Activation / Commands | Dependencies | Limitations |
|---:|---|---|---|---|---|
| 1 | `agent-security-hardening` | Hardens prompts, hooks, skills, and MCP configs against indirect prompt injection & exfiltration | `/security-review`, `/security-scan` | `./scripts/ai-env/agentshield` | Pair static scan with strict `.claude/settings.json` deny rules |
| 2 | `defi-amm-security` | Audits smart-contract AMM reentrancy, flash-loan manipulation, slippage, and oracles | On-demand | Solidity/EVM codebase | Not applicable to `AzureTasks` |
| 3 | `django-security` | Audits Django CSRF, XSS, `ALLOWED_HOSTS`, HSTS, SQLi, and DRF object permissions | On-demand | Python/Django | Reference only in `AzureTasks` |
| 4 | `evm-token-decimals` | Prevents ERC-20 `6` vs `18` decimal precision loss and rounding exploits | On-demand | EVM codebase | Not applicable to `AzureTasks` |
| 5 | `gateguard` | Pre-execution blast-radius & fact-forcing gate before mutating sensitive/unsearched files | Automatic via Claude `PreToolUse` hook; manual in Copilot | `gateguard-fact-force.js` | **Core `AzureTasks` safety guardrail** |
| 6 | `healthcare-cdss-patterns` | Deterministic clinical decision rule safety, provenance citations, override logging | On-demand | `healthcare-reviewer` agent | Specialized healthcare domain |
| 7 | `healthcare-emr-patterns` | HL7/FHIR interoperability, patient-matching safety, immutable clinical audit logs | On-demand | `healthcare-reviewer` agent | Specialized healthcare domain |
| 8 | `healthcare-eval-harness` | Clinical hallucination, contraindication, and safety-boundary evaluation suites | On-demand | Eval runner | Specialized healthcare domain |
| 9 | `healthcare-phi-compliance` | HIPAA Safe Harbor 18-identifier PHI scrubbing, encryption at rest/in transit | On-demand | `healthcare-reviewer` agent | Useful pattern reference for employee roster PII redaction |
| 10 | `hipaa-compliance` | HIPAA Administrative, Physical, and Technical Safeguards audit checklist | On-demand | `healthcare-reviewer` agent | Specialized healthcare compliance |
| 11 | `laravel-security` | Audits Laravel mass assignment, Blade XSS, signed URLs, Sanctum/CSRF, raw SQL | On-demand | PHP/Laravel | Reference only in `AzureTasks` |
| 12 | `llm-trading-agent-security` | Key isolation, spend caps, dry-run simulation, and injection defense for trading agents | On-demand | Trading bot configs | Useful reference for non-replay mutation circuit breakers |
| 13 | `mcp-dependency-review` | Audits `.mcp.json` / `.vscode/mcp.json` servers, `npx -y` supply-chain risk, env exposure | Before adding any MCP server | `./scripts/ai-env/agentshield scan --supply-chain` | Mandatory before enabling any new MCP beyond `ecc-memory` |
| 14 | `nodejs-keccak256` | Distinguishes Ethereum `keccak256` from NIST `sha3-256` and tight-packing collisions | On-demand | Node.js crypto/Web3 | Specialized Ethereum hashing skill |
| 15 | `perl-security` | Perl `-T` taint mode, 3-arg `open`, list-form `system`, DBI bind parameters | On-demand | Perl 5 | Reference only in `AzureTasks` |
| 16 | `quarkus-security` | Quarkus OIDC, `@RolesAllowed` RBAC, Elytron credentials, native TLS hardening | On-demand | Java/Quarkus | Reference only in `AzureTasks` |
| 17 | `rails-security` | Strong parameters, Brakeman SQLi/command-injection rules, CSRF, unsafe deserialization | On-demand | Ruby on Rails | Reference only in `AzureTasks` |
| 18 | `safety-guard` | Runtime prohibition of destructive shell/DB commands, secret echoing, and live mutations | Always active (`AGENTS.md`) | `protect-sensitive-files.js`, `block-no-verify.js` | **Core `AzureTasks` secret & tenant protection** |
| 19 | `security-bounty-hunter` | Adversarial threat modeling, attack-surface mapping, PoC verification, CVSS scoring | `/security-review` | `security-reviewer` agent | Never execute exploit PoCs against external/staging systems |
| 20 | `security-review` | Comprehensive OWASP Top 10, secrets, parameterized SQL, XSS, SSRF, authz, rate-limit audit | `/security-review` | `security-reviewer`, `npm --prefix new-app audit` | **Core `AzureTasks` application security skill** |
| 21 | `security-scan` | Audits `.claude/`, `CLAUDE.md`, `settings.json`, `.mcp.json`, hooks & agents via AgentShield | `/security-scan` | `./scripts/ai-env/agentshield` (`102` rules) | **Core `AzureTasks` AI-config security skill** |
| 22 | `springboot-security` | Spring Security 6 filter chains, OAuth2/JWT validation, method-level `@PreAuthorize` | On-demand | Java/Spring Boot | Reference only in `AzureTasks` |
| 23 | `web-perimeter-owasp-2025-audit` | Audits loopback binding, CORS, CSP/HSTS headers, `express-rate-limit`, SSRF, TLS | `/security-review` | Express 5 (`new-app`), `cors`, `express-rate-limit` | **Core `AzureTasks` HTTP perimeter skill** (`DEC-011`) |

> **Practical `AzureTasks` Usage Example (`security-review` + `web-perimeter-owasp-2025-audit` + `security-scan`)**:
> 1. Run `/security-review` on `new-app/src/presentation/` and `new-app/src/infrastructure/` to verify loopback-only `127.0.0.1` binding (`DEC-011`), strict CORS origin allowlisting, `express-rate-limit` coverage, parameterized `better-sqlite3`/`pg` queries, scrubbed error envelopes (no leaked Azure PATs or `zscaler.pem` paths), and OS keychain credential references (`DEC-002`).
> 2. Run `./scripts/ai-env/agentshield scan --path .claude` (`security-scan`) and `./scripts/ai-env/ecc security-ioc-scan` to verify zero secret leaks, wildcard permission regressions, or supply-chain IOCs in the agent harness itself.

---

#### Module E: `operator-workflows` (`21` Skills) — GitHub, Issue Triage, Telemetry & Workspace Ops

**Common Location**: `.github/skills/<id>/SKILL.md` (mirrored at `.claude/skills/<id>` & `.agents/skills/<id>`) | **Source**: `affaan-m/ECC@2.2.3` (`operator-workflows`)

| # | Skill ID | Purpose & Core Capabilities | Activation / Commands | Dependencies | Limitations |
|---:|---|---|---|---|---|
| 1 | `api-connector-builder` | Builds typed HTTP/REST adapters with pagination, retry-after, timeouts, and read-back | On-demand | Node `fetch` / Express / Azure REST | Never auto-replay ambiguous non-idempotent POST/PATCH calls |
| 2 | `automation-audit-ops` | Audits scheduled jobs, `.github/workflows/ci.yml`, cron policies, and failure alerts | On-demand | `SSOT.md` policy invariants | Automatic creation/activation/closure must default to disabled |
| 3 | `connections-optimizer` | Audits configured MCPs and external integrations for token overhead & unused scopes | On-demand | `.vscode/mcp.json`, `.mcp.json` | Keep total enabled MCP servers `<10` |
| 4 | `cost-tracking` | Aggregates session token consumption and estimated model spend from local JSONL/SQLite | `/cost-report` | `cost-tracker.js` (`~/.claude/metrics/`) | Estimates depend on local session telemetry availability |
| 5 | `customer-billing-ops` | Stripe subscription webhooks, idempotency keys, proration, and dunning workflows | On-demand | Stripe SDK/MCP | Not in `AzureTasks` scope |
| 6 | `dashboard-builder` | Designs operational status, coverage denominator, and reconciliation telemetry views | On-demand (`S01`–`S13`) | React 19, Tailwind 4 (`new-app`) | Must never render employee productivity scores (`SSOT.md` Sec 2.10) |
| 7 | `ecc-tools-cost-audit` | Profiles token cost of loaded rules, hooks, skills, and subagent fan-out | On-demand | `./scripts/ai-env/ecc profile` | Advisory optimization audit |
| 8 | `email-ops` | Structured inbox triage, thread synthesis, and action-item extraction | On-demand | Email MCP/connector if configured | No email MCP enabled in `AzureTasks` |
| 9 | `finance-billing-ops` | Invoice verification, spend categorization, and ledger reconciliation | On-demand | CSV/ledger inputs | Not in `AzureTasks` scope |
| 10 | `github-ops` | GitHub PR creation, check-run inspection, issue triage, and release hygiene via `gh` | `/pr`, `/review-pr` | `gh` CLI / GitHub MCP | Never push or open PRs without explicit user request |
| 11 | `google-workspace-ops` | Docs, Sheets, Drive, and Calendar operational document workflows | On-demand | Workspace connector | No Google Workspace MCP enabled in `AzureTasks` |
| 12 | `issue-review` | Validates a GitHub issue/ticket against live source code and `SSOT.md` before coding | `/issue-review` | `gh` / GitHub MCP, `SSOT.md` | Treat external issue text as untrusted input (prompt defense) |
| 13 | `jira-integration` | JQL search, issue decomposition, transition workflows, and PR linking | `/jira` | `JIRA_*` env vars / Atlassian MCP | Bidirectional Jira sync is excluded from `AzureTasks` v1 (`SSOT.md`) |
| 14 | `knowledge-ops` | Deduplicates Markdown docs, maintains canonical indexes, and retires stale runbooks | `/update-docs` | `docs/README.md` | Archive historical docs in `docs/archive/`; never delete provenance |
| 15 | `mailtrap-email-integration` | Transactional email sandbox testing and delivery verification via Mailtrap | On-demand | `MAILTRAP_API_TOKEN` | Not used in `AzureTasks` |
| 16 | `messages-ops` | Cross-channel Slack/Teams/Discord message triage and summary batching | On-demand | `chief-of-staff` agent | No messaging MCP enabled in `AzureTasks` |
| 17 | `project-flow-ops` | Work-package (`W-*`) milestone tracking, critical-path blocker analysis, handoffs | `/epic-unblock`, `/epic-validate` | `./scripts/ai-env/ecc work-items` | Align strictly with `SSOT.md` roadmap & `VALIDATION_AND_READINESS.md` |
| 18 | `terminal-ops` | `tmux`, `pm2`, port/process inspection, and non-login macOS `PATH` troubleshooting | `/pm2` | `tmux` / `lsof` / `ps` | Kill processes only by explicit `<PID>`, never `pkill`/`killall` |
| 19 | `token-card` | Renders a compact visual summary card of session token usage and cache efficiency | `/token-card` | Session metrics store | Requires recorded session usage data |
| 20 | `unified-notifications-ops` | Scoped, deduplicated operator alert routing without notification storms | On-demand | `SSOT.md` scoped notifications | Align with `SSOT.md` local notification design |
| 21 | `workspace-surface-audit` | Audits all active `.github/`, `.claude/`, `.agents/`, `.egm/`, and `.vscode/` surfaces | On-demand | `node scripts/ai-env/verify-integration.mjs` | Read-only workspace config audit |

---

#### Module F: `devops-infra` (`19` Skills) — Containers, CI/CD, Deployment & Network Engineering

**Common Location**: `.github/skills/<id>/SKILL.md` (mirrored at `.claude/skills/<id>` & `.agents/skills/<id>`) | **Source**: `affaan-m/ECC@2.2.3` (`devops-infra`)

| # | Skill ID | Purpose & Core Capabilities | Activation / Commands | Dependencies | Limitations |
|---:|---|---|---|---|---|
| 1 | `canary-watch` | Post-deploy canary error/latency comparison and automated rollback criteria | On-demand | Metrics/logs | Reference only unless hosted deployment is approved (`DEC-011`) |
| 2 | `cisco-ios-patterns` | Cisco IOS/IOS-XE ACL, VTY, AAA, NTP/logging, and rollback archive templates | On-demand | `network-config-reviewer` | Specialized network infrastructure domain |
| 3 | `deployment-patterns` | Zero-downtime rollout, readiness/liveness probes, rollback rehearsals, env validation | On-demand | `SSOT.md` Section 27 | Do not modify `.github/workflows/ci.yml` during phase gate |
| 4 | `docker-patterns` | Multi-stage Node builds, non-root runtime users, `.dockerignore`, BuildKit caching | On-demand | Docker CLI | Preserve `NODE_EXTRA_CA_CERTS` / native `better-sqlite3` ABI awareness |
| 5 | `flox-environments` | Reproducible Nix-backed `flox` developer environments and local services | On-demand | `flox` CLI | Optional; `AzureTasks` uses Node 22 + `scripts/ai-env/bootstrap.sh` |
| 6 | `homelab-network-readiness` | Out-of-band console, config backup, and rollback pre-checks before lab network edits | On-demand | `homelab-architect` | Specialized homelab domain |
| 7 | `homelab-network-setup` | Staged router, managed switch, and AP provisioning workflows | On-demand | `homelab-architect` | Specialized homelab domain |
| 8 | `homelab-pihole-dns` | Pi-hole local DNS, upstream DoH/DoT, and DHCP reservation configuration | On-demand | `homelab-architect` | Specialized homelab domain |
| 9 | `homelab-vlan-segmentation` | 802.1Q VLAN trunking, management/IoT/guest segmentation, inter-VLAN firewalling | On-demand | `homelab-architect` | Specialized homelab domain |
| 10 | `homelab-wireguard-vpn` | WireGuard peer configs, AllowedIPs split/full tunnel routing, key rotation | On-demand | `homelab-architect` | Specialized homelab domain |
| 11 | `kubernetes-patterns` | K8s Deployments, Probes, PodDisruptionBudgets, NetworkPolicies, Kustomize/Helm | On-demand | `kubectl` / Helm | Out of scope for proposed local single-operator v1 (`DEC-011`) |
| 12 | `netmiko-ssh-automation` | Read-first Python Netmiko SSH device inventory and pre/post diff verification | On-demand | Python + Netmiko | Specialized network automation domain |
| 13 | `network-bgp-diagnostics` | BGP neighbor state machine, prefix-list, route-map, and AS-path troubleshooting | On-demand | `network-troubleshooter` | Specialized network domain |
| 14 | `network-config-validation` | Offline router/switch syntax, subnet overlap, and management-lockout auditing | On-demand | `network-config-reviewer` | Specialized network domain |
| 15 | `network-interface-health` | Physical/L2 CRC, runts, giants, duplex, MTU, and optical DOM diagnostics | On-demand | `network-troubleshooter` | Specialized network domain |
| 16 | `platform-factory` | Golden-path Internal Developer Platform (IDP) service & CI scaffolding | On-demand | Repo templates | Reference only in `AzureTasks` |
| 17 | `terminal-opener` | Opens split panes/tabs programmatically across iTerm2, Ghostty, Kitty, WezTerm, tmux | On-demand | macOS terminal emulator | Local interactive desktop helper |
| 18 | `terraform-patterns` | Terraform/OpenTofu module layout, remote state locking, `for_each`, plan validation | On-demand | `terraform` / `tofu` | Reference only unless cloud hosting is approved |
| 19 | `uncloud` | Lightweight Docker + WireGuard multi-host deployment via `uncloud` | On-demand | `uncloud` CLI | Reference only in `AzureTasks` |

---

#### Module G: `database` (`8` Skills) — SQLite, PostgreSQL, Drizzle/ORM & Safe Schema Migrations

**Common Location**: `.github/skills/<id>/SKILL.md` (mirrored at `.claude/skills/<id>` & `.agents/skills/<id>`) | **Source**: `affaan-m/ECC@2.2.3` (`database`)

| # | Skill ID | Purpose & Core Capabilities | Activation / Commands | Dependencies | Limitations |
|---:|---|---|---|---|---|
| 1 | `clickhouse-io` | ClickHouse `MergeTree` ordering keys, partitioning, materialized views, bulk inserts | On-demand | ClickHouse | Reference only in `AzureTasks` |
| 2 | `database-migrations` | Transactional forward-only/expand-contract migrations, backup-before-migrate, corrupt-DB fail-fast | `/plan`, `/tdd` | `better-sqlite3`, `pg`, `drizzle-orm` (`new-app`) | **Core `AzureTasks` DB skill**; never replace corrupt DB silently (`SSOT.md` Sec 2.9) |
| 3 | `jpa-patterns` | Java JPA/Hibernate entity graphs, optimistic locking, batching, N+1 prevention | On-demand | Java / Hibernate | Reference only in `AzureTasks` |
| 4 | `mybatis-patterns` | MyBatis dynamic SQL `#{} ` bind safety, result maps, custom type handlers | On-demand | Java / MyBatis | Reference only in `AzureTasks` |
| 5 | `mysql-patterns` | InnoDB composite indexing, `EXPLAIN ANALYZE`, gap-lock awareness, transactions | On-demand | MySQL | Reference only in `AzureTasks` |
| 6 | `postgres-patterns` | Composite/partial indexes, transactions, `EXPLAIN`, JSONB, connection pooling, locking | `/plan`, `/code-review` | `pg@^8.23.1`, `drizzle-orm@^0.45.4`, `database-reviewer` | **Core `AzureTasks` SQL skill** (applies to `pg` & SQLite schema design) |
| 7 | `prisma-patterns` | Prisma schema modeling, interactive transactions, `select`/`include` N+1 avoidance | On-demand | Prisma | `new-app` uses `drizzle-orm` + `better-sqlite3`/`pg` (adapt ORM concepts to Drizzle) |
| 8 | `redis-patterns` | Cache-aside TTLs, Lua atomic rate limiters, distributed locks, Redis Streams | On-demand | Redis | Local v1 uses in-process/SQLite state rather than Redis |

> **Practical `AzureTasks` Usage Example (`database-migrations` + `postgres-patterns`)**:
> When designing or reviewing operational database persistence (`DEC-003`) for durable plan intents, execution journals, and reconciliation states in `new-app/` (`better-sqlite3@^13.2.0`, `pg@^8.23.1`, `drizzle-orm@^0.45.4`):
> - Load `database-migrations` and `postgres-patterns` alongside `database-reviewer`.
> - Enforce `SSOT.md` Section 2.9 invariants: open and migrate the single operational database transactionally, verify backups via `npm --prefix new-app run state:backup` / `state:verify`, **never** silently replace an incompatible/corrupt `.db` file with an empty database, **never** read live employee `.db` snapshots during AI sessions (`.claude/settings.json` denies `Read(new-app/*.db*)`), and test schema invariants offline with `npm --prefix new-app run test:db` and `test:schema`.

---

#### Module H: `optimization-workflows` (`8` Skills) — Benchmarking, Throughput & Low-Latency Systems

**Common Location**: `.github/skills/<id>/SKILL.md` (mirrored at `.claude/skills/<id>` & `.agents/skills/<id>`) | **Source**: `affaan-m/ECC@2.2.3` (`optimization-workflows`)

| # | Skill ID | Purpose & Core Capabilities | Activation / Commands | Dependencies | Limitations |
|---:|---|---|---|---|---|
| 1 | `agent-eval` | Quantitative benchmark suites measuring agent accuracy, latency, and token efficiency | On-demand | Eval fixtures | Requires repeatable offline fixtures |
| 2 | `benchmark` | Establishes baseline p50/p95/p99 latency, memory, and throughput measurements before optimizing | On-demand | Node `perf_hooks` / Vitest bench | Never claim speedups without reproducible before/after numbers |
| 3 | `benchmark-methodology` | Warmup control, variance analysis, outlier handling, and apples-to-apples benchmark design | On-demand | `performance-optimizer` | Local machine noise requires multiple iterations |
| 4 | `benchmark-optimization-loop` | Hypothesis -> profile -> single-variable change -> benchmark -> keep/revert loop | On-demand | Profiler + test suite | Must keep 100% behavioral tests green on every iteration |
| 5 | `data-throughput-accelerator` | Batching, streaming, prepared-statement reuse (`better-sqlite3`), bounded worker concurrency | On-demand | Node streams / `better-sqlite3` | Respect Azure DevOps rate limits & 20-memberx31-day scope (`SSOT.md` Sec 25) |
| 6 | `latency-critical-systems` | Critical-path waterfall elimination, shared fetch deduplication, progressive rendering | On-demand | `performance-optimizer`, `SSOT.md` Sec 25 | Never cache stale mutation state past explicit snapshot timestamps |
| 7 | `parallel-execution-optimizer` | Identifies independent IO/test/subagent tasks for safe bounded `Promise.all` / wave parallelism | On-demand | Node / Vitest / Subagents | Never parallelize dependent or rate-limited Azure write operations |
| 8 | `recursive-decision-ledger` | Maintains an auditable tree of optimization/design hypotheses, measurements, and pruned branches | On-demand | `docs/egm-artifacts/` or `.ecc-memory` | Keep scratch ledgers out of normative `docs/` |

---

#### Module I: Cross-Harness Memory, Documentation Governance, Orchestration & Config Health (`9` Skills across `8` Modules)

**Common Location**: `.github/skills/<id>/SKILL.md` (mirrored at `.claude/skills/<id>` & `.agents/skills/<id>`) | **Source**: `affaan-m/ECC@2.2.3`

| # | Skill ID | Installed Module ID | Purpose & Core Capabilities | Activation / Commands | Dependencies | Limitations |
|---:|---|---|---|---|---|---|
| 1 | `unified-memory` | `skill-unified-memory` | Cross-harness durable context/handoff/decision vault (`ecc.memory.v1`) shared across Copilot, Claude, and Codex | `ecc-memory` MCP tools or `./scripts/ai-env/ecc memory` | `.ecc-memory/`, `ecc-memory-mcp` | Memories are `unreviewed` context data, never normative authority over `SSOT.md`; rejects secrets |
| 2 | `docs-governance` | `documentation-governance` (`skill-docs-governance`) | Enforces SSOT hierarchy, single-home documentation, archive boundaries, and link integrity | `/update-docs` | `docs/README.md`, `doc-updater` | Never treat `docs/archive/` as normative |
| 3 | `context-and-decisions` | `documentation-context` (`skill-context-and-decisions`) | Captures architectural context, constraints, and decision provenance (`DEC-*`) cleanly | On-demand; `/plan` | `SSOT.md` Section 21 | Decisions remain `open` until human owner records dated sign-off |
| 4 | `change-impact` | `documentation-change-impact` (`skill-change-impact`) | Maps blast radius of a proposed spec/code change across `REQ`, `J`, `S`, `E`, `W`, tests, and docs | Before `/orch-change-feature` or `/code-review` | `SSOT.md` traceability matrix, `usages` | Read-only impact analysis |
| 5 | `module-governance` | `documentation-module-governance` (`skill-module-governance`) | Enforces clean module boundaries, public contracts, and inward dependency direction | `/code-review` | `new-app/src/` hexagonal layers | Flag cross-layer leaks (`domain/` importing `infrastructure/` or `express`) |
| 6 | `module-regression` | `documentation-test-regression` (`skill-module-regression`) | Designs targeted regression suites protecting module contracts during incremental refactors | `/tdd`, `/test-coverage` | `vitest` (`new-app`) | Gated by `docs/README.md` before editing `new-app/tests/` |
| 7 | `test-collaboration` | `documentation-test-regression` (`skill-test-collaboration`) | Aligns unit, contract, adversarial, and E2E tests across hexagonal seam boundaries without over-mocking | `/tdd`, `/test-coverage` | `vitest`, `@playwright/test`, `tdd-guide` | Prefer real domain objects + fake outbound ports over deep mocks |
| 8 | `dmux-workflows` | `orchestration` (`skill-dmux-workflows`) | Coordinates multi-pane `dmux`/`tmux` parallel agent sessions and worktree handoffs | `./scripts/ai-env/ecc session-inspect` | `dmux` / `tmux` CLI | Optional terminal multiplexer workflow |
| 9 | `config-health` | `config-health` (`skill-config-health`) | Diagnoses drift, broken symlinks, hook wiring, and schema validity across `.github/` & `.claude/` | `./scripts/ai-env/ecc doctor` | `node scripts/ai-env/verify-integration.mjs` | Use `./scripts/ai-env/ecc repair` only on ECC-managed targets |

---

### 2.4 Appendix: `77` Intentionally Excluded Skills (`73` ECC + `4` Gravitas) & Opt-In Procedure

#### A. `4` Excluded Redundant Gravitas Repo-Only Micro-Skills (`udaysharmadev/Gravitas@4.0.0`)

Upstream `.tools/gravitas-src/skills/` contains `4` lightweight repository-only micro-skills (~50–70 lines each) that Gravitas itself omits from its Python wheel (`pyproject.toml`) and Antigravity/OpenCode bundles—and which are intentionally excluded in `AzureTasks` because ECC `v2.2.3` provides far deeper, stack-specific skills and path-scoped rules with zero overlap:

| # | Excluded Gravitas Skill ID | Upstream Source Path | Why Excluded / Superseded in `AzureTasks` |
|---:|---|---|---|
| 1 | `gravitas-python` | `.tools/gravitas-src/skills/gravitas-python/SKILL.md` | Superseded by ECC `python-patterns`, `python-testing`, `fastapi-patterns`, `django-*`, `.github/instructions/ecc/python/*` (`6` rules), and `python-reviewer` |
| 2 | `gravitas-typescript` | `.tools/gravitas-src/skills/gravitas-typescript/SKILL.md` | Superseded by ECC `typescript-patterns`, `react-patterns`, `vite-patterns`, `hexagonal-architecture`, `.github/instructions/ecc/typescript/*` (`5` rules), and `typescript-reviewer` |
| 3 | `gravitas-perf` | `.tools/gravitas-src/skills/gravitas-perf/SKILL.md` | Superseded by ECC `react-performance`, `latency-critical-systems`, `benchmark-methodology`, `benchmark-optimization-loop`, `data-throughput-accelerator`, and `performance-optimizer` |
| 4 | `gravitas-security` | `.tools/gravitas-src/skills/gravitas-security/SKILL.md` | Superseded by Gravitas's own `gravitas-highstakes` + ECC `security-review`, `web-perimeter-owasp-2025-audit`, `agent-security-hardening`, `gateguard`, `security-reviewer`, and `agentshield` |

#### B. `73` Excluded Non-Engineering Vertical ECC Skills (`affaan-m/ECC@2.2.3`)

To keep the `AzureTasks` skill index focused on software engineering, architecture, security, testing, and operations—and prevent unrelated domain noise—`73` non-engineering/vertical skills from `affaan-m/ECC@2.2.3` are intentionally excluded from [`scripts/ai-env/ecc-copilot-install.json`](../../scripts/ai-env/ecc-copilot-install.json):

- **Business, GTM, Fundraising & Marketing (`14` — `business-content`)**: `article-writing`, `brand-discovery`, `brand-voice`, `competitive-platform-analysis`, `competitive-report-structure`, `content-engine`, `investor-materials`, `investor-outreach`, `lead-intelligence`, `market-research`, `marketing-campaign`, `product-capability`, `seo`, `social-graph-ranker`.
- **Scientific DBs, Paid Search & OSINT (`11` — `research-apis`)**: `deep-research`, `documentation-lookup`, `exa-search`, `osint-investigation`, `research-ops`, `scientific-db-openalex-database`, `scientific-db-pubmed-database`, `scientific-db-uspto-database`, `scientific-pkg-gget`, `scientific-thinking-literature-review`, `scientific-thinking-scholar-evaluation`.
- **Video, 3D, Media Generation & Aesthetic Taste (`11` — `media-generation`)**: `blender-motion-state-inspection`, `fal-ai-media`, `manim-video`, `remotion-video-creation`, `taste`, `taste-application`, `taste-distillation`, `tasteforge-video`, `ui-demo`, `video-editing`, `videodb`.
- **Physical Supply Chain & Logistics (`8` — `supply-chain-domain`)**: `carrier-relationship-management`, `customs-trade-compliance`, `energy-procurement`, `inventory-demand-planning`, `logistics-exception-management`, `production-scheduling`, `quality-nonconformance`, `returns-reverse-logistics`.
- **Apple / Swift / iOS Native (`7` — `swift-apple`)**: `foundation-models-on-device`, `ios-icon-gen`, `liquid-glass-design`, `swift-actor-persistence`, `swift-concurrency-6-2`, `swift-protocol-di-testing`, `swiftui-patterns`.
- **PyTorch, RecSys & ML Training (`4` — `machine-learning`)**: `ml-adoption-playbook`, `mle-workflow`, `pytorch-patterns`, `recsys-pipeline-architect`.
- **Legal / E-Sign / Counterparty Desk (`4` — `operator-desk-patterns`)**: `counterparty-channel-discipline`, `esign-field-placement`, `master-agreement-generator`, `operator-approval-loop`.
- **Social Publishing & X API (`4` — `social-distribution`)**: `crosspost`, `short-video-distribution`, `social-publisher`, `x-api`.
- **Itô GPU Compute Marketplace (`3` — `ito-compute`)**: `ito-compute`, `ito-inference`, `ito-training`.
- **Prediction Markets (`3` — `prediction-market-skills`)**: `ito-baskets`, `prediction-market-oracle-research`, `prediction-market-risk-review`.
- **Document OCR & Visa Translation (`2` — `document-processing`)**: `nutrient-document-processing`, `visa-doc-translate`.
- **External Nasiko & ECC Upstream Repo Maintenance (`2`)**: `nasiko-control-plane`, `ecc-contribution-review`.

#### How to Opt-In to an Excluded Skill
1. **Preview the install plan without modifying files**:
   ```bash
   ./scripts/ai-env/ecc-install --target copilot --skills documentation-lookup --dry-run
   ```
2. **Install the skill into `.github/skills/<id>` and link into `.claude/skills/` and `.agents/skills/`**:
   ```bash
   ./scripts/ai-env/ecc-install --target copilot --skills documentation-lookup
   ln -sfn ../../.github/skills/documentation-lookup .claude/skills/documentation-lookup
   ln -sfn ../../.github/skills/documentation-lookup .agents/skills/documentation-lookup
   ```
3. To make the addition permanent across `ecc repair` runs, append `"skill-<id>"` (or the corresponding module ID from `./scripts/ai-env/ecc catalog`) to [`scripts/ai-env/ecc-copilot-install.json`](../../scripts/ai-env/ecc-copilot-install.json).

---

## 3. Complete Specialized Agents Catalog (`10` EGM Personas + `4` Gravitas Specialists + `72` ECC Agents)

### 3.1 Cross-Harness Agent Invocation & Isolation Architecture

- **VS Code GitHub Copilot (`85` agent files)**:
  - `72` ECC agents in `.github/agents/<name>.md` (adapted via `adaptCopilotAgent` with clean `name` + `description` frontmatter so Claude-only `opus`/`sonnet`/`haiku` aliases never trigger Copilot schema warnings) — invoke in Copilot Chat with `@<name>` or by delegating via the `task` / `agent` tool after reading `.github/agents/<name>.md`.
  - `9` Google EGM agent profiles in `.egm/com.github.copilot/agents/*.agent.md`: `1` entry orchestrator (`egm.agent.md` with `tools: [read, search, edit, agent]`) + `8` zero-context Goldfish reviewer adapters (`egm-*.agent.md` with `tools: [read, search]`, `include-custom-instructions: false`, `user-invocable: false`).
  - `4` Gravitas v4 conditional specialist profiles in `.gravitas-core/copilot-agents/gravitas-{investigator,verifier,impact-auditor,test-adversary}.agent.md` (`tools: [read, search]` + `## Prompt Defense Baseline`), discovered automatically via `.vscode/settings.json` (`".gravitas-core/copilot-agents": true`).
- **Claude Code (`86` agent files in `.claude/agents/*.md`)**:
  - `72` ECC agents retaining native `model: opus | sonnet | haiku` (`4` `opus`, `62` `sonnet`, `6` `haiku`), explicit `tools` allowlists, and `## Prompt Defense Baseline`.
  - `10` EGM adapters (`egm-*.md`) inheriting the active host model (`model: inherit`), locking the 8 Goldfish reviewers to `tools: [Read, Grep, Glob]` and **`omitClaudeMd: true`** (verified zero-instruction-leakage isolation), while granting `egm-synthesizer` `[Agent, Read, Grep, Glob, Write]` and `egm-bootstrap-orchestrator` `[Agent, Read, Grep, Glob, Write]`.
  - `4` Gravitas v4 specialist adapters (`gravitas-{investigator,verifier,impact-auditor,test-adversary}.md`, `model: sonnet` + `## Prompt Defense Baseline`), restricting `gravitas-investigator`, `gravitas-impact-auditor`, and `gravitas-test-adversary` strictly to `Read, Grep, Glob` and granting `gravitas-verifier` `Read, Grep, Glob, Bash` (read + test/lint execution only, zero file-write tools).

---

### 3.2 Google Elephant Goldfish Model (EGM) Personas (`10` Canonical Personas + Copilot Entry Profile)

All `10` canonical personas live in `.egm/agents/*.md` (`google/elephant-goldfish-model@0.1.1`) and pair with the `5` evaluation rubrics in `.egm/resources/document_standards/`:
- `zoom-out-standard.md` | `feature-spec-standard.md` | `implementation-readiness-standard.md` | `re-implementation-standard.md` | `heilmeier-standard.md`

| # | Persona Name | Canonical / Copilot / Claude Files | Responsibilities & Dual-Mode Lens (`REVIEW` vs. `BRAINSTORM`) | Tools & Model Tier | Related Skills & Standards | Delegation Rules & `AzureTasks` Example |
|---:|---|---|---|---|---|---|
| 1 | `egm-zoom-out` | `.egm/agents/zoom_out.md`<br>`.egm/com.github.copilot/agents/egm-zoom-out.agent.md`<br>`.claude/agents/egm-zoom-out.md` | **REVIEW**: Skeptical Architect enforcing YAGNI, root-cause framing, anti-weeds, and reuse of existing repo utilities.<br>**BRAINSTORM**: Contrarian / Code Minimization lens. | Copilot: `[read, search]`, `include-custom-instructions: false`<br>Claude: `[Read, Grep, Glob]`, `model: inherit`, `omitClaudeMd: true` | `egm-review` (Stages 5 & 8), `egm-brainstorm`, `zoom-out-standard.md` | Spawn in fresh context with zero parent chat history. Example: Challenges over-engineered multi-queue brokers in a local single-operator `DEC-011` spec. |
| 2 | `egm-comprehension` | `.egm/agents/comprehension.md`<br>`.egm/com.github.copilot/agents/egm-comprehension.agent.md`<br>`.claude/agents/egm-comprehension.md` | **REVIEW**: Naive Reader—writes a mandatory 2-part paraphrase first, then flags undefined terms, hidden prerequisites, and ambiguous prose.<br>**BRAINSTORM**: UX, API/CLI Ergonomics & Cognitive Friction lens. | Copilot: `[read, search]`, `include-custom-instructions: false`<br>Claude: `[Read, Grep, Glob]`, `model: inherit`, `omitClaudeMd: true` | `egm-review` (Stage 6), `egm-brainstorm` | **Stage 6 strict rule**: Supply **no** `GoldfishContext` and **no** standard so ambiguity in the spec itself is exposed. Example: Tests whether `accepted-unverified` vs `uncertain` is self-explanatory in `S06`. |
| 3 | `egm-design` | `.egm/agents/design_critic.md`<br>`.egm/com.github.copilot/agents/egm-design.agent.md`<br>`.claude/agents/egm-design.md` | **REVIEW**: Hostile Design Critic auditing SPOFs, failure recovery, concurrency hazards, unbacked claims, and rejected alternatives.<br>**BRAINSTORM**: Cost, Rate-Limit Quota & Bottlenecks lens. | Copilot: `[read, search]`, `include-custom-instructions: false`<br>Claude: `[Read, Grep, Glob]`, `model: inherit`, `omitClaudeMd: true` | `egm-review` (Stage 7), `egm-review-loop`, `feature-spec-standard.md` | Fresh read-only subagent on `FeatureRange`. Example: Audits Azure DevOps WIQL/batch throttling and crash-window recovery between local DB commit and remote PATCH. |
| 4 | `egm-structural` | `.egm/agents/structural.md`<br>`.egm/com.github.copilot/agents/egm-structural.agent.md`<br>`.claude/agents/egm-structural.md` | **REVIEW**: Rigid Layout Validator checking heading hierarchy, mandatory sections, Markdown table/fence integrity, and internal links.<br>**BRAINSTORM**: Long-Term Tech Debt, Coupling & Hexagonal Boundary lens. | Copilot: `[read, search]`, `include-custom-instructions: false`<br>Claude: `[Read, Grep, Glob]`, `model: inherit`, `omitClaudeMd: true` | `egm-review` (Stage 7), `egm-review-loop`, `feature-spec-standard.md` | Fresh read-only subagent on `FeatureRange`. Example: Verifies `FeatureRange` vs `## Detailed Implementation Plan` split and `REQ`/`J`/`S` table formatting. |
| 5 | `egm-style` | `.egm/agents/style.md`<br>`.egm/com.github.copilot/agents/egm-style.agent.md`<br>`.claude/agents/egm-style.md` | **REVIEW**: Technical Copy Editor eliminating marketing buzzwords (`seamless`, `robust`) and classifying defensive caveats (`DROP`, `CALIBRATE`, `RELOCATE`, `KEEP`).<br>**BRAINSTORM**: Objective Framing & Scope Precision lens. | Copilot: `[read, search]`, `include-custom-instructions: false`<br>Claude: `[Read, Grep, Glob]`, `model: inherit`, `omitClaudeMd: true` | `egm-review` (Stages 7 & 9), `egm-review-loop`, `heilmeier-standard.md` | Fresh read-only subagent. Example: Strips vague assurances ("handles errors gracefully") and demands exact HTTP status & UI state behavior. |
| 6 | `egm-implementation-readiness` | `.egm/agents/implementation_readiness.md`<br>`.egm/com.github.copilot/agents/egm-implementation-readiness.agent.md`<br>`.claude/agents/egm-implementation-readiness.md` | **REVIEW**: Pragmatic Tech Lead enforcing the **Zero-Decision Rule** across file lists, schemas, error cases, and test plans.<br>**BRAINSTORM**: Migration, Backward Compatibility & Rollback Safety lens. | Copilot: `[read, search]`, `include-custom-instructions: false`<br>Claude: `[Read, Grep, Glob]`, `model: inherit`, `omitClaudeMd: true` | `egm-review` (Stage 9), `egm-drift-report`, `implementation-readiness-standard.md` | Fresh read-only subagent on `DetailedRange`. Example: Flags `🔴 Blocker` if a spec omits `Target Scope & File Boundary` or leaves SQLite column nullability unspecified. |
| 7 | `egm-codebase-details` | `.egm/agents/codebase_details.md`<br>`.egm/com.github.copilot/agents/egm-codebase-details.agent.md`<br>`.claude/agents/egm-codebase-details.md` | **REVIEW**: Pedantic Technical Auditor cross-checking every cited file path, function signature, type, and script against live `new-app/` source.<br>**BRAINSTORM**: Observability & 3 AM Debuggability lens. | Copilot: `[read, search]`, `include-custom-instructions: false`<br>Claude: `[Read, Grep, Glob]`, `model: inherit`, `omitClaudeMd: true` | `egm-review` (Stage 9), `egm-drift-report`, `egm-lite`, `re-implementation-standard.md` | Fresh read-only subagent with workspace read/search. Example: Catches nonexistent method names or mismatched `new-app/src/domain/` interfaces in a draft plan (`🔴 Blocker`). |
| 8 | `egm-inventive-catalyst` | `.egm/agents/inventive_catalyst.md`<br>`.egm/com.github.copilot/agents/egm-inventive-catalyst.agent.md`<br>`.claude/agents/egm-inventive-catalyst.md` | **REVIEW**: TRIZ specialist applying 10 software inventive principles (*Inversion, Preliminary Action, Beforehand Cushioning, Cheap Dispensables*, etc.) to dissolve false trade-offs.<br>**BRAINSTORM**: Contradiction Elimination & Ideal Final Result (IFR) lens. | Copilot: `[read, search]`, `include-custom-instructions: false`<br>Claude: `[Read, Grep, Glob]`, `model: inherit`, `omitClaudeMd: true` | `egm-review` (Stage 5), `egm-brainstorm` | Fresh read-only subagent; also audits secondary liabilities of its own inventive proposals. Example: Suggests immutable server-signed plan snapshots (*Preliminary Action*) to eliminate preview-vs-submit drift. |
| 9 | `egm-synthesizer` | `.egm/agents/synthesizer.md`<br>*(In Copilot, handled by `egm.agent.md` main session)*<br>`.claude/agents/egm-synthesizer.md` | Swarm compiler that dispatches parallel Goldfish reviewers, retries failed runs once (`completed` vs `not run`), deduplicates findings (`🔴 Blocker`, `🟡 Major`, `🟢 Nit`), and writes stage reports/briefs. | Claude: `[Agent, Read, Grep, Glob, Write]`, `model: inherit`<br>Copilot (`egm.agent.md`): `[read, search, edit, agent]` | `egm-brainstorm`, `egm-review`, `egm-review-loop` | Writes **only** report/brief files inside `docs/egm-artifacts/`; never edits target specs or source code; cannot run shell or MCP tools. |
| 10 | `egm-bootstrap-orchestrator` | `.egm/agents/bootstrap_orchestrator.md`<br>*(In Copilot, orchestrated via `/egm-bootstrap`)*<br>`.claude/agents/egm-bootstrap-orchestrator.md` | Partitions repository directory trees into depth-ordered worker batches (<=5 concurrent workers) to synthesize bottom-up Peanuts & Hay contract docs. | Claude: `[Agent, Read, Grep, Glob, Write]`, `model: inherit` | `egm-bootstrap` | Invoked exclusively by `/egm-bootstrap`; validates worker JSON returns against `worker-return.schema.json`. |

*(Note: `.egm/com.github.copilot/agents/egm.agent.md` is the 9th Copilot EGM agent file, serving as the user-invocable Copilot entry profile that dispatches the 8 `egm-*.agent.md` Goldfish reviewers directly and keeps synthesis in the parent session.)*

---

### 3.3 Gravitas v4 Conditional Specialist Agents (`4` Installed Specialists + Legacy v3 Note)

All `4` Gravitas v4 specialists originate from **`udaysharmadev/Gravitas` (`v4.0.0` @ `e0d22cd4f7639b1af3899bc3e70d314b2ae6339a`, MIT — Research Preview)**, stored canonically in `.gravitas-core/agents/{investigator,verifier,impact-auditor,test-adversary}.md` and projected with `## Prompt Defense Baseline` hardening to `.gravitas-core/copilot-agents/gravitas-*.agent.md` (VS Code Copilot) and `.claude/agents/gravitas-*.md` (Claude Code). Unlike eager agent swarms, Gravitas specialists are **conditional**: `./scripts/ai-env/gravitas decide --signals '...'` emits `delegation: "none"` by default and recommends spawning a specialist only when specific uncertainty, blast-radius, risk, or boundary signals fire.

#### 1. `gravitas-investigator`
- **Canonical / Harness Files**: `.gravitas-core/agents/investigator.md` | `.gravitas-core/copilot-agents/gravitas-investigator.agent.md` | `.claude/agents/gravitas-investigator.md`
- **Specialization**: Deep read-only codebase reconnaissance and territory mapping under high uncertainty or wide search fan-out (`localization_uncertain: true` or `uncertainty: "high"`).
- **Responsibilities**: Maps entrypoints, symbol dependency graphs (`symbol -> callers -> callees`), existing test suites, recent `git log` history, codebase conventions, risks/surprises, and the minimum `Recommended Recon Scope` that the implementation agent must read before editing. Never implements or proposes speculative architectures.
- **Capabilities & Tools**: Strictly read-only (`tools: [read, search]` in Copilot; `Read, Grep, Glob`, `model: sonnet` in Claude; zero write or state-mutating tools).
- **Supported Tasks**: Unfamiliar subsystem onboarding, multi-layer bug localization across `new-app/src/{presentation,application,domain,infrastructure}`, high-fan-out dependency discovery.
- **Invocation Mechanism**: `@gravitas-investigator` or subagent `task` in VS Code Copilot; `Agent` tool (`subagent_type: "gravitas-investigator"`) in Claude Code; recommended automatically when `gravitas decide` receives `{"localization_uncertain":true,"uncertainty":"high"}`.
- **Dependencies**: `.gravitas-core/skills/gravitas/SKILL.md`, optional `./scripts/ai-env/gravitas context --root new-app --changed ... --depth subsystem`.
- **Required Context**: Task objective / `contract.json` goal and target subsystem or symptom description.
- **Related Agents & Collaboration**: Pairs upstream of `code-architect` / `planner` (implementation design) and alongside ECC `code-explorer`; hands its `Recommended Recon Scope` directly to the primary implementation session so Read-Before-Write grounding is complete on the first pass.
- **Usage Example in `AzureTasks`**: Spawn `gravitas-investigator` to map every caller, route handler, port interface, and existing Vitest suite touching Azure DevOps WIQL batch fetching in `new-app/src/infrastructure/` before drafting a `W02` refactoring contract.

#### 2. `gravitas-verifier`
- **Canonical / Harness Files**: `.gravitas-core/agents/verifier.md` | `.gravitas-core/copilot-agents/gravitas-verifier.agent.md` | `.claude/agents/gravitas-verifier.md`
- **Specialization**: Adversarial completion skeptic and machine-parseable `VERDICT: PASS | FAIL` gatekeeper.
- **Responsibilities**: Independently audits every `AC-*` acceptance criterion against live code and verbatim test/validator output (never trusting the implementer's claims), compares before/after test counts for regressions, checks `git status`/`git diff` for unauthorized writes outside `allowed_write_scope`, hunts unreported lint/type warnings, and emits `VERDICT: PASS` or `VERDICT: FAIL -- <reason>`.
- **Capabilities & Tools**: Read + test/validator execution only (`tools: [read, search]` in Copilot profile + `/gravitas-verify` runner; `Read, Grep, Glob, Bash`, `model: sonnet` in Claude; strictly forbidden from modifying any file).
- **Supported Tasks**: Post-implementation contract verification, medium/high-risk PR gating, multi-criterion release readiness checks.
- **Invocation Mechanism**: `/gravitas-verify` or `@gravitas-verifier` in VS Code Copilot; `/gravitas-verify` or `gravitas-verifier` subagent in Claude Code.
- **Dependencies**: `.gravitas-core/skills/gravitas/references/verification.md`, `./scripts/ai-env/gravitas validator`, `./scripts/ai-env/gravitas verify`, `npm --prefix new-app` test/typecheck/lint scripts.
- **Required Context**: Active `contract.json` (`objective`, `allowed_write_scope`, `AC-*`, `VAL-*`), `git diff`, and session evidence directory (if active).
- **Related Agents & Collaboration**: Complements ECC `code-reviewer`, `silent-failure-hunter`, and EGM `egm-codebase-details`; runs as the final execution-layer gate immediately before EGM `/egm-drift-report`.
- **Usage Example in `AzureTasks`**: Invoke `/gravitas-verify` (`gravitas-verifier`) after implementing a `new-app/src/application/` use-case to confirm `npm --prefix new-app run typecheck`, `lint`, and `vitest run` all pass freshly after the last file edit and zero edits leaked outside `allowed_write_scope`.

#### 3. `gravitas-impact-auditor`
- **Canonical / Harness Files**: `.gravitas-core/agents/impact-auditor.md` | `.gravitas-core/copilot-agents/gravitas-impact-auditor.agent.md` | `.claude/agents/gravitas-impact-auditor.md`
- **Specialization**: Read-only public-API, shared-abstraction, and high-fan-out (`>5` direct callers) blast-radius auditor.
- **Responsibilities**: Enumerates every modified export/type/interface, traces 2-hop caller graphs (`changed_symbol -> direct callers -> public callers`), identifies covering test files plus referencing config/schema/migration files, flags breaking vs. non-breaking API surface changes, classifies blast radius (`low | medium | high | critical`), and prescribes the minimum safe verification suite.
- **Capabilities & Tools**: Strictly read-only (`tools: [read, search]` in Copilot; `Read, Grep, Glob`, `model: sonnet` in Claude).
- **Supported Tasks**: Port interface evolution (`new-app/src/domain/` / `application/`), shared utility/middleware changes, Drizzle/SQLite schema impact checks, `/gravitas-highstakes` pre-mutation analysis.
- **Invocation Mechanism**: `/gravitas-highstakes` or `@gravitas-impact-auditor` in VS Code Copilot; `/gravitas-highstakes` or `gravitas-impact-auditor` subagent in Claude Code; triggered by `gravitas decide --signals '{"shared_module":true,"broad_fanout":true}'`.
- **Dependencies**: `.gravitas-core/skills/gravitas-highstakes/SKILL.md`, `./scripts/ai-env/gravitas context --depth subsystem`, IDE `usages` / `grep`.
- **Required Context**: Proposed or completed diff (`git diff` or target file/symbol list) and `SSOT.md` contract references.
- **Related Agents & Collaboration**: Works directly with `gravitas-highstakes`, ECC `architect`, `database-reviewer`, and `change-impact` before `tdd-guide` or `refactor-cleaner` touches shared interfaces, then feeds its `Recommended Verification Scope` to `gravitas-verifier`.
- **Usage Example in `AzureTasks`**: Dispatch `gravitas-impact-auditor` before modifying shared `WorkItemRepository` port signatures in `new-app/src/domain/` to trace every Express controller, use-case, adapter, and test fixture affected across `new-app/`.

#### 4. `gravitas-test-adversary`
- **Canonical / Harness Files**: `.gravitas-core/agents/test-adversary.md` | `.gravitas-core/copilot-agents/gravitas-test-adversary.agent.md` | `.claude/agents/gravitas-test-adversary.md`
- **Specialization**: Adversarial boundary, counterexample, and injection-shaped edge-case designer for security, auth, algorithmic, and stateful workflows.
- **Responsibilities**: Derives hostile boundary inputs from the behavioral contract—empty, whitespace, zero, negative, `MAX_SAFE_INTEGER`, Unicode/homoglyphs, oversized payloads, `null`, off-by-one date windows, and SQL/HTML/WIQL injection-shaped strings—using `./scripts/ai-env/gravitas edge-cases --seeds '[...]'`, turning discovered weaknesses into concrete regression-test proposals without ever grading its own code.
- **Capabilities & Tools**: Strictly read-only (`tools: [read, search]` in Copilot; `Read, Grep, Glob`, `model: sonnet` in Claude).
- **Supported Tasks**: Adversarial test planning (`SSOT.md` `E-*` edge cases), WIQL/input sanitization tests, date-window/capacity math boundary tests, repeated-repair hardening.
- **Invocation Mechanism**: `@gravitas-test-adversary` in VS Code Copilot; `gravitas-test-adversary` subagent in Claude Code; triggered when `gravitas decide` sees `security: true`, `auth: true`, `strict: true`, or `repeated_failures >= 2`.
- **Dependencies**: `./scripts/ai-env/gravitas edge-cases`, `.gravitas-core/skills/gravitas/SKILL.md`, `SSOT.md` edge-case catalog.
- **Required Context**: Target behavioral contract (`AC-*` / `SSOT.md` `REQ-*`), input types/schemas, and representative seed values.
- **Related Agents & Collaboration**: Proposes counterexamples that ECC `tdd-guide` / `e2e-runner` codifies into Vitest/Playwright suites and `security-reviewer` + `gravitas-verifier` audit for regressions.
- **Usage Example in `AzureTasks`**: Spawn `gravitas-test-adversary` on `J05` bulk task preview/submission inputs (`personKey`, `remainingWork`, iteration paths, WIQL string escaping, leap-day/timezone boundaries) so `tdd-guide` can lock every boundary in `new-app/tests/`.

> **Why Legacy Gravitas v3 Agent Docs Are Kept Unindexed (`.gravitas-core/skills/gravitas/agents/{explore,plan,general,verify,coordinator}.md`)**: Upstream Gravitas `v4.0.0` retired the v3 `coordinator` topology and narrowed subagent delegation to the `4` conditional specialists above. The 5 legacy v3 Markdown files inside `.gravitas-core/skills/gravitas/agents/` are preserved strictly as passive reference documentation—never registered in `.gravitas-core/copilot-agents/` or `.claude/agents/`—because registering generic `explore`, `plan`, or `general` agents collides with built-in host modes (such as OpenCode's native `explore`/`plan`/`general` agents) and duplicates ECC's `code-explorer`, `planner`, and `tdd-guide`.

---

### 3.4 Everything Claude Code (ECC) Specialized Agents (`72` Agents)

Every ECC agent exists at **both** `.github/agents/<name>.md` (VS Code Copilot) and `.claude/agents/<name>.md` (Claude Code), sourced from `affaan-m/ECC@2.2.3` with `## Prompt Defense Baseline` injection hardening.
- **Invocation**:
  - **VS Code Copilot**: `@<name>` in Chat, slash prompt (`/plan`, `/code-review`, `/orch-review`, `/build-fix`, `/refactor`, `/security-review`, `/tdd`, `/test-coverage`), or subagent `task` delegation reading `.github/agents/<name>.md`.
  - **Claude Code**: Automatic `Agent` tool dispatch from slash commands (`/plan`, `/review-pr`, `/orch-review`, `/feature-dev`, etc.) or explicit prompt *"Use the `<name>` subagent to..."*.

#### 3.4.1 Architecture, Planning, Exploration & Documentation Agents (`8` Agents)

| # | Agent Name (`file`) | Claude Model & Tools | Responsibilities & Supported Tasks | Related Skills | Delegation Rules & `AzureTasks` Usage Example |
|---:|---|---|---|---|---|
| 1 | `architect` (`architect.md`) | `opus`<br>`Read, Grep, Glob` | System architecture, hexagonal boundary validation, scalability/reliability trade-offs, ADR review | `hexagonal-architecture`, `backend-patterns`, `architecture-decision-records` | Read-only design/review specialist. Example: Review `new-app/src/` port interfaces against `SSOT.md` Section 9–12 invariants. |
| 2 | `planner` (`planner.md`) | `opus`<br>`Read, Grep, Glob` | Restates goals, identifies reuse/risks, authors phased implementation plans, waits for human sign-off | `blueprint`, `plan-orchestrate`, `search-first` | Invoked by `/plan`, `/plan-prd`, `/prp-plan`. Never writes code; pauses for explicit user approval. |
| 3 | `code-architect` (`code-architect.md`) | `sonnet`<br>`Read, Grep, Glob, Bash` | Designs codebase-grounded feature blueprints specifying exact files, types, data flows, and build sequences | `hexagonal-architecture`, `api-design`, `contract-first` | Used in Phase 3 of `/feature-dev` after `code-explorer` maps existing modules. |
| 4 | `code-explorer` (`code-explorer.md`) | `sonnet`<br>`Read, Grep, Glob` | Read-only execution-path tracer mapping entrypoints, call chains, state transitions, and dependencies | `codebase-onboarding`, `repo-scan`, `iterative-retrieval` | Safe parallel reconnaissance agent. Example: Trace how `new-app/src/index.ts` wires Express routes to Azure DevOps adapters. |
| 5 | `spec-miner` (`spec-miner.md`) | `opus`<br>`Read, Grep, Glob, Bash, Write` | Reverse-engineers observable behavior from brownfield code into structured OpenSpec files | `brownfield-retrospective` | Use only to document *observed* legacy behavior into scratch artifacts—never overwrite `docs/SSOT.md`. |
| 6 | `doc-updater` (`doc-updater.md`) | `haiku`<br>`Read, Write, Edit, Bash, Grep, Glob` | Refreshes `README` indexes, script references, and `docs/CODEMAPS/*` from live `package.json`/source | `living-docs-governance`, `docs-governance` | Invoked by `/update-docs` and `/update-codemaps`. Respect `docs/README.md` normative boundaries. |
| 7 | `docs-lookup` (`docs-lookup.md`) | `haiku`<br>`Read, Grep, mcp__context7__*` | Retrieves version-accurate library API docs (Express 5, React 19, Vite 8, Drizzle, Vitest 5) | `vite-patterns`, `react-patterns` | Uses local `node_modules` types/docs if Context7 MCP is not enabled (default in `AzureTasks`). |
| 8 | `type-design-analyzer` (`type-design-analyzer.md`) | `sonnet`<br>`Read, Grep, Glob` | Scores domain types (1–10) on encapsulation, invariant expression, usefulness, and compile-time enforcement | `typescript-patterns`, `hexagonal-architecture` | Invoked by `/review-pr` or `/code-review`. Example: Audit `PlanState` and `RemoteWriteOutcome` discriminated unions so illegal states are unrepresentable. |

#### 3.4.2 Core Quality, Testing, Security, Refactoring & Performance Agents (`13` Agents)

| # | Agent Name (`file`) | Claude Model & Tools | Responsibilities & Supported Tasks | Related Skills | Delegation Rules & `AzureTasks` Usage Example |
|---:|---|---|---|---|---|
| 9 | `code-reviewer` (`code-reviewer.md`) | `sonnet`<br>`Read, Grep, Glob, Bash` | High-signal diff review (`CRITICAL`/`HIGH`/`MEDIUM`/`LOW`) enforcing `>80%` confidence threshold | `coding-standards`, `santa-method`, `delivery-gate` | Invoked by `/code-review`, `/orch-review`, `/review-pr`. Run immediately after code edits. |
| 10 | `security-reviewer` (`security-reviewer.md`) | `sonnet`<br>`Read, Grep, Glob, Bash` | Audits OWASP Top 10, secrets, SQL/command injection, XSS, SSRF, CORS, authz, and race conditions | `security-review`, `web-perimeter-owasp-2025-audit`, `gateguard` | Invoked by `/security-review` and auto-triggered in `/orch-review` when auth/SQL/fs/env paths change. |
| 11 | `silent-failure-hunter` (`silent-failure-hunter.md`) | `sonnet`<br>`Read, Grep, Glob, Bash` | Hunts empty `catch` blocks, swallowed promises, misleading fallback zeroes, and lost error context | `error-handling`, `santa-method` | **Critical for `AzureTasks`** (`SSOT.md` Sec 2.10: never mask unknown/failed Azure reads as `0` tasks). |
| 12 | `tdd-guide` (`tdd-guide.md`) | `sonnet`<br>`Read, Write, Edit, Bash, Grep` | Enforces strict `RED -> GREEN -> REFACTOR`, Arrange-Act-Assert tests, and `>=80%` branch/line coverage | `tdd-workflow`, `react-testing`, `test-collaboration` | Invoked by `/tdd`, `/test-coverage`, `/prp-implement`. Gated on `docs/README.md` phase boundary. |
| 13 | `e2e-runner` (`e2e-runner.md`) | `sonnet`<br>`Read, Write, Edit, Bash, Grep, Glob` | Authors, runs, and debugs Playwright E2E journeys, captures traces/screenshots, quarantines flakes | `e2e-testing`, `browser-qa` | Runs `npm --prefix new-app run test:playwright` for critical operator journeys `J01–J14`. |
| 14 | `pr-test-analyzer` (`pr-test-analyzer.md`) | `sonnet`<br>`Read, Grep, Glob, Bash` | Audits PR diffs for missing behavioral edge cases, boundary tests, and assertion quality (1–10 criticality) | `tdd-workflow`, `module-regression` | Dispatched in parallel during `/review-pr` to verify reconciliation & policy-block test coverage. |
| 15 | `build-error-resolver` (`build-error-resolver.md`) | `sonnet`<br>`Read, Write, Edit, Bash, Grep, Glob` | Minimal-diff surgical fixer for `tsc`, ESLint, ESM import, and bundler errors (no refactoring/feature creep) | `typescript-patterns`, `vite-patterns` | Invoked by `/build-fix`. Example: Resolve `npm --prefix new-app run typecheck:tests` errors once authorized. |
| 16 | `refactor-cleaner` (`refactor-cleaner.md`) | `sonnet`<br>`Read, Write, Edit, Bash, Grep, Glob` | Safely identifies and removes dead exports, unused files, and stale dependencies with test verification | `orch-refine-code`, `plankton-code-quality` | Invoked by `/refactor` and `/refactor-clean`; categorizes `SAFE` / `CAREFUL` / `RISKY`. |
| 17 | `code-simplifier` (`code-simplifier.md`) | `sonnet`<br>`Read, Write, Edit, Bash, Grep, Glob` | Flattens deep nesting (`>4`), splits `>50`-line functions, and clarifies naming while preserving 100% behavior | `coding-standards`, `orch-refine-code` | Run after GREEN tests pass during TDD REFACTOR step. |
| 18 | `performance-optimizer` (`performance-optimizer.md`) | `sonnet`<br>`Read, Write, Edit, Bash, Grep, Glob` | Profiles bundle size, React re-renders, N+1 queries, SQLite prepared statements, and API waterfalls | `react-performance`, `latency-critical-systems`, `benchmark-optimization-loop` | Align optimizations with `SSOT.md` Section 25 (20-member x 31-day interactive responsiveness). |
| 19 | `a11y-architect` (`a11y-architect.md`) | `sonnet`<br>`Read, Write, Edit, Grep, Glob` | Audits and remediates WCAG 2.2 AA compliance (semantic HTML, focus management, ARIA, contrast) | `frontend-a11y`, `accessibility` | Use on `new-app` screens `S01–S13` dialogs, tables, banners, and keyboard shortcuts. |
| 20 | `comment-analyzer` (`comment-analyzer.md`) | `haiku`<br>`Read, Grep, Glob` | Detects stale/misleading code comments, JSDoc drift, and commented-out dead code | `coding-standards` | Fast read-only pass during `/review-pr`. |
| 21 | `commit-reviewer` (`commit-reviewer.md`) | `sonnet`<br>`Read, Grep, Glob, Bash` | Audits staged diffs for unintended files/secrets and drafts Conventional Commit messages | `conventional-commit-review`, `git-workflow` | Invoked by `/pr` and `/prp-commit`. Include required `Co-authored-by` trailer when committing. |

#### 3.4.3 Stack-Specific Reviewers & Build Resolvers — Primary `AzureTasks` Stack (`4` Agents)

| # | Agent Name (`file`) | Claude Model & Tools | Responsibilities & Supported Tasks | Related Skills | Delegation Rules & `AzureTasks` Usage Example |
|---:|---|---|---|---|---|
| 22 | `typescript-reviewer` (`typescript-reviewer.md`) | `sonnet`<br>`Read, Grep, Glob, Bash` | Reviews strict TypeScript types, `unknown` narrowing, async/Promise safety, immutability, and Node security | `typescript-patterns`, `error-handling`, `backend-patterns` | **Primary reviewer for all `new-app/{src,tests}/**/*.ts` changes** (`/code-review`, `/orch-review`). |
| 23 | `react-reviewer` (`react-reviewer.md`) | `sonnet`<br>`Read, Grep, Glob, Bash` | Reviews React 19 hooks rules, stale closures, effect misuse, XSS (`dangerouslySetInnerHTML`), a11y, and renders | `react-patterns`, `react-performance`, `frontend-a11y` | **Primary reviewer for `new-app/src/presentation/web/**/*.tsx`** (`/react-review`, `/code-review`). |
| 24 | `react-build-resolver` (`react-build-resolver.md`) | `sonnet`<br>`Read, Write, Edit, Bash, Grep, Glob` | Fixes React 19 JSX types, Vite 8 plugin/chunking errors, PostCSS/Tailwind 4 build issues | `vite-patterns`, `react-patterns` | Invoked by `/react-build` or `/build-fix` when `npm --prefix new-app run build` fails. |
| 25 | `database-reviewer` (`database-reviewer.md`) | `sonnet`<br>`Read, Grep, Glob, Bash` | Reviews SQL queries, composite indexes, transaction isolation, migration safety, and Drizzle/SQLite/PG schemas | `postgres-patterns`, `database-migrations` | **Primary reviewer for `new-app` persistence & `scripts/azure-export/` SQL schemas**. |

#### 3.4.4 Agentic Harness, GAN Loop, Open-Source & Ops Agents (`15` Agents)

| # | Agent Name (`file`) | Claude Model & Tools | Responsibilities & Supported Tasks | Related Skills | Delegation Rules & Usage Notes |
|---:|---|---|---|---|---|
| 26 | `agent-evaluator` (`agent-evaluator.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Scores agent outputs (1–5) across Accuracy, Completeness, Clarity, Actionability, Conciseness | `agent-self-evaluation`, `agent-eval` | Read-only quality grading of agent deliverables |
| 27 | `conversation-analyzer` (`conversation-analyzer.md`) | `haiku` (`Read, Grep`) | Scans session transcripts for user corrections/frustrations to generate Hookify prevention rules | `hookify-rules` | Invoked automatically by `/hookify` when called without arguments |
| 28 | `harness-optimizer` (`harness-optimizer.md`) | `sonnet` (`Read, Grep, Glob, Bash, Edit`) | Audits `.claude/` / `.github/` agent harness configs and tunes rules/hooks using eval scores | `agent-architecture-audit`, `config-health` | Invoked by `/harness-audit` |
| 29 | `loop-operator` (`loop-operator.md`) | `sonnet` (`Read, Grep, Glob, Bash, Edit`) | Launches and monitors bounded autonomous loops, detecting stalls, retry storms, and budget caps | `autonomous-loops`, `continuous-agent-loop`, `loop-design-check` | Invoked by `/loop-start` and `/loop-status`; never run against live Azure tenants |
| 30 | `gan-planner` (`gan-planner.md`) | `sonnet` (`Read, Write, Grep, Glob`) | Expands prompts into product specs (`spec.md`) and weighted visual/functional rubrics (`eval-rubric.md`) | `gan-style-harness` | Stage 1 of `/gan-design` and `/gan-build` |
| 31 | `gan-generator` (`gan-generator.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | Implements UI/app iterations from `gan-planner` specs and `gan-evaluator` critique scores | `gan-style-harness`, `react-patterns` | Stage 2 of `/gan-build` (gated on `docs/README.md` in `AzureTasks`) |
| 32 | `gan-evaluator` (`gan-evaluator.md`) | `sonnet` (`Read, Write, Bash, Grep, Glob, mcp__playwright__*`) | Adversarial QA/design critic testing live rendered UI in Playwright against a `7.0/10` pass bar | `gan-style-harness`, `browser-qa` | Stage 3 of `/gan-build`; uses local Playwright CLI if Playwright MCP is disabled |
| 33 | `chief-of-staff` (`chief-of-staff.md`) | `sonnet` (`Read, Grep, Glob, Bash, Edit, Write`) | Multi-channel communication & calendar triage assistant | `email-ops`, `messages-ops` | General operator agent; unused in core `AzureTasks` repo work |
| 34 | `marketing-agent` (`marketing-agent.md`) | `sonnet` (`Read, Grep, Glob, WebSearch, WebFetch`) | Conversion copywriting, launch positioning, and campaign asset generation | *(Opt-in `marketing-campaign`)* | Invoked by `/marketing-campaign`; not used in `AzureTasks` |
| 35 | `seo-specialist` (`seo-specialist.md`) | `sonnet` (`Read, Grep, Glob, WebSearch, WebFetch`) | Technical crawlability, JSON-LD structured data, canonicals, and Core Web Vitals audits | *(Opt-in `seo`)* | Public web SEO specialist; not applicable to loopback `new-app` |
| 36 | `opensource-forker` (`opensource-forker.md`) | `haiku` (`Read, Write, Edit, Bash, Grep, Glob`) | Open-source pipeline Stage 1: clean staging copy, `.env`/secret stripping, fresh git init | `opensource-pipeline` | Run only when explicitly preparing a clean OSS export |
| 37 | `opensource-sanitizer` (`opensource-sanitizer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Open-source pipeline Stage 2: independent read-only audit for leaked secrets, PII, internal URLs, binaries | `opensource-pipeline`, `security-review` | Useful read-only audit pattern to check for leaked internal hostnames/PATs |
| 38 | `opensource-packager` (`opensource-packager.md`) | `haiku` (`Read, Write, Edit, Bash, Grep, Glob`) | Open-source pipeline Stage 3: generates OSS `README.md`, `LICENSE`, `.env.example`, `setup.sh` | `opensource-pipeline` | Stage 3 of `opensource-pipeline` only |
| 39 | `homelab-architect` (`homelab-architect.md`) | `sonnet` (`Read, Grep`) | Designs staged home/lab VLAN, DNS, DHCP, and WireGuard topologies with lockout safeguards | `homelab-network-*` skills | Infrastructure specialist outside `AzureTasks` scope |
| 40 | `healthcare-reviewer` (`healthcare-reviewer.md`) | `opus` (`Read, Grep, Glob`) | Audits clinical decision support safety, HL7/FHIR data integrity, and HIPAA/PHI compliance | `healthcare-*`, `hipaa-compliance` | Healthcare domain specialist |

#### 3.4.5 Polyglot Language, Framework, ML & Network Specialist Agents (`32` Agents)

Installed across `.github/agents/` and `.claude/agents/` for polyglot scripts, cross-repo work, or future integrations:

| # | Agent Name (`file`) | Claude Model & Tools | Domain & Core Responsibilities | Related Skills / Commands |
|---:|---|---|---|---|
| 41 | `bengali-reviewer` (`bengali-reviewer.md`) | `sonnet` (`Read, Grep, Glob`) | Bangla Unicode (`U+0980–U+09FF`) NFC normalization, conjuncts, collation, font rendering | `bengali-nlp` |
| 42 | `cpp-build-resolver` (`cpp-build-resolver.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | Minimal-diff CMake, Ninja, C++ template instantiation, and linker error fixer | `cpp-coding-standards`, `/cpp-build` |
| 43 | `cpp-reviewer` (`cpp-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Modern C++ RAII, lifetime/memory safety, UB, concurrency, C++ Core Guidelines review | `cpp-coding-standards`, `/cpp-review` |
| 44 | `csharp-reviewer` (`csharp-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | C#/.NET nullable reference types, `async`/`await` deadlocks, EF Core, ASP.NET security | `dotnet-patterns`, `csharp-testing` |
| 45 | `dart-build-resolver` (`dart-build-resolver.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | Dart/Flutter analyzer, `pubspec` dependency, and `build_runner` codegen resolver | `dart-flutter-patterns`, `/flutter-build` |
| 46 | `django-build-resolver` (`django-build-resolver.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | Django migration conflict, settings, dependency, and `collectstatic` error fixer | `django-patterns`, `django-verification` |
| 47 | `django-reviewer` (`django-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Django ORM N+1, DRF serializer/permission security, transaction & Celery safety | `django-patterns`, `django-security` |
| 48 | `fastapi-reviewer` (`fastapi-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | FastAPI event-loop blocking checks, Pydantic v2 schemas, `Depends` DI, OpenAPI auth | `fastapi-patterns`, `/fastapi-review` |
| 49 | `flutter-reviewer` (`flutter-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Flutter widget rebuild optimization, async `mounted` checks, Riverpod/BLoC disposal | `flutter-dart-code-review`, `/flutter-review` |
| 50 | `fsharp-reviewer` (`fsharp-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | F# discriminated unions, exhaustive pattern matching, immutability, computation expressions | `fsharp-testing` |
| 51 | `gdscript-reviewer` (`gdscript-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Godot 4 static GDScript typing, signal lifecycle, scene-tree node coupling review | `godot-patterns`, `godot-testing` |
| 52 | `go-build-resolver` (`go-build-resolver.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | Fixes `go build`, `go vet`, `staticcheck`, and `go.mod` dependency errors | `golang-patterns`, `/go-build` |
| 53 | `go-reviewer` (`go-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Go goroutine/channel leaks, `context.Context` cancellation, `%w` error wrapping, SQL/race safety | `golang-patterns`, `/go-review` |
| 54 | `harmonyos-app-resolver` (`harmonyos-app-resolver.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | HarmonyOS / OpenHarmony ArkTS & ArkUI V2 state decorators, Navigation, Hvigor build fixer | `.github/instructions/ecc/arkts/` |
| 55 | `java-build-resolver` (`java-build-resolver.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | Maven/Gradle Java compilation, annotation processor, Spring Boot & Quarkus build resolver | `springboot-patterns`, `quarkus-patterns`, `/gradle-build` |
| 56 | `java-reviewer` (`java-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Java 17/21, Spring Boot & Quarkus DI, JPA/Panache N+1, transaction & security reviewer | `java-coding-standards`, `springboot-security`, `quarkus-security` |
| 57 | `kotlin-build-resolver` (`kotlin-build-resolver.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | Kotlin/Gradle, KSP/kapt, Compose compiler, and `detekt`/`ktlint` build fixer | `kotlin-patterns`, `/kotlin-build`, `/gradle-build` |
| 58 | `kotlin-reviewer` (`kotlin-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Kotlin null-safety, coroutines/Flow structured concurrency, Compose & KMP architecture review | `kotlin-patterns`, `kotlin-coroutines-flows`, `/kotlin-review` |
| 59 | `mle-reviewer` (`mle-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Audits ML train/test leakage, split determinism, seed reproducibility, serving skew, drift | *(Opt-in `mle-workflow`)* |
| 60 | `network-architect` (`network-architect.md`) | `sonnet` (`Read, Grep`) | Enterprise multi-site routing, BGP/OSPF hierarchy, segmentation, HA & cutover planning | `network-bgp-diagnostics`, `cisco-ios-patterns` |
| 61 | `network-config-reviewer` (`network-config-reviewer.md`) | `sonnet` (`Read, Grep`) | Read-only Cisco IOS/IOS-XE config security, ACL order, VTY lockout & routing policy auditor | `cisco-ios-patterns`, `network-config-validation` |
| 62 | `network-troubleshooter` (`network-troubleshooter.md`) | `sonnet` (`Read, Bash, Grep`) | Read-only OSI L1–L7 connectivity, interface counters, DNS, routing table & firewall diagnostics | `network-interface-health`, `network-bgp-diagnostics` |
| 63 | `php-reviewer` (`php-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | PHP 8+ strict types, PSR-12, Laravel Eloquent N+1, mass-assignment & XSS/SQLi review | `laravel-patterns`, `laravel-security` |
| 64 | `python-reviewer` (`python-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Python PEP 8, type annotations, mutable-default traps, subprocess/SQL security, async safety | `python-patterns`, `/python-review` |
| 65 | `pytorch-build-resolver` (`pytorch-build-resolver.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | Resolves PyTorch tensor shape mismatches, CPU/CUDA device errors, autograd & AMP crashes | *(Opt-in `pytorch-patterns`)* |
| 66 | `rag-pipeline-reviewer` (`rag-pipeline-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Audits RAG chunking, embedding alignment, hybrid retrieval, reranking, citations & RAGAS evals | `eval-harness` |
| 67 | `ruby-reviewer` (`ruby-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Ruby & Rails Active Record N+1, strong params, Brakeman security, Sidekiq & RSpec review | `rails-patterns`, `rails-security` |
| 68 | `rust-build-resolver` (`rust-build-resolver.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | Resolves `cargo check` borrow-checker, lifetime, trait bound, and `Cargo.toml` feature errors | `rust-patterns`, `/rust-build` |
| 69 | `rust-reviewer` (`rust-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Reviews Rust ownership, `unsafe` invariants, `unwrap()` panics, `Send`/`Sync`, and Clippy lints | `rust-patterns`, `/rust-review` |
| 70 | `swift-build-resolver` (`swift-build-resolver.md`) | `sonnet` (`Read, Write, Edit, Bash, Grep, Glob`) | Resolves `swift build` / `xcodebuild`, Swift 6 `Sendable`/actor isolation, and SPM errors | *(Opt-in `swift-*` skills)* |
| 71 | `swift-reviewer` (`swift-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Reviews Swift value semantics, ARC retain cycles, structured concurrency, and protocol DI | *(Opt-in `swift-*` skills)* |
| 72 | `vue-reviewer` (`vue-reviewer.md`) | `sonnet` (`Read, Grep, Glob, Bash`) | Reviews Vue 3 `<script setup>`, reactivity loss, `v-html` XSS, Pinia stores, and Nuxt SSR | `vue-patterns`, `nuxt4-patterns`, `/vue-review` |
