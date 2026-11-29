# Google Elephant Goldfish Model (`v0.1.1`) — Comprehensive Architectural & Operational Guide

**Upstream Repository:** `https://github.com/google/elephant-goldfish-model` (`https://egm.dev`)  
**Pinned Version & Commit:** `v0.1.1` @ `46933754e63c0424daa9c270d7e0734245d79560` (Apache-2.0 License)  
**Canonical Workspace Root:** `.egm/` (`UPSTREAM_VERSION.json`)  
**Default Scratch Artifact Directory:** `docs/egm-artifacts/` (gitignored)  
**Related Guides:** [`./README.md`](./README.md) · [`./GRAVITAS_INTEGRATION_GUIDE.md`](./GRAVITAS_INTEGRATION_GUIDE.md) · [`./SKILLS_AND_AGENTS_CATALOG.md`](./SKILLS_AND_AGENTS_CATALOG.md) · [`./COMMANDS_AND_HOOKS_REFERENCE.md`](./COMMANDS_AND_HOOKS_REFERENCE.md) · [`./UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md`](./UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md) · [`../SSOT.md`](../SSOT.md) · [`../../AGENTS.md`](../../AGENTS.md)

---

## 1. Conceptual Architecture

### 1.1 Why EGM Is NOT an ML Model Weights Release

Despite having *"Model"* in its name, `google/elephant-goldfish-model` (EGM) is **not** a neural network, checkpoint, fine-tune, or hosted LLM API. It is a **model-agnostic, multi-harness Spec-Driven Development (SDD) operating model and coding-agent plugin**, inspired by Dave Rensin's 2026 engineering essay *"Elephants, Goldfish, and the New Golden Age of Software Engineering"*.

In EGM, **Elephant** and **Goldfish** describe **deliberate agent memory and context-isolation modes**, not proprietary model families:

- **Model-Agnostic Inheritance**: All EGM subagent adapters specify `model: inherit`, running on whichever frontier model powers your active coding harness (GitHub Copilot, Claude Code, OpenAI Codex, or Google Antigravity).
- **Zero External Runtime Footprint**: EGM requires **zero third-party Python packages** (Python `>=3.10` standard library only for `pack_plugin.py`), **zero hosted backend services**, **zero MCP servers**, and **zero lifecycle/permission hooks**. In fact, `.egm/scripts/pack_plugin.py` explicitly fails validation if any manifest declares `hooks`, `mcpServers`, `mcp`, or `apps`, and reviewer adapters actively block MCP access to guarantee context hygiene.

### 1.2 The Four Systemic AI Coding Failure Modes Solved by EGM

Unstructured conversational AI coding fails predictably on non-trivial systems. EGM's architecture directly targets four root failure modes:

1. **Hallucination Cascades & Context Pollution**: When a single long-lived chat thread interviews the engineer, drafts the design, writes the code, and "reviews" its own output, sunk-cost and confirmation bias accumulate in the context window. Implicit shortcuts discussed in turn 4 cause the same thread in turn 25 to rubber-stamp broken invariants or undefined contracts.
2. **Premature Implementation ("Weeds Syndrome")**: Coding agents default to editing nearby files immediately, locking in helper signatures and local workarounds before verifying root-cause framing, YAGNI boundaries, architectural layer placement, or reusable codebase utilities.
3. **Chat Dump Fatigue**: Printing 500-line specifications and multi-lens audit logs inside a scrolling chat pane exhausts human attention, buries critical trade-offs, and pollutes conversation history.
4. **Documentation Drift**: Once code ships, static design documents rot silently—turning yesterday's specs into misleading traps for both newly onboarded engineers and future AI sessions.

### 1.3 Core Architectural Roles: Elephant, Goldfish, Human & Peanuts/Hay

```text
+---------------------------------------------------------------------------------------------+
|                                  HUMAN ENGINEER                                             |
|  - Sole owner of architectural trade-offs, risk acceptance, and DEC-001..DEC-014 sign-off   |
|  - Evaluates unranked options; approves stage gates and final specification PRs             |
+--------------------+---------------------------------------------------+--------------------+
                     | Interactive single-select gates                   | Approves / rejects
                     | & unranked trade-off decisions                    | escalated findings
                     v                                                   v
+--------------------------------------------+     Spawns with      +-------------------------+
|               THE ELEPHANT                 |   ZERO chat history  |      THE GOLDFISH       |
|   (Persistent Deep-Context Main Session)   | -------------------> |  (Stateless, Read-Only  |
|  - Holds project memory, CUJs, SSOT.md,    |                      |   Fresh Subagent Lens)  |
|    CURRENT_STATE_AUDIT.md, & Peanuts/Hay   | <------------------- |  - Tools: Read/Search   |
|  - Runs /egm-brainstorm, /egm-draft,       |   Returns objective  |  - No parent turns      |
|    /egm-resolve, & Phase 5 implementation  |   Blocker/Major/Nit  |  - No CLAUDE.md/MCP     |
+--------------------+-----------------------+      findings        +-------------------------+
                     |
                     | Navigates cheaply via bottom-up contracts (/egm-bootstrap)
                     v
+---------------------------------------------------------------------------------------------+
|                              PEANUTS & HAY (CODEBASE MEMORY)                                |
|  - Peanuts: Leaf module contracts (Interface, Invariants, Side Effects + [file:symbol])     |
|  - Hay: Intermediate & root directory blueprint indexes                                     |
+---------------------------------------------------------------------------------------------+
```

