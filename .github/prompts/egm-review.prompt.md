---
agent: agent
description: Run EGM Phase 3 isolated 5-stage Goldfish adversarial review on a design doc or SSOT section (egm-review)
---

# EGM Phase 3 — Adversarial Goldfish Review (`egm-review`)

Execute the canonical Google Elephant Goldfish Model `egm-review` 5-stage verification pipeline on the target specification:

1. **Resolve EGM Package Root**: `<workspaceFolder>/.egm`
2. **Default Artifact Directory**: `<workspaceFolder>/docs/egm-artifacts` (unless overridden via `EGM artifact directory: <path>`).
3. **Read Canonical Instructions First**:
   - Read `.egm/resources/execution_instructions.md`
   - Read `.egm/skills/egm-review/SKILL.md` and `.egm/skills/egm-review-loop/SKILL.md`
   - Read `.egm/docs/copilot.md` for native child-agent delegation rules.
4. **Strict Goldfish Isolation Contract**:
   - Spawn fresh, read-only subagents for each reviewer persona (`zoom_out.md`, `inventive_catalyst.md`, `comprehension.md`, `design_critic.md`, `structural.md`, `style.md`, `implementation_readiness.md`, `codebase_details.md`) using absolute paths to `.egm/agents/` and `.egm/resources/document_standards/`.
   - Pass **zero parent conversation history, rationale, or memory**—only the mode, target file path, line ranges (`FeatureRange` / `DetailedRange`), persona path, standard path(s), and allowed `GoldfishContext` files.
   - Never simulate a Goldfish review inline in the main Elephant session. Write stage reports to the artifact directory.
