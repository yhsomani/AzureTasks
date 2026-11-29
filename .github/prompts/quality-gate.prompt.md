---
agent: agent
description: Run the ECC 6-phase verification loop and quality gate for AzureTasks (new-app)
---

# ECC Verification Loop & Quality Gate (`/quality-gate`)

Execute the ECC `verification-loop` and `delivery-gate` skills (`.github/skills/verification-loop/SKILL.md`, `.github/skills/delivery-gate/SKILL.md`) adapted to `new-app/`:

1. **Typecheck**: `npm --prefix new-app run typecheck && npm --prefix new-app run typecheck:tests`
2. **Lint**: `npm --prefix new-app run lint`
3. **Tests & Coverage**: Run the smallest targeted Vitest selector covering changed files first, or `npm --prefix new-app test` / `npm --prefix new-app run test:coverage` for full verification.
4. **Build Verification**: `npm --prefix new-app run build` (when runtime/web code changed).
5. **Security & Config Check**: Audit `git diff` for secrets, `.env` exposure, SQL/shell injection, and run `./scripts/ai-env/agentshield scan` when agent configs changed.
6. **Traceability & Docs Check**: Confirm alignment with `docs/SSOT.md` (`REQ`/`J`/`S`/`E`/`W`/`DEC`) and `docs/README.md` phase-gate rules.