- **The Elephant (Persistent Deep-Context Author, Builder & Resolver)**: The primary conversation session loaded with deep institutional memory—product goals, Critical User Journeys (CUJs), [`../SSOT.md`](../SSOT.md), [`../CURRENT_STATE_AUDIT.md`](../CURRENT_STATE_AUDIT.md), and prior architectural decisions. An Elephant never forgets context, making it ideal for multi-turn problem drilling (`/egm-brainstorm`), section-by-section spec compilation (`/egm-draft`), and triaging review feedback (`/egm-resolve`). However, that same deep memory blinds the Elephant to its own unstated assumptions.
- **The Goldfish (Stateless, Zero-History Read-Only Adversarial Reviewer)**: Freshly spawned, strictly read-only child subagents initialized with **zero parent conversation history, zero rationale, and zero memory**. Each Goldfish receives *only* its assigned `Mode`, the target file path, explicit line range (`FeatureRange` or `DetailedRange`), its canonical persona file (`.egm/agents/*.md`), objective evaluation standard(s) (`.egm/resources/document_standards/*.md`), and explicitly whitelisted `GoldfishContext` files. **Hard Invariant**: If a host harness cannot spawn isolated fresh-context subagents, EGM **halts and refuses to simulate a Goldfish review in-thread**, because an inline self-review in the Elephant's context is structurally invalid.
- **The Human Trade-Off Owner**: Retains 100% authority over architectural decisions and product outcomes. Whenever multiple defensible designs exist during `egm-draft`, the Elephant presents up to **3 unranked options** with explicit failure modes and **refuses to choose for the human**—even if the user explicitly says *"just pick one"*.
- **Peanuts & Hay (`egm-bootstrap`)**: Bottom-up living codebase documentation generated so future Elephants can navigate existing repositories without reading every source file:
  - **Peanuts** are leaf-directory contract files (`README.md` or custom `target_filename` such as `EGM.md`) documenting observable `Interface`, `Invariants`, and `Side Effects` backed by `[file:symbol_or_flag]` citations under the Zero-Assumption Rule.
  - **Hay** are intermediate and root blueprint index files synthesizing child Peanuts into a navigable system map.

### 1.4 The 5-Phase Spec-Driven Lifecycle

1. **Phase 1 — Ideation (`/egm-brainstorm`)**: Elephant conducts one-question-at-a-time Socratic drilling -> passes readiness gate -> dispatches a 7-lens parallel Goldfish brainstorm shootdown (`Mode: BRAINSTORM`) -> writes `concepts_brief.md` to `docs/egm-artifacts/`.
2. **Phase 2 — Spec Authoring (`/egm-draft`)**: Ingests `concepts_brief.md` (or discussion/chat), locks design-only scope (zero production code edits allowed), audits every turn for contradictions against prior goals, and compiles a specification split cleanly into high-level `FeatureRange` (`Overview & Goals`, `Technical Plan`, `Alternatives Considered`) and actionable `DetailedRange` (`## Detailed Implementation Plan`).
3. **Phase 3 — Isolated 5-Stage Goldfish Verification (`/egm-review` + `/egm-review-loop`)**: Audits the specification across five sequential fresh-context stages (**Stages 5–9**), from high-altitude YAGNI/TRIZ review down to Naive Reader comprehension and Zero-Decision implementation readiness.
4. **Phase 4 — Elephant Triage & Human Resolution (`/egm-resolve`)**: Elephant evaluates Goldfish findings against full project context (`CONTEST`, `ESCALATE`, `PROPOSE FIX`, `DECLINE`), writes `goldfish_review_report.md`, applies human-approved fixes, and prepares the spec for human sign-off.
5. **Phase 5 — Contract-Bound Implementation & Drift Monitoring (`/gravitas-contract` -> ECC TDD -> `/egm-drift-report`)**: Once human stakeholders sign off on a specification, its `DetailedRange` (`Target Scope & File Boundary` + acceptance checks) compiles directly into a deterministic **GRAVITAS** task contract (`.gravitas-core/contract-template.azuretasks.json` — see [`./GRAVITAS_INTEGRATION_GUIDE.md`](./GRAVITAS_INTEGRATION_GUIDE.md)) enforcing `allowed_write_scope`, content-hashed Read-Before-Write, and owned `VAL-*` validators during ECC TDD execution; `/egm-drift-report` periodically audits checked-in specs against live source code to catch post-implementation drift.

---

## 2. How EGM Differs From & Complements Everything Claude Code (ECC)

EGM and ECC do **not** compete or duplicate capabilities in `AzureTasks`—they govern orthogonal halves of the software engineering lifecycle:

| Dimension | Google Elephant Goldfish Model (`EGM v0.1.1`) | Everything Claude Code (`ECC v2.2.3`) | How They Complement Each Other in `AzureTasks` |
|---|---|---|---|
| **Primary Lifecycle Phase** | **Phases 1–4 (Pre-Code SDD)** & **Post-Code Drift Audit** | **Phase 5 (Code Execution, TDD, Build, Security & Ops)** | EGM ensures the *right, unambiguous spec* is approved before code changes; ECC ensures Phase 5 code is *clean, tested, typed, and secure*. |
| **Memory & Context Strategy** | **Deliberate Memory Separation**: Deep-memory Elephant vs. context-erased, zero-history Goldfish subagents (`omitClaudeMd: true`, `include-custom-instructions: false`) | **Persistent Context Enrichment**: Path-scoped rules (`applyTo:`/`paths:`), `ecc-memory-mcp` vault, `Homunculus` instincts, session snapshots, strategic `/compact` | Elephant uses durable context (`docs/SSOT.md`, `.ecc-memory/`) to author designs; Goldfish strips all memory/MCPs so bias cannot leak into spec/diff verification. |
| **Decision Governance** | **Strict Human Trade-Off Ownership**: Presents up to 3 unranked options; refuses to pick architectural choices; enforces **Zero-Decision Rule** before Phase 5 | **Opinionated Engineering Conventions**: Prescribes hexagonal layering, immutability, `<50`-line functions, `>=80%` Red-Green-Refactor TDD, OWASP guards | EGM protects open product/security gates (`DEC-001..DEC-014`); once humans settle a `DEC-*` gate, ECC enforces implementation discipline. |
| **Invocation Posture** | **Explicit User-Triggered Pipelines**: All `8` skills set `disable-model-invocation: true`; Artifact-First file output (no chat dumps) | **Automatic + Command Hybrid**: `255` lazy-routed stack/workflow skills + `120` auto-loaded path rules + `99` slash commands | Everyday code questions stay fast with lightweight ECC rules/skills; heavyweight 5-stage Goldfish swarms run only when explicitly requested via `/egm-*`. |
| **Hooks & MCP Posture** | **Zero Hooks, Zero MCPs**: Packager actively forbids `hooks` and `mcpServers`; reviewer profiles block MCP tools | **Rich Runtime Automation**: `28` Claude lifecycle hooks (`63` Node scripts), local `ecc-memory` stdio MCP server, `agentshield` config scanner | ECC guards terminal/edit safety (`block-no-verify`, `protect-sensitive-files`) and cross-session memory in the main agent while EGM reviewers remain hermetically read-only. |
| **Review Philosophy** | **Spec & Drift Rubrics**: Evaluates specs/plans/diffs against `5` formal document standards (YAGNI, TRIZ, Naive Paraphrase, Zero-Decision, Zero-Assumption) | **Stack & Vulnerability Specialists**: `72` language, framework, database, accessibility, build-error, and OWASP security reviewers | Use EGM `/egm-review` on `docs/SSOT.md` or work-package specs and `/egm-drift-report` on `new-app/src/`; use ECC `/orch-review`, `/tdd`, and `/quality-gate` on Phase 5 diffs. |

