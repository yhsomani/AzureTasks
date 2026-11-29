---
agent: agent
description: Enforce Gravitas High-Stakes dry-run, blast-radius, and rollback checkpoint before auth, DB, secret, or prod config changes (gravitas-highstakes)
---

# Gravitas High-Stakes Safety Gate (`/gravitas-highstakes`)

Read `.gravitas-core/skills/gravitas-highstakes/SKILL.md` and `.gravitas-core/agents/impact-auditor.md` before touching authentication, authorization, credentials, database schemas/migrations, CI/CD, Docker/Helm charts, or destructive operations:

1. **Map Blast Radius**: Trace all callers, config/schema consumers, and `docs/SSOT.md` (`DEC-001..DEC-014`) implications.
2. **Prepare Dry-Run & Rollback Plan**: Document exact affected files, non-destructive dry-run verification steps, data/migration reversibility, and failure recovery commands.
3. **Explicit Checkpoint**: Present the blast-radius summary and rollback plan for confirmation before executing mutations, then verify via `./scripts/ai-env/gravitas verify` and `/quality-gate`.
