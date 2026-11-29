---
agent: agent
description: Run EGM Phase 4 Elephant-context triage and resolution of Goldfish review findings (egm-resolve)
---

# EGM Phase 4 — Resolve Goldfish Findings (`egm-resolve`)

Execute the canonical Google Elephant Goldfish Model `egm-resolve` workflow:

1. **Resolve EGM Package Root**: `<workspaceFolder>/.egm`
2. **Default Artifact Directory**: `<workspaceFolder>/docs/egm-artifacts` (unless overridden).
3. **Read Canonical Instructions First**:
   - Read `.egm/resources/execution_instructions.md`
   - Read `.egm/skills/egm-resolve/SKILL.md`
4. **Execution**:
   - Using full Elephant context (`docs/SSOT.md`, `docs/CURRENT_STATE_AUDIT.md`, `docs/VALIDATION_AND_READINESS.md`), classify every Goldfish finding into `CONTEST`, `ESCALATE`, `PROPOSE FIX`, or `DECLINE`.
   - Write `goldfish_review_report.md` to the artifact directory and present human approval gates before applying edits to the target specification.
