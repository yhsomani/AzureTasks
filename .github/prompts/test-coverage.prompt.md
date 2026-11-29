---
agent: agent
description: Analyze Vitest test coverage gaps in new-app and author behavioral tests to reach 80%+
---

# ECC Test Coverage Workflow (`/test-coverage`)

Execute `.github/skills/tdd-workflow/SKILL.md`, `.github/skills/react-testing/SKILL.md`, and `.github/agents/tdd-guide.md`:

1. Respect `docs/README.md` phase-gate status before creating or editing test files under `new-app/tests/`.
2. Run `npm --prefix new-app run test:coverage` (or targeted `npx --prefix new-app vitest run <path> --coverage`).
3. Identify uncovered domain invariants, before-dispatch block cases, remote outcome/reconciliation states, security boundaries, and UI error/empty/loading states.
4. Write Arrange-Act-Assert behavioral tests targeting >=80% coverage across unit, integration, and E2E tiers.
