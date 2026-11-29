---
agent: agent
description: Run Gravitas owned validators, edge-case generation, and hash-chained completion verification (gravitas-verify)
---

# Gravitas Owned Validator & Evidence Gate (`/gravitas-verify`)

Read `.gravitas-core/skills/gravitas/references/verification.md` and `.gravitas-core/agents/verifier.md`, then execute:

1. **Generate Domain Edge-Case Checklist**:
   ```bash
   ./scripts/ai-env/gravitas edge-cases
   ```
2. **Discover & Run Owned Validators**:
   - Inspect project validators: `(cd new-app && ../scripts/ai-env/gravitas validators)`
   - Run contract-anchored validator(s) via `./scripts/ai-env/gravitas validator ...` or `./scripts/ai-env/gravitas verify` so fresh post-edit execution (`timestamp > last_write_time`) is recorded in the SHA-256 evidence chain.
3. **Independent Skeptic Check**:
   - Audit every acceptance criterion (`AC-*`) and verify zero writes occurred outside `allowed_write_scope`.
   - Emit `VERDICT: PASS` only if all criteria have fresh passing validator output; otherwise emit `VERDICT: FAIL` with exact failing evidence.
