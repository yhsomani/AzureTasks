---
agent: agent
description: Run ECC high-confidence multi-dimension code, TypeScript, React, and security diff review
---

# ECC Multi-Dimension Code Review (`/code-review`)

Perform a structured, high-signal review of staged, unstaged, or branch changes using installed ECC capabilities:

1. **Load Relevant Capabilities**:
   - Consult `.github/agents/code-reviewer.md`, `.github/agents/typescript-reviewer.md`, `.github/agents/react-reviewer.md`, `.github/agents/silent-failure-hunter.md`, and (for auth/SQL/API/fs/env changes) `.github/agents/security-reviewer.md`.
   - Apply `.github/instructions/ecc/common/code-review.instructions.md` and `docs/SSOT.md` invariants.
2. **Review Criteria (>80% Confidence Gate)**:
   - Domain/application/infrastructure hexagonal boundary violations (`new-app/src/`).
   - Immutability, error handling, silent failure / swallowed exception checks, and plan-token/mutation safety invariants.
   - TypeScript strictness, React 19 hook/state correctness, accessibility, and SQL/API input validation.
3. **Output**:
   - Group findings by `CRITICAL`, `HIGH`, `MEDIUM`, `LOW` with `[file:line]` links, concrete failure scenarios, and minimal surgical fixes.
