# GRAVITAS (`v4.0.0` Research Preview) — Comprehensive Architecture & Integration Guide

**Upstream Repository:** `https://github.com/udaysharmadev/Gravitas`  
**Pinned Version & Commit:** `v4.0.0` @ `e0d22cd4f7639b1af3899bc3e70d314b2ae6339a` (MIT License — **Research Preview**)  
**Canonical Workspace Bundle:** `.gravitas-core/` (`UPSTREAM_VERSION.json`)  
**Isolated Runtime & CLI Wrapper:** `.tools/gravitas-venv/` (`gravitas==4.0.0`) exposed via `./scripts/ai-env/gravitas`  
**Session Ledger & External Hash Anchor:** `.gravitas/` (gitignored) + `.tools/gravitas-anchors/` (`0700`, gitignored)  
**Related Guides:** [`./README.md`](./README.md) · [`./ELEPHANT_GOLDFISH_GUIDE.md`](./ELEPHANT_GOLDFISH_GUIDE.md) · [`./SKILLS_AND_AGENTS_CATALOG.md`](./SKILLS_AND_AGENTS_CATALOG.md) · [`./COMMANDS_AND_HOOKS_REFERENCE.md`](./COMMANDS_AND_HOOKS_REFERENCE.md) · [`./UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md`](./UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md) · [`../SSOT.md`](../SSOT.md) · [`../../AGENTS.md`](../../AGENTS.md)

---

## 1. Purpose, Provenance & Role in the 3-Repository Triad

### 1.1 Why GRAVITAS Exists

**GRAVITAS** (`udaysharmadev/Gravitas`, `v4.0.0`) is a **model-agnostic reliability runtime, deterministic policy controller, and Agent Skill framework** designed to eliminate **process-level failure modes** in coding agents—especially fast or cost-constrained models where raw coding fluency outpaces operational discipline. Its central engineering axiom (enforced in upstream CI by `scripts/check_readme_claims.py`) is:

> **"GRAVITAS changes the engineering process, not model weights."**

Rather than adding framework tutorials or LLM self-critique prompts, GRAVITAS targets five mechanical execution failures:

1. **Premature Mutation (Editing Blind)**: Modifying files before reading the target file, its direct callers, and its existing tests.
2. **Scope Drift & Unbounded Blast Radius**: Opportunistically editing unrelated modules outside the approved task boundary or running destructive shell commands (`rm -rf`, `git reset --hard`, `git branch -D`, `DROP TABLE`).
3. **False Completion ("Looks Good to Me")**: Claiming verification passed without running tests, citing stale test runs executed *before* the final edit, or allowing a passing linter to mask a failing unit test.
4. **Infinite Exact-Retry Loops**: Re-running the byte-identical failed edit or shell command without diagnosing root cause or changing strategy.
5. **Over-Ceremony on Trivial Edits**: Spawning multi-agent planning swarms on 1-line fixes (burning tokens and latency) while under-scoping high-fanout API or schema changes.

### 1.2 How GRAVITAS Bridges EGM and ECC in `AzureTasks`

Within the `AzureTasks` (3in1 Task Studio) 4-stage engineering pipeline, GRAVITAS fills the exact deterministic gap between **Google EGM (`v0.1.1`)** pre-code specifications and **Everything Claude Code (`ECC v2.2.3`)** domain implementation:

```text
STAGE 1: EGM (v0.1.1)          STAGE 2: GRAVITAS (v4.0.0)         STAGE 3: ECC (v2.2.3)          STAGE 4: GRAVITAS + ECC + EGM
Pre-Code Spec & Goldfish  -->  Task Contract, Ceremony       -->  255 Domain Skills, TDD,   -->  Owned Hash-Chained Validator
Adversarial Critique           Controller & Scope Containment     120/121 Rules & Memory         Ledger + Quality + Drift Gate
  /egm-brainstorm                .gravitas-core/contract-*          /tdd, typescript-patterns      ./scripts/ai-env/gravitas
  /egm-draft -> /egm-review      gravitas decide & context          ecc-memory-mcp, hooks            validator / verify
  /egm-resolve                   SHA-256 Read-Before-Write          72 specialist agents           /quality-gate + /egm-drift-report
```

### 1.3 Verified `AzureTasks` Installation Layout

`./scripts/ai-env/bootstrap.sh` (`[5/6]` and `[6/6]`) provisions GRAVITAS reproducibly without mutating `new-app/` or global Python environments:

| Path | Tracked? | Contents & Purpose |
|---|---|---|
| `.tools/gravitas-src/` | Gitignored | Shallow checkout of `udaysharmadev/Gravitas` pinned at `e0d22cd4f7639b1af3899bc3e70d314b2ae6339a` (`617+` upstream files, `463` unit/integration tests, host plugins, and `GravitasBench`). |
| `.tools/gravitas-venv/` | Gitignored | Isolated Python `3.14` virtual environment (`gravitas==4.0.0`, `jsonschema`, `pyyaml`, `attrs`, `referencing`, `rpds-py`). |
| `.tools/gravitas-anchors/` | Gitignored | External `0700` hash-anchor directory (`GRAVITAS_ANCHOR_DIR`) storing `0600` tamper-evident `<sha256>.jsonl` mirrors outside workspace `.gravitas/`. |
| `./scripts/ai-env/gravitas` | Tracked | `PATH`-safe wrapper setting `GRAVITAS_PROJECT_DIR` to repo root, setting `GRAVITAS_ANCHOR_DIR` to `.tools/gravitas-anchors`, auto-bootstrapping if missing, and executing `.tools/gravitas-venv/bin/gravitas`. |
| `.gravitas-core/` | Tracked | Curated canonical bundle: `UPSTREAM_VERSION.json`, `LICENSE`, `README.md`, `skills/{gravitas,gravitas-highstakes}/`, `agents/*.md` (`4`), `copilot-agents/gravitas-*.agent.md` (`4`), `schemas/*.json` (`5`), `rules/gravitas-invariants.md`, `templates/GRAVITAS_MEMORY.md`, and `contract-template.azuretasks.json`. |
| `.claude/` & `.agents/` & `.github/` | Tracked | Symlinks in `.claude/skills/{gravitas,gravitas-highstakes}` and `.agents/skills/{gravitas,gravitas-highstakes}`; `4` Claude agents in `.claude/agents/gravitas-*.md`; `5` Claude commands in `.claude/commands/gravitas-*.md`; `3` Copilot prompts in `.github/prompts/gravitas-*.prompt.md`; `.vscode/settings.json` enables `.gravitas-core/skills` and `.gravitas-core/copilot-agents`. |
| `.gravitas/` | Gitignored | Transient local workspace index (`.gravitas/repo-index.json`) and per-session evidence/contract state (`.gravitas/sessions/*`). |

---

## 2. The 6 Non-Negotiable Invariants & 7-Layer Internal Architecture

### 2.1 The Six Core Invariants

Defined in `.gravitas-core/rules/gravitas-invariants.md` and `.gravitas-core/skills/gravitas/SKILL.md`, six invariants hold across every task mode and coding harness:

