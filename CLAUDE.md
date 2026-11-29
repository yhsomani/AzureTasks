# CLAUDE.md — Claude Code Project Configuration (`AzureTasks` / 3in1 Task Studio)

Read [`AGENTS.md`](./AGENTS.md) first. All repository boundaries, `docs/SSOT.md` authority rules, phase-gate protections on `new-app/`, and task-to-capability routing rules in [`AGENTS.md`](./AGENTS.md) apply in full.

---

## 1. Project-Scoped Claude Code Surface (`.claude/`)

This repository uses a self-contained project-level `.claude/` installation (managed via `./scripts/ai-env/ecc-install --config scripts/ai-env/ecc-claude-install.json --enable-hooks`) so user-global `~/.claude/` settings and personal skills are never overwritten:

- **Rules**: [`.claude/rules/ecc/`](./.claude/rules/ecc/) (`common/` always-on + path-scoped `typescript/`, `react/`, `web/`, etc.)
- **Slash Commands (`112` total)**: [`.claude/commands/`](./.claude/commands/)
  - `99` ECC commands (`/plan`, `/code-review`, `/orch-review`, `/quality-gate`, `/test-coverage`, `/build-fix`, `/refactor-clean`, `/security-scan`, `/ecc-guide`, `/learn`, `/instinct-status`, `/evolve`, `/sessions`, etc.)
  - `8` EGM commands (`/egm-brainstorm`, `/egm-draft`, `/egm-review`, `/egm-review-loop`, `/egm-resolve`, `/egm-lite`, `/egm-bootstrap`, `/egm-drift-report`)
  - `5` Gravitas commands (`/gravitas-decide`, `/gravitas-context`, `/gravitas-validators`, `/gravitas-verify`, `/gravitas-highstakes`)
- **Subagents (`86` total)**: [`.claude/agents/`](./.claude/agents/)
  - `72` ECC specialist agents (`planner`, `architect`, `typescript-reviewer`, `react-reviewer`, `database-reviewer`, `security-reviewer`, `tdd-guide`, `e2e-runner`, `build-error-resolver`, `silent-failure-hunter`, etc.)
  - `10` EGM personas (`egm-zoom-out`, `egm-comprehension`, `egm-design`, `egm-structural`, `egm-style`, `egm-implementation-readiness`, `egm-codebase-details`, `egm-inventive-catalyst`, `egm-synthesizer`, `egm-bootstrap-orchestrator`) configured with `omitClaudeMd: true` and read-only `[Read, Grep, Glob]` tools for true zero-context Goldfish isolation.
  - `4` Gravitas conditional specialists (`gravitas-investigator`, `gravitas-verifier`, `gravitas-impact-auditor`, `gravitas-test-adversary`) for deep recon, adversarial criterion verification, blast-radius analysis, and edge-case test design.
- **Skills (`265` symlinked)**: [`.claude/skills/`](./.claude/skills/) -> canonical `.github/skills/*` (`255` ECC), `.egm/skills/*` (`8` EGM), and `.gravitas-core/skills/*` (`2` Gravitas).
- **MCP Server**: [`.mcp.json`](./.mcp.json) registers the local zero-secret `ecc-memory` server (`./scripts/ai-env/ecc-memory-mcp`).

---

## 2. Hooks, Environment & EGM Notes for Claude Code

1. **Lifecycle Hooks (`.claude/settings.json`)**:
   - `28` top-level hook definitions across `PreToolUse`, `PermissionRequest`, `UserPromptSubmit`, `PreCompact`, `SessionStart`, `PostToolUse`, `PostToolUseFailure`, `Stop`, and `SessionEnd` run via `.claude/scripts/hooks/` with `/opt/homebrew/bin` preconfigured on `PATH`.
   - Tune rigor via `ECC_HOOK_PROFILE=minimal|standard|strict` (default: `standard`) or suppress specific IDs with `ECC_DISABLED_HOOKS="id1,id2"`.
   - Do **not** simultaneously enable the global `ecc@ecc` plugin in `~/.claude/settings.json` for this project, or hooks will execute twice.
2. **EGM Sub-Skill Execution**:
   - Because all EGM skills set `disable-model-invocation: true`, Claude Code's `Skill` tool will refuse nested invocations of `egm-review-loop` or `egm-resolve`. When orchestrating `/egm-review`, `Read` `.egm/skills/egm-review-loop/SKILL.md` directly and execute its steps inline while spawning fresh `Agent` reviewers (`egm-*`).
3. **Compaction Safety**:
   - Always persist plans/checklists to disk (`docs/egm-artifacts/` or session files) before running `/compact` (`strategic-compact`).

For full command syntax, hook tables, and troubleshooting, see [`docs/ai-agent-environment/COMMANDS_AND_HOOKS_REFERENCE.md`](./docs/ai-agent-environment/COMMANDS_AND_HOOKS_REFERENCE.md).