---

## 3. Complete Inventory: 8 Skills, 10 Personas, 5 Standards & Behavioral Guardrails

### 3.1 All 8 EGM Skills (`.egm/skills/<name>/SKILL.md`)

Every EGM skill sets `disable-model-invocation: true` in YAML frontmatter and resolves personas/standards relative to `.egm/` (`../../agents/` and `../../resources/`).

| Skill ID | Canonical Path & Workspace Entrypoints | Inputs | Execution Mechanics & Presets | Output Artifacts (in `docs/egm-artifacts/` unless promoted) |
|---|---|---|---|---|
| **`egm-brainstorm`** | `.egm/skills/egm-brainstorm/SKILL.md`<br>Copilot: `/egm-brainstorm` (`.github/prompts/egm-brainstorm.prompt.md`)<br>Claude: `/egm-brainstorm` (`.claude/commands/egm-brainstorm.md`) | Problem idea, rough feature goal, or open `DEC-*` question | Multi-turn one-question-at-a-time Socratic drilling -> Readiness gate -> Spawns **7 Goldfish personas in parallel** in `Mode: BRAINSTORM` (via `egm-synthesizer` or direct dispatch) -> Synthesizes blind spots, cost/UX/ops risks, and TRIZ contradictions | `concepts_brief.md` (or RFC in `docs/designs/<feature>.md` if promoted) |
| **`egm-draft`** | `.egm/skills/egm-draft/SKILL.md`<br>Ref: `.egm/skills/egm-draft/references/design_doc.md`<br>Copilot/Claude: `/egm-draft` | Polymorphic intake: `concepts_brief.md` -> `discussion_summary.md` -> interactive chat | Enforces **Design-Only Scope** (forbids touching production source code), **Unranked Options** (up to 3 options; never chooses for human), **Contradiction Auditing**, and explicit step-transition consensus gates across `Overview & Goals`, `Technical Plan`, `Alternatives Considered`, and `Detailed Implementation Plan` | `design_draft.md` -> finalized spec partitioned into `FeatureRange` (`1..L-1`) and `DetailedRange` (`L..End`) |
| **`egm-review`** | `.egm/skills/egm-review/SKILL.md`<br>Copilot/Claude: `/egm-review` | Target spec path + preset (`interactive`, `uninterrupted`, `feature_spec`, or `implementation`) + optional `GoldfishContext` | Discovers semantic `FeatureRange` vs. `DetailedRange` boundary (`## Detailed Implementation Plan`), caches external URLs locally for offline subagents, and orchestrates **5 isolated Goldfish stages (Stages 5–9)** with max 1 re-audit per stage | `zoom_out_report.md`, `comprehension_report.md`, `critic_report.md`, `intermediate_zoom_out_report.md`, `implementation_readiness_report.md` (or `consolidated_review_report.md` in `uninterrupted` mode) |
| **`egm-review-loop`** | `.egm/skills/egm-review-loop/SKILL.md`<br>Claude: `/egm-review-loop` (also called internally by Stages 7 & 9 of `egm-review`) | `TargetFile`, `SemanticTarget` (`FeatureRange` / `DetailedRange`), `Reviewers`, `Standards`, `GoldfishContext` | Iterative multi-round adversarial review loop: re-scans exact heading line numbers before every round, tracks settled vs. newly introduced findings, detects churn, stops at **convergence** (`2` consecutive clean rounds) or **5-round hard cap** | Stage report (`critic_report.md` or `implementation_readiness_report.md`) with round-by-round convergence metadata |
| **`egm-resolve`** | `.egm/skills/egm-resolve/SKILL.md`<br>Copilot/Claude: `/egm-resolve` | Stage review report(s) + target specification + Elephant project context | Elephant evaluates every Goldfish finding with full project context and classifies each into `CONTEST` (Goldfish lacked context), `ESCALATE` (true architectural trade-off requiring human choice), `PROPOSE FIX` (valid defect with concrete edit), or `DECLINE`; offers `auto accept`, `continue`, or item-by-item `interactive breakdown` | `goldfish_review_report.md` (marked `Status: resolved` upon completion) + updated target specification |
| **`egm-lite`** | `.egm/skills/egm-lite/SKILL.md`<br>Copilot/Claude: `/egm-lite` | Scoped bugfix, refactor, small task, or standalone git diff / PR | Decoupled **5-phase rapid state machine**: `1. Critique Pause` -> `2A. Checklist` (`[⚠️ UNVERIFIED]` / `[⏳ ACK]` assumption tags) or `2B. Optional Goldfish Spec Review` -> `3. Exec` (records starting Git SHA baseline, runs tests, bounded self-repair) -> `4. Adversarial Diff Review` (fresh Goldfish on git diff) -> `5. Post-Review Triage` | `egm_lite_alternatives.md` and `egm_lite_checklist.md` in `docs/egm-artifacts/` + verified diff |
| **`egm-bootstrap`** | `.egm/skills/egm-bootstrap/SKILL.md`<br>Refs: `references/templates.md`, `references/worker-return.schema.json`<br>Copilot/Claude: `/egm-bootstrap` | Target directory path + optional `.egmignore` + optional `target_filename` (e.g., `"EGM.md"` to preserve existing human `README.md` files) | Bottom-up **"Peanuts and Hay"** generator: BFS directory discovery (`>15`-subdirectory safety confirmation gate), adaptive depth partitioning (max `5` parallel workers), `~1,500`-line AST-boundary chunked `goldfish-explorer` scouts (max `5` concurrent), enforcing `re-implementation-standard.md` + optional drift check | Leaf contract files (**Peanuts**) with `Interface`, `Invariants`, `Side Effects` (`[file:symbol_or_flag]`) + parent index blueprints (**Hay**) |
| **`egm-drift-report`** | `.egm/skills/egm-drift-report/SKILL.md`<br>Copilot/Claude: `/egm-drift-report` | Documentation file or folder (e.g., `docs/SSOT.md` or `docs/`) + target source tree (e.g., `new-app/src/`) | Spawns read-only Goldfish auditors (`egm-codebase-details` / `egm-implementation-readiness`) to cross-examine documented APIs, schemas, state machines, and security boundaries against live source code for missing features, logic shortcuts, silent fallbacks, and undocumented behavior | `{YYYY-MM-DD}_DRIFT_REPORT.md` in `docs/egm-artifacts/` |

