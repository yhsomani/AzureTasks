---
agent: agent
description: Run EGM Lite 5-phase rapid engineering checklist and isolated diff review for scoped fixes/refactors (egm-lite)
---

# EGM Lite — Rapid Checklist & Adversarial Diff Review (`egm-lite`)

Execute the canonical Google Elephant Goldfish Model `egm-lite` workflow:

1. **Resolve EGM Package Root**: `<workspaceFolder>/.egm`
2. **Default Artifact Directory**: `<workspaceFolder>/docs/egm-artifacts` (unless overridden).
3. **Read Canonical Instructions First**:
   - Read `.egm/resources/execution_instructions.md`
   - Read `.egm/skills/egm-lite/SKILL.md`
   - Check `docs/README.md` phase-gate status before modifying any application files under `new-app/`.
4. **5-Phase State Machine**:
   - Phase 1: Critique Pause (`egm_lite_alternatives.md`)
   - Phase 2A/2B: Scoped Checklist (`egm_lite_checklist.md` with `[⚠️ UNVERIFIED]` / `[⏳ ACK]` tags) + optional Goldfish checklist review
   - Phase 3: Scoped Execution (when authorized past the `docs/README.md` phase gate) + focused `npm --prefix new-app` validation
   - Phase 4: Fresh-context read-only Goldfish diff review
   - Phase 5: Post-review triage and resolution