1. **Ground Before Mutating**: Read every target file, its direct callers, and its existing tests before editing. Never invent file paths, symbols, APIs, or stack traces.
2. **Stay in Declared Scope**: Modify only paths matching `allowed_write_scope` in the active task contract; out-of-scope edits require amending the contract explicitly rather than routing around it.
3. **Completion Needs Fresh Owned Evidence**: Never declare a criterion complete without a Gravitas-owned validator execution (`exit_code == 0`) recorded *after* the last relevant mutation (`timestamp > last_write_time`). Self-review and stale test runs never count.
4. **Never Exact-Retry a Failure**: Byte-identical retries of a failed `(tool, target, command_or_edit)` action fingerprint are banned until the root cause is diagnosed and recorded via `gravitas resolve-failure`.
5. **Satisfy the Contract**: Every declared acceptance criterion (`AC-*`) and required validator (`VAL-*`) in the task contract gates completion.
6. **Uncertainty Honesty (Say What You Can't Verify)**: Unreproducible bugs or unavailable external runtimes must be marked `UNVERIFIABLE` with explicit rationale (`gravitas repro --unreproducible --reason ...`) instead of rationalized as passing.

### 2.2 Seven-Layer Deterministic Architecture

```text
+---------------------------------------------------------------------------------------+
| Layer 1: Portable Instructional Kernel                                                |
|   .gravitas-core/skills/{gravitas,gravitas-highstakes}/SKILL.md + rules/invariants    |
+-------------------------------------------+-------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
| Layer 2: Host Interception & CLI Surface                                              |
|   CLI: ./scripts/ai-env/gravitas (18 subcommands, universal across Copilot/Claude)    |
|   Host Shims (in .tools/gravitas-src/): Antigravity hooks.json | OpenCode gravitas.js |
+-------------------------------------------+-------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
| Layer 3: Action Normalization & Shell Capability Lattice (gravitas_action.py)         |
|   HostEnvelope -> Action(kind, paths, argv, mutation: none < write < mutation < destr)|
|   shlex tokenizer + env/sudo/VAR=val stripping + recursive sh -c / bash -c / xargs    |
+-------------------------------------------+-------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
| Layer 4: Zero-LLM Policy & Adaptive Ceremony Controller (gravitas_policy.py)          |
|   - evaluate(action, contract, reads, unresolved_failures) -> allow | deny | ask      |
|   - decide(signals) -> {planning, context, verification, delegation, reasons}         |
+-------------------------------------------+-------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
| Layer 5: Repository Graph & Token-Budgeted Context Engine (gravitas_repo.py)          |
|   Python AST + TS/JS/Go/Rust regex symbol/import/caller/test graph                    |
|   .gravitas/repo-index.json + context_pack.py (eco | balanced | deep profiles)        |
+-------------------------------------------+-------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
| Layer 6: Owned Validator Runner & Hash-Anchored Ledger (evidence_chain.py)            |
|   validator_runner.py / repro_runner.py -> SHA-256 chained evidence.jsonl             |
|   Mirrored to .tools/gravitas-anchors/<sha256>.jsonl; per-validator order reduction   |
+-------------------------------------------+-------------------------------------------+
                                            |
                                            v
+---------------------------------------------------------------------------------------+
| Layer 7: Session Lifecycle, Recovery & 3-Strike Stop Gate (stop_gate.py, resume.py)   |
|   Tracks criteria coverage, unresolved failures, child sessions; prevents livelocks   |
+---------------------------------------------------------------------------------------+
```

---

## 3. Contract Modes, Shell Capability Lattice, Grounding & Evidence Ledger

### 3.1 The 8 Task Contract Modes (`gravitas_policy.py`)

Every Gravitas contract specifies a `mode` governing permitted mutation classes:

| Category | Modes | Allowed Action Classes & Enforcement |
|---|---|---|
| **Read-Only Modes (`5`)** | `explore`, `plan` (alias `plan-only`), `review` (alias `review-only`), `debug-readonly`, `triage` | Permits `none` (reads, searches, non-mutating diagnostics). Hard-denies all `write`, `mutation`, and `destructive` actions. Use these modes in `AzureTasks` while `docs/README.md` phase boundary is active for `new-app/`. |
| **Mutating Modes (`2`)** | `implement`, `refactor` | Permits edits strictly inside `allowed_write_scope` **only after** content-hashed Read-Before-Write grounding passes and zero unresolved exact-retry fingerprints match. Destructive commands trigger `force_ask` / `deny`. |
| **Verification Mode (`1`)** | `verify-only` | Hard-denies source/config file edits while permitting validator and test execution (`gravitas validator`, `gravitas verify`). |

### 3.2 Tokenizer Shell Capability Lattice (`gravitas_action.py`)

Rather than brittle substring regexes, `gravitas_action.py` parses shell invocations through a deterministic capability lattice (`none` < `write` < `mutation` < `destructive`):

- **Wrapper Stripping & Recursive Unwrapping**: Strips leading `env`, `sudo`, and `KEY=VALUE` assignments, then recursively parses nested `sh -c`, `bash -c`, and `xargs` payloads up to a bounded recursion depth using Python `shlex`.
- **Enumerable Write Path Extraction**: Extracts target write paths from shell redirections (`>`, `>>`), `tee`, `sed -i`, and `git -C` / `--work-tree` so `allowed_write_scope` applies to shell redirections as well as file-edit tools.
- **Destructive Command Detection**: Classifies `git reset --hard`, `git clean`, `git branch -D/-d/-m`, `git stash drop/clear`, `git worktree remove`, `rm`, `mv`, `dd`, `find -delete/-execdir/-ok/-okdir`, and SQL `DROP`/`TRUNCATE` as `destructive`.
- **Fail-Closed Unparseable Syntax**: Malformed quotes or unparseable compound shell constructs fail closed as `mutation`/`destructive` rather than slipping past `read-only` or `allowed_write_scope` checks.

### 3.3 Content-Hashed Read-Before-Write & Anti-Exact-Retry Protocol

1. **Cryptographic Read-Before-Write**:
   - When an agent reads a file, `post_tool.py` (or `gravitas.js` in OpenCode) records the file's canonical path and `SHA-256` content digest into the session read ledger.
   - Before modifying an existing file, `pre_tool.py` / `gravitas guard` verifies **(a)** the file was read in the current session, and **(b)** its current on-disk `SHA-256` matches the last recorded read digest. If a linter, formatter, generator, or human changed the file since the agent read it, the write is blocked until re-read.
2. **Exact-Retry Fingerprint Circuit Breaker**:
   - Every failed tool or shell action writes a deterministic 16-hex `SHA-256` `action_fingerprint` to `failures.jsonl`.
   - Re-submitting the identical `(tool, target, command_or_edit)` fingerprint is rejected until the agent records a root-cause diagnosis via `./scripts/ai-env/gravitas resolve-failure --fingerprint <hex> --reason "<diagnosis>" --file <path>`, re-reads the target, and runs verification.

### 3.4 SHA-256 Hash-Chained Evidence Ledger & Per-Validator Reduction

- **Tamper-Evident Chain (`evidence_chain.py`)**: Every event in `.gravitas/sessions/<session_key>/evidence.jsonl` records monotonic `seq`, `prev_hash` (starting at `"GENESIS"`), and `entry_hash` (`SHA-256` over canonical JSON), simultaneously mirrored with `flock`/`msvcrt` file locking to `.tools/gravitas-anchors/<sha256(session_dir)>.jsonl` (`0700` directory, `0600` file). Truncating or hand-editing `.gravitas/sessions/*/evidence.jsonl` breaks chain/anchor verification immediately.
- **Per-Validator Ledger-Order Reduction (`gravitas_evidence.py`)**:
  - Only `source: "validator"` events emitted by `validator_runner.py` (`./scripts/ai-env/gravitas validator`) whose `timestamp > last_write_time` and whose `command` argv matches the contract's `VAL-*` entry count toward completion.
  - Under the Phase-B integrity hardening (`e0d22cd4...`), outcomes are reduced **independently per validator ID in chronological ledger order**: if `VAL-003` (`npm test`) fails after an earlier `VAL-003` pass, that `PASS` is revoked and **cannot** be masked by running `VAL-002` (`npm run lint` -> `PASS`) afterward.

---

## 4. Complete Inventory: Skills, Agents, CLI Subcommands, Schemas & `AzureTasks` Template

### 4.1 Installed vs. Excluded Gravitas Skills & Progressive Docs

| Skill ID | Status in `AzureTasks` | Path | Summary |
|---|---|---|---|
| **`gravitas`** | **Installed & Symlinked** | `.gravitas-core/skills/gravitas/SKILL.md` (`165` lines) | Core reliability kernel: 6 invariants, 8 contract modes, `decide()` ceremony matrix, verification hierarchy, conditional specialist delegation, and effort profiles (`fast`, `balanced`, `strict`). Bundled with `7` `references/*.md` (`reconnaissance`, `task-contract`, `reasoning`, `verification`, `recovery`, `delegation`, `model-routing`), `9` `resources/*.md` (`adversarial-critique`, `anti-rationalization`, `context-management`, `gemini-native`, `memory-protocol`, `persona-protocol`, `subagent-patterns`, `tool-orchestration`, `verification-engine`), `PROMPT-TEMPLATE.md`, `SESSION_FAILURES.md`, and `5` helper scripts (`detect_project.py`, `doctor.py`, `verify.py`, `verify.sh`, `run-checks.sh`). |
| **`gravitas-highstakes`** | **Installed & Symlinked** | `.gravitas-core/skills/gravitas-highstakes/SKILL.md` (`79` lines) | Mandatory safety gate before touching auth, credentials (`DEC-002`), database schemas/migrations (`DEC-003`), local/shared ingress (`DEC-011`), deletions, or deployment configs: requires blast-radius map, non-destructive dry-run, rollback plan, and explicit human checkpoint. |
| `gravitas-python`, `gravitas-typescript`, `gravitas-perf`, `gravitas-security` | **Intentionally Excluded** (`4` repo-only micro-skills) | `.tools/gravitas-src/{skills,plugins}/` only | Omitted from upstream wheel/`dist/` packaging and excluded from `AzureTasks` because ECC `v2.2.3` already provides far deeper, stack-complete equivalents (`python-patterns`, `typescript-patterns`, `latency-critical-systems`, `security-review`, `web-perimeter-owasp-2025-audit`, and `120`/`121` path-scoped rules). |

### 4.2 Conditional Specialist Subagents (`4` Installed, AgentShield-Verified)

All four v4 conditional specialists are installed in `.gravitas-core/copilot-agents/*.agent.md` (VS Code Copilot) and `.claude/agents/gravitas-*.md` (Claude Code), hardened with `## Prompt Defense Baseline` (`0` critical AgentShield findings):

| Agent ID | Copilot Profile | Claude Agent | Spawn Condition (`gravitas decide`) & Role |
|---|---|---|---|
| **`gravitas-investigator`** | `gravitas-investigator.agent.md` (`[read, search]`) | `gravitas-investigator.md` (`Read, Grep, Glob`, `haiku`) | Spawned when cross-cutting reconnaissance would pollute main context; returns grounded `file:line` citations, callers, and root-cause candidates without editing files. |
| **`gravitas-verifier`** | `gravitas-verifier.agent.md` (`[read, search]`) | `gravitas-verifier.md` (`Read, Grep, Glob, Bash`, `sonnet`) | Adversarial completion falsifier for `medium`/`high` risk tasks; audits every `AC-*` criterion against actual test output, checks regression counts and `allowed_write_scope`, and emits `VERDICT: PASS` or `VERDICT: FAIL`. |
| **`gravitas-impact-auditor`** | `gravitas-impact-auditor.agent.md` (`[read, search]`) | `gravitas-impact-auditor.md` (`Read, Grep, Glob`, `sonnet`) | Spawned when `fanout >= 4` or `public_api: true`; traces downstream callers, hexagonal port consumers, HTTP wire schemas, and breaking-change blast radius. |
| **`gravitas-test-adversary`** | `gravitas-test-adversary.agent.md` (`[read, search]`) | `gravitas-test-adversary.md` (`Read, Grep, Glob, Bash`, `sonnet`) | Adversarial boundary-case designer targeting `null`/empty inputs, race conditions, partial network failures, duplicate submissions, and state-machine edge transitions (`E01..` in `docs/SSOT.md`). |

*(Note: Legacy v3 plain-Markdown role prompts in `.gravitas-core/skills/gravitas/agents/{explore,plan,general,verify,coordinator}.md` are retained inside the skill directory for reference integrity only and are **never** mounted into `.github/agents/`, `.claude/agents/`, or `.opencode/agents/` to avoid colliding with host built-in `explore`/`plan`/`general` modes.)*

### 4.3 All 18 `gravitas` CLI Subcommands (`./scripts/ai-env/gravitas`)

| Subcommand | Invocation Example | Exact Technical Behavior |
|---|---|---|
| **`doctor`** | `./scripts/ai-env/gravitas doctor` | Verifies Python runtime, installed asset mode, optional `agy` binary, canonical `SKILL.md` SHA-256, JSON schemas, rules, and hook scripts; outputs structured JSON. |
| **`init`** | `./scripts/ai-env/gravitas init --host opencode --profile balanced` | Idempotently scaffolds `--host {opencode,antigravity}` (`--profile {fast,balanced,strict}`, `--root <dir>`) without clobbering existing keys *(not needed in `AzureTasks`, where `bootstrap.sh` manages multi-harness symlinks)*. |
| **`status`** | `./scripts/ai-env/gravitas status` | Displays active session contract, mode, read count, unresolved failure fingerprints, and acceptance-criterion coverage. |
| **`decide`** | `./scripts/ai-env/gravitas decide --signals '{"files_changed":3,"fanout":5,"risk":"high","public_api":true}'` | Deterministic **zero-LLM** controller outputting JSON `{planning, context, verification, delegation, reasons}` so trivial tasks skip ceremony while high-fanout tasks escalate. |
| **`guard`** | `./scripts/ai-env/gravitas guard < tool-envelope.json` | Evaluates a JSON tool call envelope against `.gravitas/opencode-contract.json` and `.gravitas/opencode-reads.jsonl`; emits `{decision: "allow" or "deny", reason, remediation}` (fail-closed). |
| **`context`** | `./scripts/ai-env/gravitas context --query "UseDailyWorkflow" --profile balanced` | Builds/updates `.gravitas/repo-index.json` (Python AST + TS/JS/Go/Rust regex graph) and emits a token-budgeted JSON context pack (`eco`, `balanced`, or `deep`). |
| **`validators`** | `(cd new-app && ../scripts/ai-env/gravitas validators)` | Auto-discovers canonical lint, typecheck, and test commands from `package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `Makefile`, and `.github/workflows/*.yml`. |
| **`validator`** | `./scripts/ai-env/gravitas validator --validator-id VAL-001` | Runs an exact contract-declared validator argv (`300s` timeout, `1 MB` output cap) and appends an **owned** hash-chained record to `evidence.jsonl` + `.tools/gravitas-anchors/`. |
| **`repro`** | `./scripts/ai-env/gravitas repro --phase before --cmd "npm --prefix new-app test"` | Records bug-reproduction proof (`--phase before` expecting `FAIL`, `--phase after` expecting `PASS`, or `--unreproducible --reason "..."` marking `UNVERIFIABLE`). |
| **`resolve-failure`** | `./scripts/ai-env/gravitas resolve-failure --fingerprint <hex> --reason "..." --file <path>` | Appends an anchored `failure_resolution` event to lift an exact-retry ban after root-cause diagnosis, requiring re-read + fresh validator pass. |
| **`edge-cases`** | `./scripts/ai-env/gravitas edge-cases` | Emits deterministic boundary checklists tailored to modified file domains (strings/Unicode, numbers, collections, async/concurrency, auth/SQL/XSS). |
| **`verify`** | `(cd new-app && ../scripts/ai-env/gravitas verify)` | Runs discovered project test validators and outputs machine-parseable `VERDICT: PASS` or `VERDICT: FAIL`. |
| **`summarize`** | `./scripts/ai-env/gravitas summarize` | Outputs structured session recovery/completion JSON (`completed_criteria`, `pending_criteria`, `unresolved_failures`). |
| **`explain`** | `./scripts/ai-env/gravitas explain` | Translates the latest policy denial or stop-gate block into concrete remediation steps. |
| **`migrate`** | `./scripts/ai-env/gravitas migrate --contract <path>` | Normalizes legacy v3 contracts (`plan-only` -> `plan`, `review-only` -> `review`, legacy tier fields) to v4 schema. |
| **`gc`** | `./scripts/ai-env/gravitas gc` | Garbage-collects stale `.gravitas/sessions/*` directories older than retention threshold while preserving active sessions. |
| **`update`** | `./scripts/ai-env/gravitas update` | Refreshes `gravitas init` assets from installed package data without overwriting user contracts. |
| **`bench`** | `./scripts/ai-env/gravitas bench doctor` | GravitasBench evaluation CLI (`doctor`, `build-corpus`, `run`, `report`). |

#### Workspace Slash Prompts & Commands Wrapping GRAVITAS

- **VS Code Copilot Prompts (`.github/prompts/*.prompt.md`)**: `/gravitas-contract`, `/gravitas-highstakes`, `/gravitas-verify`.
- **Claude Code Commands (`.claude/commands/*.md`)**: `/gravitas-decide`, `/gravitas-context`, `/gravitas-validators`, `/gravitas-highstakes`, `/gravitas-verify`.

### 4.4 JSON Schemas & The `AzureTasks` Task Contract Template

`.gravitas-core/schemas/` ships all `5` upstream Draft-07 JSON schemas (`contract.json`, `task-contract.schema.json`, `evidence.schema.json`, `episode.schema.json`, `benchmark_output.json`). Once `docs/README.md` phase-gate sign-off authorizes a `W00–W26` work package, copy `.gravitas-core/contract-template.azuretasks.json` into the active session contract:

```json
{
  "$schema": "./schemas/contract.json",
  "mode": "implement",
  "objective": "Describe the approved AzureTasks work item linked to REQ/J/S/E/W/DEC in docs/SSOT.md",
  "risk_level": "medium",
  "budget_profile": "balanced",
  "allowed_write_scope": [
    "new-app/src/domain/**",
    "new-app/src/application/**",
    "new-app/tests/unit/**"
  ],
  "acceptance_criteria": [
    {
      "id": "AC-001",
      "description": "Implementation satisfies target REQ/W contract in docs/SSOT.md without breaking hexagonal boundaries"
    },
    {
      "id": "AC-002",
      "description": "Unit and integration tests cover before-dispatch block, accepted-verified, accepted-unverified, uncertain/reconciliation, and duplicate-submission states where applicable"
    }
  ],
  "validators": [
    { "id": "VAL-001", "command": ["npm", "--prefix", "new-app", "run", "typecheck"] },
    { "id": "VAL-002", "command": ["npm", "--prefix", "new-app", "run", "lint"] },
    { "id": "VAL-003", "command": ["npm", "--prefix", "new-app", "test"] }
  ]
}
```

During the current **Documentation & Governance Phase**, always set `"mode": "explore"`, `"plan"`, or `"review"` (or limit `"allowed_write_scope"` strictly to authorized `docs/**` paths) so `new-app/` remains completely protected.

---

## 5. Overlap, Collision Resolution & Coexistence with ECC & EGM

| Integration Surface | Potential Overlap / Conflict Across `ECC v2.2.3`, `EGM v0.1.1` & `Gravitas v4.0.0` | Verified Resolution in `AzureTasks` |
|---|---|---|
| **Skill Namespace (`265` Total)** | Gravitas ships `6` upstream skills (`2` core + `4` language/perf/security micro-skills). | **Zero ID collisions** (`gravitas*` vs `egm-*` vs ECC). Only `gravitas` and `gravitas-highstakes` (`2`) are installed; the `4` shallow repo-only micro-skills (`gravitas-{python,typescript,perf,security}`) are excluded in favor of ECC's `255` deep domain skills. |
| **Subagent Namespace (`85` Copilot / `86` Claude)** | Legacy v3 `skills/gravitas/agents/{explore,plan,general}.md` would collide with built-in host agent modes if promoted. | Legacy v3 role files stay unmounted inside `.gravitas-core/skills/gravitas/agents/`. The `4` v4 specialists are explicitly namespaced `gravitas-{investigator,verifier,impact-auditor,test-adversary}` (`0` collisions). |
| **Slash Commands & Prompts** | ECC already owns `/plan`, `/verify`, and `/quality-gate`. | All Gravitas wrappers are prefixed `/gravitas-*` (`5` Claude commands + `3` Copilot prompts), invoking `./scripts/ai-env/gravitas` deterministically. |
| **VS Code Duplicate-Loading Prevention** | Symlinking skills into `.claude/skills/` and `.agents/skills/` would double-load skills in VS Code if unfiltered. | `.vscode/settings.json` enables `".gravitas-core/skills": true` and `".gravitas-core/copilot-agents": true` while keeping `".claude/skills": false` and `".agents/skills": false`. |
| **Root Instruction Files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`)** | `gravitas init` appends snippets or ships repo-own root files; Codex/Antigravity pass `AGENTS.md`/`GEMINI.md` into EGM Goldfish subagents (EGM Issue `#237`). | `gravitas init` is **not** run blindly against root files; concise workspace-owned `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` integrate the 4-stage triad cleanly without polluting Goldfish context. |
| **Antigravity & OpenCode Native Hook Shims** | Antigravity `gravitas-runtime` overlaps `ecc-guardrails` on `PreToolUse`; OpenCode `gravitas.js` uses V1 plugin syntax while OpenCode `2.x` / ECC use `{ id, setup(ctx) }`. | Live Antigravity/OpenCode Gravitas hooks are **intentionally deferred** (*Partially integrated*) until upstream P1 fixes land; `./scripts/ai-env/gravitas` CLI + Core skills deliver full contract, context, and hash-chained validator value across **all** harnesses with zero hook conflicts. |

---

## 6. Security Threat Model (`SECURITY.md`) & Candid Research-Preview Limitations

### 6.1 Security Threat Model & Trust Boundaries

1. **Cooperative Workflow Guardrail, NOT an OS Kernel Sandbox**: Per upstream `SECURITY.md`, Gravitas policy checks enforce agent workflow discipline, **not** kernel-level containment. An allowed test/build subprocess in `implement` mode (e.g., `npm test` or `python3`) executes with normal user privileges and could still read or write outside `allowed_write_scope` unless paired with OS sandboxing (`agy --sandbox`, Seatbelt, Landlock, or containers).
2. **Static Shell Path Extraction & TOCTOU**: `gravitas_action.py` validates paths statically extractable from tool arguments and shell redirections (`>`, `>>`, `tee`, `sed -i`, `git -C`) using `realpath` + case/NFC normalization, but check-then-use (`PreToolUse` -> subprocess execution) cannot prevent dynamic in-script writes or local TOCTOU races.
3. **Same-User Anchor Boundary (`.tools/gravitas-anchors/`)**: `./scripts/ai-env/gravitas` isolates external hash anchors in `.tools/gravitas-anchors/` (`0700`). Tamper detection holds as long as `.tools/gravitas-anchors/` is excluded from `allowed_write_scope` and agents do not overwrite it via unrestricted shell execution.
4. **Fail-Closed OpenCode Guard vs. Antigravity 3-Strike Circuit Breaker**: `gravitas guard` fails **closed** (`deny`) on timeout, missing binary, or corrupt contract JSON. Conversely, Antigravity's `stop_gate.py` blocks premature completion with `continue` up to **3 consecutive times**, then degrades safely to `allow` with `"unverified": true` to prevent runaway paid-token livelocks without ever fabricating a `PASS`.
5. **`AzureTasks` Secret & Data Red-Lines**: Never pass `new-app/.env`, `new-app/data/*.db*`, `*.sqlite*`, or `certs/` into `gravitas context` queries, failure-resolution strings, or committed contract files. Core Gravitas requires **zero API keys** and makes **zero network requests**.

### 6.2 Candid Research-Preview Limitations (`v4.0.0` @ `e0d22cd4...`)

Engineering audits of `.tools/gravitas-src/` (`docs/project-review-2026-11-03.md` & `docs/audits/v5-audit.md`) confirm six upstream limitations that operators must keep in mind:

1. **Enclosing Validator Self-Staleness Bug (Open Upstream P1)**: In live Antigravity `hooks.json` sessions, `post_tool.py` (`PostToolUse`) can classify the shell invocation `gravitas validator ...` itself as a `mutation`, advancing `last_write_time` *after* `validator_runner.py` appended its owned `PASS` record—immediately marking that `PASS` stale. *(Workaround in `AzureTasks`: invoke `./scripts/ai-env/gravitas validator` / `verify` via the standalone CLI wrapper rather than mounting `gravitas-antigravity` `hooks.json`.)*
2. **OpenCode SDK Payload & v2 Plugin Mismatch (Open Upstream P1)**: `adapters/opencode/plugin/gravitas.js` inspects `output.args` in `tool.execute.after` (whereas OpenCode SDK `1.18.23` populates `input.args`, causing missed read tracking) and exports a V1 async plugin factory instead of OpenCode `2.x`'s `{ id, setup(ctx) }` registration and `permissions` array schema.
3. **Delegated Child-Session Handoff Gaps (Open Upstream P1)**: In `child_session.py`, registering a mutating child session with an empty `allowed_write_scope` leaves scope unrestricted, and parent handoff does not yet re-verify the child session's external hash anchor. Always populate explicit `allowed_write_scope` globs in every contract.
4. **Dual Contract Schema Split**: `.gravitas-core/schemas/contract.json` (`risk_level`, `budget_profile`, strict `AC-\d{3}` / `VAL-\d{3}`) and `task-contract.schema.json` (`risk`, `budget`) coexist upstream; `gravitas_contract.py` normalizes both, and `.gravitas-core/contract-template.azuretasks.json` standardizes `AzureTasks` on the stricter `contract.json` schema.
5. **No Native Claude Code or VS Code Copilot Hook Shims Upstream**: Upstream Gravitas ships automatic hook shims only for Antigravity and OpenCode. In VS Code Copilot and Claude Code, `AzureTasks` pairs ECC's `28` active Claude lifecycle hooks with Gravitas's instructional skills, specialist agents, and `./scripts/ai-env/gravitas` CLI subcommands.
6. **Synthetic-Only `GravitasBench` Corpus**: While `benchmarks/manifest.yaml` registers `48` task IDs across `10` lanes (`62` YAML specs in `eval/tasks/`), `benchmarks/runner/fixtures.py` currently materializes only **`5` synthetic Python exercises** (`src/target.py`), `HARV-001` pins a commit predating its target file, legacy canary scripts hardcode `/Users/uday/...` paths, and **zero** comparative model benchmark gains have been published yet. Treat GRAVITAS for its verified deterministic engineering tooling—not unmeasured benchmark claims.
