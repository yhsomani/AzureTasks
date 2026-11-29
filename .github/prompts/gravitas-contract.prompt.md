---
agent: agent
description: Build a deterministic Gravitas task contract, decide ceremony depth, and generate an AST/regex context pack (gravitas-contract)
---

# Gravitas Task Contract & Context Controller (`/gravitas-contract`)

Read `.gravitas-core/skills/gravitas/SKILL.md`, `.gravitas-core/skills/gravitas/references/task-contract.md`, and `.gravitas-core/contract-template.azuretasks.json`, then execute:

1. **Check Phase Boundary**: Verify `docs/README.md` and `docs/SSOT.md` before setting `mode: "implement"` or `mode: "refactor"` on `new-app/` files (use `mode: "explore"`, `"plan"`, or `"review"` for read-only work).
2. **Run Zero-LLM Ceremony Decision**:
   ```bash
   ./scripts/ai-env/gravitas decide --signals '{"files_changed":<N>,"fanout":<F>,"risk":"<low|medium|high>","public_api":<true|false>}'
   ```
3. **Generate Token-Budgeted Context Pack**:
   ```bash
   ./scripts/ai-env/gravitas context --root new-app --changed <relative-file-paths...> --depth dependency
   ```
4. **Define Explicit Contract**: Specify `mode`, `objective`, `allowed_write_scope`, `AC-001..` acceptance criteria, and `VAL-001..` owned validators discovered via `(cd new-app && ../scripts/ai-env/gravitas validators)`.
5. **Enforce Core Invariants**: Read every target file in full before editing (content-hashed Read-Before-Write), stay strictly inside `allowed_write_scope`, and never repeat an identical failed command without root-cause resolution (`./scripts/ai-env/gravitas resolve-failure`).