#### Semantic Line-Range Splitting (`FeatureRange` vs. `DetailedRange`) & The 5 Stages of `/egm-review`

To prevent reviewers from conflating high-level product/architectural critique with low-level file/line readiness, `egm-draft` and `egm-review` split every full design document at the `## Detailed Implementation Plan` heading (line `L`):

- **`FeatureRange` (`Lines 1 .. L-1`)**: Covers `Overview & Goals`, `Problem Statement`, `Goals & Non-Goals`, `Proposed Architecture / Technical Plan`, `Alternatives Considered`, and `Risks & Mitigations`.
- **`DetailedRange` (`Lines L .. End`)**: Covers `Target Scope & File Boundary` (exact repository-relative write allowlist), phased `Actionable Steps`, schema/wire changes, and concrete `Test Plan`.

During `/egm-review`, five isolated stages target exact slices of the document:

1. **Stage 5 — Initial Strategic Zoom Out (`Full File`)**: Spawns `egm-zoom-out` (`zoom-out-standard.md`) + `egm-inventive-catalyst` (TRIZ) -> writes `zoom_out_report.md`.
2. **Stage 6 — Naive Reader Comprehension Test (`FeatureRange` & `DetailedRange`)**: Spawns `egm-comprehension` directly with **zero `GoldfishContext` and zero standard**—forcing the reviewer to write a mandatory 2-part verbatim paraphrase of what the spec proposes before flagging undefined domain jargon or unstated prerequisites -> writes `comprehension_report.md`.
3. **Stage 7 — Feature Critic Loop (`FeatureRange` via `egm-review-loop`)**: Spawns `egm-design`, `egm-structural`, and `egm-style` against `feature-spec-standard.md` -> writes `critic_report.md`.
4. **Stage 8 — Intermediate Zoom Out (`Full File` + `zoom_out_report.md`)**: Re-runs `egm-zoom-out` to verify that additions made while fixing Stages 6–7 did not introduce scope creep, YAGNI bloat, or architectural drift -> writes `intermediate_zoom_out_report.md`.
5. **Stage 9 — Implementation Readiness Loop (`DetailedRange` via `egm-review-loop`)**: Spawns `egm-implementation-readiness`, `egm-codebase-details`, and `egm-style` against `implementation-readiness-standard.md` (enforcing the Zero-Decision Rule and exact codebase symbol/path existence) -> writes `implementation_readiness_report.md`.

*(Note: Presets allow running only `feature_spec` [Stages 5–7] before writing an implementation plan, `implementation` [Stage 9] on an implementation plan, `interactive` [pausing for `/egm-resolve` between stages], or `uninterrupted` [single `consolidated_review_report.md`].)*

---

### 3.2 All 10 EGM Subagent Personas (`.egm/agents/*.md`)

| Persona Name | Canonical File (`.egm/agents/`) | Copilot Adapter (`.egm/com.github.copilot/agents/`) | Claude Adapter (`.claude/agents/`) | `Mode: REVIEW` Mandate | `Mode: BRAINSTORM` Mandate (7-Lens Swarm) |
|---|---|---|---|---|---|
| **`egm-zoom-out`** | `zoom_out.md` | `egm-zoom-out.agent.md` | `egm-zoom-out.md` | Skeptical Architect auditing root-cause vs. symptom, YAGNI, anti-weeds altitude, and existing codebase reuse via search | Contrarian / YAGNI & Code-Minimization lens ("What happens if we build nothing or 10% of this?") |
| **`egm-comprehension`** | `comprehension.md` | `egm-comprehension.agent.md` | `egm-comprehension.md` | Naive New-Hire Reader: writes mandatory 2-part paraphrase first, then flags undefined terms, missing diagrams, and unstated assumptions (receives no `GoldfishContext`) | UX, API/CLI Ergonomics & Cognitive Friction lens |
| **`egm-design`** | `design_critic.md` | `egm-design.agent.md` | `egm-design.md` | Hostile Design Critic auditing distributed/state failure modes, SPOFs, security gaps, unbacked performance claims, and standard compliance | Cost, Quota, Token Economics & Scalability Bottlenecks lens |
| **`egm-structural`** | `structural.md` | `egm-structural.agent.md` | `egm-structural.md` | Rigid Layout & Integrity Validator checking heading hierarchy, mandatory spec sections, Markdown table column counts, code fences, and broken links | Long-Term Tech Debt, Coupling & Maintainability lens |
| **`egm-style`** | `style.md` | `egm-style.agent.md` | `egm-style.md` | Technical Copy Editor stripping promotional fluff/hyperbole and classifying defensive caveats (`DROP`, `CALIBRATE`, `RELOCATE`, `KEEP`) | Objective Problem Framing & Scope Precision lens |
| **`egm-implementation-readiness`** | `implementation_readiness.md` | `egm-implementation-readiness.agent.md` | `egm-implementation-readiness.md` | Pragmatic Tech Lead enforcing the **Zero-Decision Rule** on `Target Scope & File Boundary`, phased build checkpoints, schemas, and test cases | Migration, Backward Compatibility & Rollback Safety lens |
| **`egm-codebase-details`** | `codebase_details.md` | `egm-codebase-details.agent.md` | `egm-codebase-details.md` | Pedantic Technical Quality Auditor verifying every cited file path, symbol, type signature, flag, test helper, and internal contradiction (`🔴 Blocker`) against live repo files | Observability, Distributed Tracing & 3 AM SRE Debuggability lens |
| **`egm-inventive-catalyst`** | `inventive_catalyst.md` | `egm-inventive-catalyst.agent.md` | `egm-inventive-catalyst.md` | **TRIZ Architectural Contradiction Specialist** auditing unexamined false compromises against `10` inlined software patterns + mandatory secondary operational liabilities | Contradiction Elimination & Ideal Final Result (IFR) lens |
| **`egm-synthesizer`** | `synthesizer.md` | *(Direct dispatch in `egm.agent.md`)* | `egm-synthesizer.md` | Swarm coordinator spawning parallel Goldfish reviewers, retrying failed reviewers once (`completed` vs. `not run`), deduplicating findings (`🔴 Blocker`, `🟡 Major`, `🟢 Nit`), and writing stage reports | Spawns all `7` brainstorm lenses in parallel and compiles `concepts_brief.md` |
| **`egm-bootstrap-orchestrator`** | `bootstrap_orchestrator.md` | *(Inline via `egm.agent.md`)* | `egm-bootstrap-orchestrator.md` | Partitioning & worker coordinator exclusively for `egm-bootstrap` bottom-up contract generation | N/A (`egm-bootstrap` only) |

