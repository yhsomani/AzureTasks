# GEMINI.md — Gemini CLI & Antigravity Instructions (`AzureTasks` / 3in1 Task Studio)

Read and follow [`AGENTS.md`](./AGENTS.md) as the authoritative operating specification for this repository.

---

## Harness-Specific Notes for Gemini CLI & Antigravity

1. **Skill & Resource Discovery**:
   - Universal skills (`265` total: `255` ECC + `8` EGM + `2` Gravitas) are exposed at [`.agents/skills/`](./.agents/skills/) (symlinked to `.github/skills/`, `.egm/skills/`, and `.gravitas-core/skills/`).
   - Canonical Google Elephant Goldfish Model resources live at [`.egm/`](./.egm/); canonical Gravitas Core resources live at [`.gravitas-core/`](./.gravitas-core/) with CLI at [`./scripts/ai-env/gravitas`](./scripts/ai-env/gravitas).
   - Preserve all existing `.agents/teamwork_preview_*` folders untouched.
2. **Goldfish Context-Isolation Caveat**:
   - Unlike Claude Code (`omitClaudeMd: true`), Gemini CLI and Antigravity CLI (`agy`) automatically inject root `AGENTS.md` and `GEMINI.md` into spawned child subagents even when conversation turns are isolated.
   - Therefore, keep `AGENTS.md` and `GEMINI.md` strictly limited to stable repository rules (never store temporary feature rationale or unverified design assumptions here). When spawning Goldfish reviewers (`invoke_subagent`), explicitly instruct the child to challenge all architectural assumptions in the target document against `.egm/resources/document_standards/*.md`.
   - Note: Standalone Antigravity IDE without `invoke_subagent` cannot run Goldfish reviews; EGM skills will intentionally halt rather than simulate reviews inline.
3. **Reference Documentation**:
   - See [`docs/ai-agent-environment/README.md`](./docs/ai-agent-environment/README.md) and [`docs/ai-agent-environment/ELEPHANT_GOLDFISH_GUIDE.md`](./docs/ai-agent-environment/ELEPHANT_GOLDFISH_GUIDE.md).
