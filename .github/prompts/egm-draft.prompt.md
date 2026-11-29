---
agent: agent
description: Run EGM Phase 2 section-by-section specification authoring (egm-draft)
---

# EGM Phase 2 — Draft Specification (`egm-draft`)

Execute the canonical Google Elephant Goldfish Model `egm-draft` workflow:

1. **Resolve EGM Package Root**: `<workspaceFolder>/.egm`
2. **Default Artifact Directory**: `<workspaceFolder>/docs/egm-artifacts` (unless overridden via `EGM artifact directory: <path>`).
3. **Read Canonical Instructions First**:
   - Read `.egm/resources/execution_instructions.md`
   - Read `.egm/skills/egm-draft/SKILL.md` and `.egm/skills/egm-draft/references/design_doc.md`
   - Check `docs/SSOT.md` and `docs/VALIDATION_AND_READINESS.md` for `REQ`, `J`, `S`, `E`, `W`, and `DEC-*` alignment.
4. **Enforce Scope & Decision Rules**:
   - **Design-Only Guard**: Do NOT modify production code under `new-app/`.
   - **Human Trade-Off Ownership**: When multiple defensible architectural options exist (or touch open `DEC-001..DEC-014` items), present up to 3 unranked options with failure modes and wait for human selection—never pick on the user's behalf.
   - Maintain clear separation between `FeatureRange` and `## Detailed Implementation Plan` (`DetailedRange`).