#### Deep Dive: The 10 Inlined TRIZ Software Principles in `inventive_catalyst.md`

Unlike generic reviewers that accept architectural trade-offs at face value (e.g., *"durability requires sacrificing throughput"*), `egm-inventive-catalyst` (`.egm/agents/inventive_catalyst.md`) applies Soviet **TRIZ (Theory of Inventive Problem Solving)** adapted for software engineering. First, it checks whether a genuine technical contradiction exists—outputting `"No false compromise detected"` rather than inventing speculative complexity when a design is already balanced—and treats theoretical invariants as immutable bounds. When a false compromise *is* present, it evaluates **10 curated software patterns**, declaring mandatory **Secondary Operational Trade-offs** for every recommendation:

1. **Segmentation**: Split monolithic structures into decoupled units (modular packages, worker pools, sharded stores) — *Liability*: coordination & boundary serialization overhead.
2. **Extraction / Taking Out**: Isolate interfering cross-cutting concerns (interceptors, sidecars, out-of-process vault/sandbox) — *Liability*: IPC latency & extra operational artifacts.
3. **Preliminary Action**: Pre-compute or pre-allocate expensive work (memoization, cache warming, connection pools, AOT validation) — *Liability*: idle memory usage & startup latency.
4. **Beforehand Cushioning**: Prepare bounded failure mitigations in advance (circuit breakers, stale-while-revalidate snapshots, pre-write journals) — *Liability*: staleness window & fallback maintenance.
5. **Inversion**: Invert control flow or data direction (ports/adapters IoC, pull vs. push reconciliation, event-driven streams) — *Liability*: indirection & harder stack-trace debugging.
6. **Dynamics**: Adapt behavior to runtime load (adaptive batching, dynamic rate limits) — *Liability*: boundary-condition unpredictability.
7. **Blessing in Disguise**: Turn failure/conflict signals into protective system actions (backpressure, dead-letter quarantine, ambiguity freeze) — *Liability*: orchestration & queue state complexity.
8. **Intermediary**: Introduce a mediating coordinator (versioned execution plan, outbox table, local loopback gateway) — *Liability*: extra hop & potential SPOF if unguarded.
9. **Self-Service**: Enable components to self-reconcile or self-audit (startup schema/permission verification, idempotent reconciliation loops) — *Liability*: feedback loops if health logic is flawed.
10. **Cheap Dispensables**: Replace long-lived mutable state with ephemeral, disposable workers/contexts (stateless Goldfish reviewers, immutable dry-run snapshots) — *Liability*: cold-start cost & no local state persistence.

---

### 3.3 All 5 Document Evaluation Standards (`.egm/resources/document_standards/*.md`)

| Standard File | Primary Consumers | Core Pass/Fail Principle & Mandatory Rules |
|---|---|---|
| **`.egm/resources/document_standards/zoom-out-standard.md`** | `egm-zoom-out` (Stages 5 & 8) | **Simplicity & Altitude Bar**: (0) *Context Sufficiency* (fails immediately if objective/why is unclear); (1) *Root Problem vs. Symptom*; (2) *YAGNI & Minimalist Data Flow* (rejects speculative abstractions/premature caching); (3) *Anti-Weeds* (no helper/loop minutiae in high-level architecture); (4) *Leverage Existing* (must search and reuse stable codebase modules). |
| **`.egm/resources/document_standards/feature-spec-standard.md`** | `egm-design`, `egm-structural`, `egm-style` (Stage 7) | **The Alternatives Rule**: Fails automatically if the spec proposes a single path without evaluating viable rejected alternatives with concrete technical/cost/scope trade-offs (never attributing rejections to a maintainer without linking an issue/PR). Requires explicit `Problem Statement`, `Goals & Non-Goals`, `Proposed Architecture`, `Alternatives Considered`, and `Risks & Mitigations`. |
| **`.egm/resources/document_standards/implementation-readiness-standard.md`** | `egm-implementation-readiness`, `egm-codebase-details` (Stage 9, `egm-lite`) | **The Zero-Decision Rule**: Leaves **zero design or architectural choices to the implementer** (no guessing schemas, API paths, dependencies, or edge-case handling). Requires incremental buildable phases, an explicit **`Target Scope & File Boundary`** (exact repo-relative file paths forming a Phase 5 write allowlist), per-file `Actionable Steps`, and happy/edge-case `Test Plan`. |
| **`.egm/resources/document_standards/re-implementation-standard.md`** | `egm-bootstrap`, `egm-drift-report`, `egm-codebase-details` | **The Zero-Assumption Rule**: An unfamiliar engineer or fresh AI session must be able to write functionally identical code on the first attempt using *only* the document. Includes observable external contracts (`APIs`, `Logic`, `Data`, `Side Effects`, `Dependencies`, `Configuration`, `Constraints`, `Errors`, `Tests`) while excluding internal syntax/variable names. |
| **`.egm/resources/document_standards/heilmeier-standard.md`** | Optional proposal/RFC evaluation (`egm-brainstorm` / `egm-review`) | **Heilmeier Catechism (8 Mandatory Questions)**: Jargon-free `Objectives`, `State of the Art`, `New Approach`, `Impact`, `Risks`, `Cost`, `Timeline`, and mid-term/final `Metrics & Exams`. |

---

