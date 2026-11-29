---
agent: agent
description: Recommend the exact ECC and EGM skills, agents, and commands for any engineering task
---

# Unified ECC + EGM + Gravitas Capability Router (`/ecc-guide`)

Read `AGENTS.md`, `.github/skills/ecc-guide/SKILL.md`, and `docs/ai-agent-environment/SKILLS_AND_AGENTS_CATALOG.md` to recommend and activate the exact capability chain for the user's goal:

1. **Classify Task Lifecycle Stage**:
   - *Ambiguous product/architecture idea or open `DEC-*` trade-off* -> EGM `/egm-brainstorm` -> `/egm-draft` -> `/egm-review` -> `/egm-resolve`.
   - *Task scoping, ceremony sizing & write containment* -> Gravitas `/gravitas-contract` (`./scripts/ai-env/gravitas decide`, `gravitas context`, `gravitas validators`) + `/gravitas-highstakes` for auth/DB/secret/prod changes.
   - *Spec-to-code gap check* -> EGM `/egm-drift-report`.
   - *Small scoped bugfix/refactor* -> Gravitas `gravitas repro --phase before` + EGM `/egm-lite` + ECC `orch-fix-defect` / `tdd-workflow` + `gravitas repro --phase after`.
   - *Approved feature implementation* -> Gravitas `/gravitas-contract` -> ECC `/plan` -> `/tdd` (`typescript-patterns`, `react-patterns`, `hexagonal-architecture`, `postgres-patterns`) -> `/gravitas-verify` -> `/quality-gate` -> `/orch-review`.
   - *Security or config audit* -> Gravitas `/gravitas-highstakes` + ECC `/security-review` + `./scripts/ai-env/agentshield scan`.
2. Output the exact skills (`SKILL.md` paths), subagents, slash prompts, and CLI commands to run, then proceed if action was requested.
