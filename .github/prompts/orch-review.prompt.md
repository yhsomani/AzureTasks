---
agent: agent
description: Run ECC parallel multi-reviewer + adversarial skeptic verification on a diff (orch-review)
---

# ECC Orchestrated Adversarial Diff Review (`/orch-review`)

Execute the orchestrated Phase-5 review workflow modeled on `.tools/ecc/workflows/orch-review.workflow.js` and `.github/skills/santa-method/SKILL.md`:

1. Inspect `git diff` (staged, working tree, or against base branch).
2. Dispatch up to 3 specialized read-only reviewers in parallel:
   - General `code-reviewer` (`.github/agents/code-reviewer.md`)
   - Stack reviewer (`typescript-reviewer` / `react-reviewer` / `database-reviewer`)
   - Conditional `security-reviewer` when auth, credentials, SQL, filesystem, network, or middleware paths are touched.
3. Deduplicate findings by `[file:line]` evidence key.
4. For every `CRITICAL` or `HIGH` finding, spawn an independent skeptic verification pass against live source code (`REFUTE_MIN_CONFIDENCE = 0.8` — uncertain blockers remain blocking).