### 3.4 Mandatory Behavioral Guardrails (`.egm/resources/execution_instructions.md`)

All active EGM workflows enforce strict behavioral invariants designed to eliminate LLM sycophancy, chat clutter, and premature code mutation:

1. **Artifact-First UX (Strict Ban on Chat Dumps)**: Agents are **strictly forbidden** from printing multi-section briefs, design drafts, checklists, or review reports in chat. Every artifact must be written to `docs/egm-artifacts/` (or the target doc path), linked concisely in chat, and handed to the human for inspection.
2. **Adversarial Rigor & Anti-Sycophancy (Banned Vocabulary)**:
   - Lead with what is flawed, unverified, risky, or missing before affirming merits; never reflexively mirror user framing.
   - **Banned Flattering Adjectives**: `"brilliant"`, `"great"`, `"smart"`, `"correct"`, `"perfect"`, `"excellent"`, `"spot-on"`.
   - **Banned Polite Apologies**: `"I apologize"`, `"I am sorry"`, `"Forgive me"` (state the corrected technical facts and trade-offs directly).
   - **Banned Promotional Buzzwords & Decorative Adverbs**: `seamless`, `robust`, `blazingly fast`, `seamlessly`, `effortlessly`, `literally`, `drastically`, `obviously`.
3. **Single-Select Gate Invariant**: Whenever an interactive question gate tool (e.g., `ask_question`) or structured choice prompt is presented:
   - Must ask **strictly one question** (`len(questions) == 1`) with `is_multi_select: false`.
   - Options must be concrete action labels **without `(Recommended)` prefixes** (preserving neutrality on trade-offs; only `egm-bootstrap`'s optional drift-check prompt has an explicit upstream exception).
   - Must emit non-empty visible chat text in the same step and be the **sole tool call** in that response step (complete all preparatory file reads/writes in an earlier step before yielding).
4. **Drafting-Only Scope & Contradiction Halt (`egm-draft` Only)**:
   - **Zero Production Code Edits**: Creating, modifying, or building `.ts`, `.tsx`, `.js`, `.py`, `.go`, `.sql`, or any source file inside the repository source tree during `egm-draft` is strictly forbidden; illustrative snippets stay in Markdown blocks or scratch files outside the source tree.
   - **One Question at a Time & Explicit Consensus Gates**: Never bundle multiple questions; never advance sections without explicit human go-ahead; include no self-congratulatory "Summary of work" or "Rule checklist" footers.
   - **Immediate Contradiction Halt**: If a user request contradicts an earlier agreed goal or invariant, the Elephant **must not invoke any file-writing/editing tool in that turn**—it must stop in plain text, surface the exact contradiction, and wait for human resolution.

---

## 4. Harness-Specific Delegation & Isolation Matrix

Because each coding harness implements child subagents, custom instructions, and MCP scoping differently, EGM pairs its canonical `.egm/agents/` and `.egm/skills/` files with thin per-harness adapters.

| Harness | Adapter & Manifest Files in `AzureTasks` | Subagent Delegation Tool & Nesting | Parent-Turn History Isolation | Project Instruction (`AGENTS.md` / `CLAUDE.md`) Isolation | MCP & Tool Restrictions on Reviewers |
|---|---|---|---|---|---|
| **VS Code GitHub Copilot & Copilot CLI** *(Primary Workspace; Upstream Experimental `#147`, `#375`)* | `.egm/plugin.json`, `.egm/com.github.copilot/agents/egm.agent.md` + `8` `egm-*.agent.md`, `.github/prompts/egm-*.prompt.md`, `.vscode/settings.json` | Native `agent` tool (`egm:egm-*`). **No child nesting**: `egm` dispatches all `8` reviewers directly in parallel and synthesizes reports in the main session | **Isolated**: Fresh child agent invocation receives only explicit task prompt + absolute reading list | **Isolated (`include-custom-instructions: false`)**: All `8` `egm-*.agent.md` profiles set `include-custom-instructions: false` and `user-invocable: false` | `tools: [read, search]` only; `mcpServers` omitted/blocked (`ecc-memory` is not exposed to Goldfish reviewers) |
| **Claude Code (`claude-project`)** *(Verified on `2.1.271+`)* | `.claude/agents/egm-*.md` (`10` files), `.claude/commands/egm-*.md` (`8` files), `.claude/skills/egm-*` (symlinks), `.egm/.claude-plugin/` | `Agent` tool (`egm-*`). Supports **up to 3-level nesting** (`Elephant -> egm-synthesizer -> 8 Goldfish reviewers`) | **Isolated**: Fresh child context window per `Agent` invocation | **Fully Verified Isolation (`omitClaudeMd: true`)**: Every `.claude/agents/egm-*.md` sets `omitClaudeMd: true`, suppressing both `CLAUDE.md` and `AGENTS.md` injection | `tools: [Read, Grep, Glob]` only; no `Edit`/`Write`/`Bash` and no `mcp__ecc-memory__*` tools. *(Note: `Skill` tool refuses `disable-model-invocation: true` sub-skills, so parent `Read`s `egm-review-loop/SKILL.md` inline)* |
| **Claude Cowork** *(Partial Cloud Support `#105`)* | `.egm/.claude-plugin/*` (or deterministic `egm-claude.zip` via `pack_plugin.py --target claude`) | `Agent` tool **without child nesting**—Elephant dispatches the `8` reviewers directly instead of `egm-synthesizer` | **Isolated**: Fresh subagent context | `omitClaudeMd: true` honored where supported by host build | Read-only `[Read, Grep, Glob]` |
| **OpenAI Codex CLI & Codex Desktop** *(Verified on `0.163.0+`)* | `.egm/.codex-plugin/plugin.json`, `.egm/.agents/plugins/marketplace.json`, `.agents/skills/egm-*` (symlinks) | `spawn_agent` with `fork_context: false` or `fork_turns: "none"` (reads canonical `.egm/agents/<file>.md`) | **Isolated**: `fork_turns: "none"` strips all parent conversation turns | **Caveat (Upstream Issue `#237`)**: Codex still injects root `AGENTS.md` into child subagents. `AzureTasks` mitigates this by keeping `AGENTS.md` concise and neutral | Prompt-enforced read-only protocol + local executor boundary |
| **Google Antigravity CLI (`agy 1.4.5+`) vs. Standalone Antigravity IDE** | `.egm/plugin.json`, `.egm/agents/*.md`, `GEMINI.md`, `.agents/skills/egm-*` | **CLI (`agy`)**: `invoke_subagent` with named personas & nesting.<br>**Standalone IDE**: **Unsupported**—lacks `invoke_subagent`; EGM halts rather than faking review inline | **CLI**: Isolated fresh subagent.<br>**Standalone IDE**: Halts fail-closed | **Caveat (Upstream Issue `#237`)**: `agy` injects `GEMINI.md` / `AGENTS.md` into child subagents | Read-only persona mandate in CLI |
| **Cursor / OpenCode V1 / Windsurf** *(Upstream Reference Adapters in `.tools/egm-src/`)* | `.cursor-plugin/` (`permissionMode: readonly`), `adapters/opencode/install.py` (`mcp:*: deny`, `.env*: deny`), `.windsurf/` (`subagent_explore`) | Direct 1-level foreground child dispatch (`Task` / `task` / `subagent_explore`) | **Isolated**: Foreground fresh child tasks | Varies by host rules engine | Read-only mode; note OpenCode V1 `!<backtick>` slash-argument preprocessing hazard—never paste untrusted text into OpenCode slash args |

### Critical Security & Isolation Note: Context Isolation != Filesystem Sandbox

Across all harnesses, Goldfish reviewers have `Read` / `Search` access to the repository filesystem so they can verify code-vs-spec claims (`egm-codebase-details`, `egm-zoom-out`). That means a subagent *could* theoretically read prior review reports on disk if pointed to them or if searching broadly. EGM's adapter prompts explicitly forbid retrieving unrequested prior reports (`"Read prior reviewer reports only when explicitly supplied in the reading list"`), and callers pass exact absolute paths for the target document, `.egm/agents/<persona>.md`, and `.egm/resources/document_standards/<standard>.md`.

---

## 5. Practical Integration with `AzureTasks` (`docs/SSOT.md` & `DEC-001..DEC-014`)

`AzureTasks` (3in1 Task Studio) is currently at a high-stakes governance inflection point ([`../README.md`](../README.md)): [`../SSOT.md`](../SSOT.md) defines a comprehensive target blueprint (`REQ-01..REQ-16`, journeys `J01–J14`, screens `S01–S13`, work packages `W00–W26`), [`../CURRENT_STATE_AUDIT.md`](../CURRENT_STATE_AUDIT.md) documents where the checked-out `new-app/` source diverges from that target, and [`../VALIDATION_AND_READINESS.md`](../VALIDATION_AND_READINESS.md) gates implementation behind **14 unresolved stakeholder decisions (`DEC-001` through `DEC-014`)**.

Google EGM is purpose-built for this exact phase.

### 5.1 How the Elephant Uses Normative `AzureTasks` Documents

When starting an Elephant session in `AzureTasks`, load authority context in strict precedence order:

1. [`../README.md`](../README.md) — Confirms the active phase boundary (`new-app/` untouched) and document authority hierarchy (`SSOT.md` wins on conflict; `new-app/src/` is evidence, not authority).
2. [`../SSOT.md`](../SSOT.md) — Supplies the target domain invariants (server-owned versioned mutation plans, independent remote Azure read-back, non-replay of ambiguous writes, honest partial/stale states over fabricated zeroes) and open `DEC-001..DEC-014` gates (`§21`).
3. [`../CURRENT_STATE_AUDIT.md`](../CURRENT_STATE_AUDIT.md) — Supplies observed `new-app/` evidence so the Elephant never confuses legacy implementation behavior (e.g., OIDC/Basic auth, Helm `0.0.0.0` ingress, `useSession` admin fallback) with approved target requirements.
4. [`../VALIDATION_AND_READINESS.md`](../VALIDATION_AND_READINESS.md) — Supplies the exact acceptance and security evidence required to close each `DEC-*` blocker before `W00` begins.

### 5.2 Why `egm-draft`'s Unranked-Options & Design-Only Rules Protect `DEC-001..DEC-014`

In a standard AI coding session without EGM, asking an assistant *"Design or implement credential storage and local startup for 3in1 Task Studio"* risks two severe governance violations: (a) silently treating proposal recommendations in `SSOT.md` as settled approvals, or (b) prematurely editing `new-app/src/infrastructure/security/secret-manager.ts` and `new-app/src/server.ts`.

EGM structurally prevents both failure modes across all 14 open decisions in [`../SSOT.md`](../SSOT.md) (`§21`):

| Open Gate (`SSOT.md §21`) | Unresolved Architectural / Governance Scope | How EGM Protects the Gate |
|---|---|---|
| **`DEC-001`** | Tenant Azure DevOps work-item fields, states, transitions, closure evidence, work-hour semantics | `egm-comprehension` & `egm-implementation-readiness` flag any assumed tenant field mapping as a `🔴 Blocker` under the Zero-Decision / Zero-Assumption Rules. |
| **`DEC-002`** | Provider credential custody & OS-native credential vault vs. env/K8s/KeyVault adapters | `egm-draft` presents OS keychain adapters, failure/lock modes, and rotation trade-offs as **unranked options** without silently falling back to `.env` or plaintext DB storage. |
| **`DEC-003`** | Operational database (`SQLite WAL` single-store vs. `PostgreSQL` scale option), driver, OS matrix & restore | `egm-inventive-catalyst` & `egm-design` stress-test single-writer locks, WAL sidecar permissions, and corrupt-schema fail-closed behavior before `W05` migrations are written. |
| **`DEC-004` / `DEC-005` / `DEC-006`** | Holiday/leave source of truth, employee-data retention/legal hold/purge, notification payloads | `egm-draft` Contradiction Auditing halts immediately if a draft implies automatic purge or implies POSIX owner-only file permissions equal encryption. |
| **`DEC-007` / `DEC-009` / `DEC-010`** | Single- vs. multi-project workload envelope, backup RPO/RTO expectations, browser/OS/WCAG matrix | `egm-zoom-out` rejects speculative multi-tenant/autoscaling complexity (`YAGNI`) until `DEC-007` is explicitly decided by Product/Azure owners. |
| **`DEC-008`** | Deferred AI decision support (`REQ-16` / `W26`), hosting, retention, no-autonomous-write boundary | Enforces advisory-only evidence citations and zero mutation tools unless Security/Privacy/Product explicitly approve `DEC-008`. |
| **`DEC-011` & `DEC-012`** | Local single-operator loopback (`127.0.0.1` + `X-Local-CSRF` nonce) vs. shared/hosted auth + data/backup encryption & key-loss recovery | `egm-draft` **refuses to pick** between local-only and shared/hosted models on the human's behalf and **forbids editing `new-app/src/server.ts`** while drafting. |
| **`DEC-013` & `DEC-014`** | External product naming (`3in1 Task Studio` working title) & Node/TS/Express/React modular-monolith stack confirmation | Keeps pre-`W00` work Package specs strictly in `docs/egm-artifacts/` until Architecture and Product sign off `DEC-014`. |

### 5.3 Using `docs/egm-artifacts/` as Gitignored Scratch Workspace & Resuming Sessions

`AGENTS.md` configures two workspace-wide EGM directives:

```text
EGM package root: .egm
EGM artifact directory: docs/egm-artifacts
```

- **Phase-Gate Safe**: Because `docs/egm-artifacts/` is gitignored, running `/egm-brainstorm`, `/egm-draft`, `/egm-review`, `/egm-resolve`, `/egm-lite`, or `/egm-drift-report` writes all intermediate files (`concepts_brief.md`, `design_draft.md`, `zoom_out_report.md`, `comprehension_report.md`, `critic_report.md`, `intermediate_zoom_out_report.md`, `implementation_readiness_report.md`, `goldfish_review_report.md`, `{YYYY-MM-DD}_DRIFT_REPORT.md`) into `docs/egm-artifacts/` without polluting normative `docs/` files or git status.
- **Deterministic Session Recovery**: If you close VS Code or Claude Code mid-workflow, a new session can inspect `docs/egm-artifacts/` and resume at the exact stage:
  - `concepts_brief.md` present, no `design_draft.md` -> ready for `/egm-draft`.
  - `design_draft.md` present, partial stage reports -> resume `/egm-review` at the first missing stage (`5..9`).
  - Stage reports present, `goldfish_review_report.md` absent or lacking `Status: resolved` -> resume `/egm-resolve`.
- **Human-Gated Promotion**: Only after human stakeholders sign off on a resolved specification or `DEC-*` decision record should an artifact be promoted from `docs/egm-artifacts/` into tracked `docs/` (`docs/SSOT.md` / `docs/VALIDATION_AND_READINESS.md`).

### 5.4 Practical `AzureTasks` Playbooks

#### Playbook A — Auditing `docs/SSOT.md` vs. `new-app/src/` with `/egm-drift-report`

To generate a fresh, zero-bias verification of how the checked-out `new-app/src/` implementation diverges from [`../SSOT.md`](../SSOT.md) (validating or refreshing [`../CURRENT_STATE_AUDIT.md`](../CURRENT_STATE_AUDIT.md) without modifying any code):

1. **In VS Code Copilot Chat** (or Claude Code):
   ```text
   /egm-drift-report Target spec: docs/SSOT.md against live source tree: new-app/src/. Write output to docs/egm-artifacts/. Respect docs/README.md: treat SSOT.md as target contract, treat DEC-001..DEC-014 in SSOT.md §21 as open gates (not settled approvals), never read new-app/.env or *.db* files, and make zero edits to new-app/.
   ```
2. **What Happens Under the Hood**:
   - The Elephant resolves `.egm/skills/egm-drift-report/SKILL.md` and `.egm/resources/execution_instructions.md`.
   - Fresh, read-only Goldfish subagents (`egm-codebase-details` / `egm-implementation-readiness`) inspect `docs/SSOT.md` sections alongside `new-app/src/` (`server.ts`, `domain/`, `application/`, `infrastructure/`, `ui/`).
   - Goldfish surface exact `[file:symbol]` discrepancies—such as `server.ts` configurable host/auth behavior vs. `DEC-011`'s proposed `127.0.0.1` + `X-Local-CSRF` boundary, `secret-manager.ts` lacking an OS-keychain adapter (`DEC-002`), `useSession` / `useTeamPlanning` UI error masking vs. honest partial/unavailable state rules, and Docker/Helm `0.0.0.0` ingress conflicts.
   - Results are written cleanly to `docs/egm-artifacts/{YYYY-MM-DD}_DRIFT_REPORT.md` and linked in chat.

#### Playbook B — Preparing a Decision Brief or Work-Package Spec (`W00–W26`)

1. **Explore Trade-Offs (`/egm-brainstorm`)**: Run `/egm-brainstorm` on a specific open gate (for example, `DEC-002` OS credential custody across macOS Keychain, Windows Credential Manager, and Linux Secret Service) to produce `docs/egm-artifacts/concepts_brief.md` via the 7-lens Goldfish shootdown.
2. **Author Decision-Ready Spec (`/egm-draft`)**: Run `/egm-draft` from `docs/egm-artifacts/concepts_brief.md`. Review the Elephant's unranked options, make the human trade-off call, and produce `docs/egm-artifacts/dec_002_vault_spec.md` complete with `FeatureRange` (`Alternatives Considered`, `Risks`) and `DetailedRange` (`Target Scope & File Boundary` mapped to `REQ` and `W` IDs).
3. **Stress-Test Before Approval (`/egm-review` -> `/egm-resolve`)**: Run `/egm-review` (`interactive` or `uninterrupted`) so fresh Goldfish reviewers verify `Zero-Decision` completeness and `new-app/` path accuracy, then run `/egm-resolve` to finalize `goldfish_review_report.md` (`Status: resolved`) prior to human sign-off.
4. **Compile Approved Spec into a GRAVITAS Task Contract (`/gravitas-contract`)**: Once stakeholders approve the specification and lift the relevant `DEC-*` / phase gate, copy `.gravitas-core/contract-template.azuretasks.json` and map the approved spec's `Target Scope & File Boundary` directly into `allowed_write_scope`, its `REQ`/`E`/`W` acceptance rules into `AC-001..`, and `new-app` typecheck/lint/test suites into `VAL-001..` before starting Phase 5 ECC TDD implementation (full details in [`./GRAVITAS_INTEGRATION_GUIDE.md`](./GRAVITAS_INTEGRATION_GUIDE.md)).
