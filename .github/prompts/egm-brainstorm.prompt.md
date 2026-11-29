---
agent: agent
description: Run EGM Phase 1 interactive concept drilling and 7-lens Goldfish shootdown (egm-brainstorm)
---

# EGM Phase 1 — Brainstorm (`egm-brainstorm`)

Execute the canonical Google Elephant Goldfish Model `egm-brainstorm` workflow grounded in this repository:

1. **Resolve EGM Package Root**: `<workspaceFolder>/.egm`
2. **Default Artifact Directory**: `<workspaceFolder>/docs/egm-artifacts` (unless the user explicitly specifies `EGM artifact directory: <path>`).
3. **Read Canonical Instructions First**:
   - Read `.egm/resources/execution_instructions.md`
   - Read `.egm/skills/egm-brainstorm/SKILL.md`
   - Read `docs/README.md`, `docs/SSOT.md` (relevant sections), and `docs/VALIDATION_AND_READINESS.md` (open `DEC-*` items) as Elephant context.
4. **Follow EGM Protocol Strictly**:
   - Conduct open-ended Elephant drilling (one structured question gate per turn, no flattering filler, no premature implementation).
   - At readiness gate, dispatch isolated, zero-history read-only Goldfish subagents (`Mode: BRAINSTORM`) reading `.egm/agents/*.md` without forwarding parent conversation rationale.
   - Write `concepts_brief.md` to the artifact directory rather than dumping large specs in chat.
