---
agent: agent
description: Audit divergence between design docs/SSOT and checked-out implementation code (egm-drift-report)
---

# EGM Documentation-to-Code Drift Audit (`egm-drift-report`)

Execute the canonical Google Elephant Goldfish Model `egm-drift-report` workflow:

1. **Resolve EGM Package Root**: `<workspaceFolder>/.egm`
2. **Default Artifact Directory**: `<workspaceFolder>/docs/egm-artifacts` (unless overridden).
3. **Read Canonical Instructions First**:
   - Read `.egm/resources/execution_instructions.md`
   - Read `.egm/skills/egm-drift-report/SKILL.md`
4. **Execution**:
   - Compare the specified target design document(s) (e.g., `docs/SSOT.md` or `docs/egm-artifacts/*.md`) against live source code in `new-app/src/` and `new-app/scripts/` using read-only inspection and isolated Goldfish auditors (`codebase_details.md`, `implementation_readiness.md`).
   - Distinguish normative `Target` requirements vs `Observed` source gaps (`docs/CURRENT_STATE_AUDIT.md`).
   - Write `{YYYY-MM-DD}_DRIFT_REPORT.md` to the artifact directory without modifying application source code.
