---
agent: agent
description: Generate bottom-up Peanuts-and-Hay codebase contract maps without clobbering human READMEs (egm-bootstrap)
---

# EGM Codebase Bootstrap (`egm-bootstrap`)

Execute the canonical Google Elephant Goldfish Model `egm-bootstrap` workflow:

1. **Resolve EGM Package Root**: `<workspaceFolder>/.egm`
2. **Read Canonical Instructions First**:
   - Read `.egm/resources/execution_instructions.md`
   - Read `.egm/skills/egm-bootstrap/SKILL.md` and `.egm/skills/egm-bootstrap/references/templates.md`
   - Read `.egm/agents/bootstrap_orchestrator.md`
3. **Repository Safety Rules**:
   - Preserve existing normative docs in `docs/` (`docs/README.md`, `docs/SSOT.md`, etc.). Unless the user explicitly authorizes overwriting `README.md`, pass `target_filename="EGM_CONTRACT.md"` or target an explicit subdirectory.
   - Respect `.gitignore` and skip `node_modules/`, `dist/`, `.tools/`, `playwright-report/`, and SQLite `.db*` files.
   - Document `Interface`, `Invariants`, and `Side Effects` with exact `[file:symbol]` citations.
