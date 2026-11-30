# Scripts and Workflow Reference

| Field | Value |
|---|---|
| Document status | Descriptive reference to the checked-out implementation |
| Reviewed | 2026-11-29 |
| Authority | Non-normative; `SSOT.md` defines target behavior and `CURRENT_STATE_AUDIT.md` records observed gaps |

This guide inventories the application commands and project-owned utility scripts, including their working directory and side effects. It does not authorize access to live Azure DevOps, staging environments, or application state.

## 1. Working directory and startup

The repository root has no `package.json`. The sole app package, lockfile, TypeScript/Vite configuration, and `node_modules` belong to [`new-app/`](../new-app/). Run app commands there:

```bash
cd new-app
npm ci
npm run build
npm start
```

From the repository root, npm can also be given the package prefix:

```bash
npm --prefix new-app run build
npm --prefix new-app start
```

The CI workflow targets Node.js 22. `npm start` runs `node dist/index.js`; `dist/` is ignored and is created by `npm run build`, so starting a fresh checkout without building first fails with `MODULE_NOT_FOUND`. The build removes `dist/`, compiles TypeScript, copies the static public files, and runs Vite to place the React assets under `dist/presentation/web/public/`. `npm run dev` starts `tsx watch src/index.ts`; it is not a Vite dev-server command. Runtime-relative paths such as `certs/`, `data/`, and static assets also assume the app package is the working directory.

## 2. Local `.env` credentials

Per the project's local-run instruction, use credentials already configured in `new-app/.env` for commands that support it. This does not settle the longer-term credential-custody decision in `SSOT.md` (DEC-002). Never read token values into documentation or reports, print them, commit `.env`, or send them to external services other than the intended authorized provider.

- The app entry point calls `dotenv.config()`, so `npm run dev` and `npm start` load `new-app/.env` when run from `new-app/`.
- The Azure export npm commands pass `--env-file=.env` to Node directly.
- The standalone schema, identity, work-item, and staging preflight npm wrappers do not load dotenv; their scripts read `process.env`. If values are stored only in `.env`, run the script through Node's env-file option from `new-app/`:

```bash
node --env-file=.env scripts/verify-azure-schema.mjs
node --env-file=.env scripts/verify-azure-identities.mjs
node --env-file=.env scripts/verify-azure-workitems.mjs
node --env-file=.env scripts/staging-readonly-verify.mjs
```

These are authenticated read/preflight operations, not task-write tests. Do not run them against a tenant or staging environment without authorization. The `.env` file is ignored by Git and must remain local.

## 3. Package command catalog

All commands below are declared in [`new-app/package.json`](../new-app/package.json).

### Runtime, build, and code quality

| Command | Purpose | Notes |
|---|---|---|
| `npm run dev` | Run the TypeScript entry point with `tsx watch` | Watches the server entry; does not launch Vite. |
| `npm run build` | Compile the backend and bundle the web UI | Clears `dist/` before generating output. |
| `npm start` | Run the compiled app | Requires a successful build first. Defaults to the `serve` UI mode. |
| `npm run typecheck` | Typecheck app source | Runs `tsc --noEmit`. |
| `npm run typecheck:tests` | Typecheck test files | Uses `tsconfig.test.json`. |
| `npm run lint` | Lint TypeScript/TSX under `src/` and `tests/` | Fails on warnings. |
| `npm run format` | Format TypeScript source | Targets `src/**/*.ts`; it does not format TSX, scripts, tests, or Markdown. |

### Test commands

> **Blocked default state (GAP-058–061):** the commands below describe the package interface, not authorization to run it. Default unit/E2E/browser suites can read ignored/private state or use normal app state. Only fixture-isolated commands admitted by an approved command manifest are safe release evidence.

| Command | Purpose | Scope |
|---|---|---|
| `npm test` | Run the privacy-safe Vitest suite | Uses synthetic/temp state; excludes `tests/e2e/` and the explicit `tests/state/` profile. |
| `npm run test:coverage` | Run the privacy-safe suite with coverage | Uses the configured V8 coverage provider. |
| `npm run test:adversarial` | Run adversarial tests | Targets `tests/adversarial/`; still uses fixtures and the isolated app/test settings. |
| `npm run test:state` | Run operator-state snapshot tests | Explicit opt-in only; may inspect configured local analytics/database state. Do not run in clean CI or without authorization. |
| `npm run test:e2e` | Run tiered E2E suite | Legacy tier runner; not part of default CI until every tier proves complete fixture isolation. |
| `npm run test:playwright` | Run isolated browser tests | Builds from reviewed source, starts an acceptance-style server in a temporary CWD/state directory, fixes a dedicated port, and forbids server reuse. |
| `npm run test:watch` | Start Vitest watch mode | Interactive development command. |

### Local database and state commands

| Command | Purpose | Effect and safety boundary |
|---|---|---|
| `npm run verify:db` | Inspect the local Azure telemetry SQLite database | Opens the database read-only and checks integrity, expected table/index counts, and query timings. Uses `AZURE_DATA_DB`, an optional path argument, or `azure-data.db` under the app working directory. Fixed record-count and timing thresholds are snapshot-specific. |
| `npm run test:db` | Test the database verifier | Runs the script's Node test suite; it is not a live Azure check. |
| `npm run state:backup -- --state-dir <dir> --backup-dir <new-dir> --offline-confirm` | Back up supported file-based application state | Stop the app first. Includes `people.json`, `.task-journal.json`, and matching journal archives when present; excludes databases and credentials. Refuses an existing backup directory and checks for an execution lock. |
| `npm run state:verify -- --backup-dir <dir>` | Check a state backup | Validates the manifest, allowed filenames, file lengths, hashes, and JSON. Does not restore files. |
| `npm run state:restore -- --state-dir <new-or-empty-dir> --backup-dir <dir> --offline-confirm` | Restore supported state files | Local filesystem write. The destination must be new or empty; it will not overwrite existing state. Provide fresh credentials separately. |

The `--offline-confirm` option is an operator assertion, not a process lock or proof that the app is stopped. These state commands do not back up or restore `data/workops.db`.

### Read-only Azure and staging preflights

| Command | Purpose | Remote behavior |
|---|---|---|
| `npm run verify:schema:readonly` | Compare configured work-item fields/states with the selected Azure process | Authenticated GET requests; does not prove field permissions or successful writes. |
| `npm run test:schema` | Test schema inspection logic | Local Node test suite. |
| `npm run verify:identities:readonly` | Resolve a bounded configured roster to exact active Azure identities | Authenticated identity reads; avoid display-name matching. The report intentionally omits names, email addresses, PATs, and identity GUIDs. Does not prove project assignability. |
| `npm run test:identities` | Test identity selection and inspection | Local Node test suite. |
| `npm run verify:workitems:readonly` | Observe configured work-item title-series coverage since `RELEASE_FROM_DATE` | Uses read-only WIQL query POSTs and GETs. It has member/item bounds and does not create, patch, close, or repair work items. A POST here is a read query, not a mutation. |
| `npm run test:workitems` | Test the read-only work-item preflight | Local Node test suite. |
| `npm run verify:staging:readonly` | Probe an authenticated staging deployment | Requires `RELEASE_BASE_URL` and `API_AUTH_TOKEN`; requires HTTPS except explicitly enabled localhost. Reads health, readiness, config, and journal. It also sends a hostile-origin POST to a deliberately nonexistent API route to test the origin guard; it does not invoke a task mutation. |

These preflights require approved credential handling and an explicitly authorized target. A successful preflight is limited evidence: it does not certify tenant permissions, production readiness, or live write behavior.

### Azure export and local read-model commands

| Command | Purpose | Side effects |
|---|---|---|
| `npm run azure:export` | Export dashboard-oriented Azure DevOps data | Authenticated remote reads and local SQLite output, default `azure-data.db`. Uses `.env` through Node's `--env-file` and defaults to the two project names embedded in the script. |
| `npm run azure:export:full` | Export the broader configured dataset | Same remote-read/local-database effects; includes additional categories such as revisions, comments, relations, and test results. |
| `npm run azure:export:forensic` | Export the broadest configured dataset | Same effects; can retrieve a large, sensitive dataset. Confirm scope and output path before running. |
| `npm run azure:export:smoke` | Run the dashboard export with small item/child limits | Still contacts Azure DevOps and writes local database output; it is not an offline test. |
| `npm run azure:verify` | Verify the local export database | Read-only integrity, export metadata, normalized-table, foreign-key, view, and required-project checks. Defaults to `azure-data.db`. |
| `npm run azure:normalize` | Rebuild normalized tables from export datasets | Mutates the local SQLite database. Back up the database before running; defaults to `azure-data.db`. |
| `npm run test:azure-export` | Test export argument and transformation behavior | Runs `scripts/azure-export/exporter.test.mjs` using Node's test runner. |

Export modes, bounds, and output can be configured through the arguments/environment handled by [`azure-export/config.mjs`](../new-app/scripts/azure-export/config.mjs). The exporter stages a SQLite database and publishes the completed output file; treat the resulting database as sensitive operational data.

## 4. Standalone utility scripts

These scripts are tracked under `new-app/scripts/` but do not have their own npm package command:

| Script | Purpose | Side effects |
|---|---|---|
| `node scripts/benchmark-read-coordination.mjs` | Compare synthetic concurrent reads with/without `ReadCoordinator` | Local synthetic workload only; the result is not a live Azure performance claim. |
| `node scripts/apply-azure-db-indexes.mjs [database-path]` | Create telemetry indexes and update SQLite planner statistics | Mutates the selected local database and enables WAL mode. Defaults to `azure-data.db`. |
| `node scripts/rebuild-preview.mjs` | Start an isolated, read-only preview server | Creates temporary local config/state, clears integration credentials in that process, and starts on `PORT` or `3193`; shutdown removes the temporary directory. |
| `bash scripts/pre-commit-env-check.sh` | Basic staged-file secret warning/block check | Must be installed manually as a Git hook. It blocks a staged root `.env` and warns on a narrow pattern; it is not a complete secret scanner. |
| `node scripts/azure-export/verify-db.mjs [database-path]` | Verify an export DB | Local read-only inspection; defaults to `azure-data.db`. Also exposed as `npm run azure:verify`. |
| `node scripts/azure-export/normalize-db.mjs [database-path]` | Normalize an export DB in place | Local SQLite write; defaults to `azure-data.db`. Also exposed as `npm run azure:normalize`. |

The remaining modules under `scripts/azure-export/` provide argument parsing, error classification, schema, normalization, and staged SQLite writing for the exporter; they are not independent command-line entry points.

## 5. CI, release, and deployment files

- The repository-level [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) is the workflow discoverable by GitHub for this repository. It sets `working-directory: new-app`, uses Node.js 22, and runs dependency audits, app typecheck/lint/tests, E2E/browser suites, build, and an HTTP shell/access smoke check. This audit did not execute the workflow or claim it passed.
- [`new-app/.github/workflows/ci.yml`](../new-app/.github/workflows/ci.yml) and [`new-app/.github/workflows/release.yml`](../new-app/.github/workflows/release.yml) are nested below the repository's workflow discovery directory. They are tracked files but are not active GitHub Actions workflows while `AzureTasks` is the repository root. The nested CI file also has no `working-directory` setting; moving it to the root without adjustment would run npm at the wrong directory.
- [`new-app/Dockerfile`](../new-app/Dockerfile) expects the app directory as its build context. Helm assets are under [`new-app/chart/`](../new-app/chart/). Their hosted/network exposure defaults and the proposed deployment profile are discussed in [`CURRENT_STATE_AUDIT.md`](./CURRENT_STATE_AUDIT.md) and require the open deployment decision; this reference does not authorize deployment.

## 6. Safe-use checklist

1. Check the command's side-effect column before running it; `readonly` in a name does not mean it is offline.
2. Keep credentials in the ignored local `.env` only for commands that support this project convention; never paste values into documentation, reports, or issue comments. DEC-002 remains open for the target credential-storage design.
3. Use exact output/database paths and verify which local database a command will read or mutate.
4. Back up supported state before restore/normalization/index operations; stop the app for state backup/restore.
5. Do not use any command to exercise task creation, closure, or other Azure writes without the required product/security approvals and isolated test setup.
6. Refer to [`VALIDATION_AND_READINESS.md`](./VALIDATION_AND_READINESS.md) for the implementation approval gate and [`CURRENT_STATE_AUDIT.md`](./CURRENT_STATE_AUDIT.md) for limits on what these checks prove.

## 7. Root AI-agent environment scripts (`scripts/ai-env/` — ECC + EGM + Gravitas)

Unlike application scripts in `new-app/`, the 3-repository AI-agent tooling wrappers under [`scripts/ai-env/`](../scripts/ai-env/) run from the **repository root** (`AzureTasks/`). Each shell wrapper automatically prepends `/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin` (and `~/.nvm/versions/node/<latest>/bin` when present) for macOS non-login shells. They target developer-environment assets, but some commands perform network/package/AI-state mutations and `verify-integration.mjs` can remove `new-app/.gravitas`; do not treat the wrapper family as no-impact on the repository. See [`./ai-agent-environment/README.md`](./ai-agent-environment/README.md), [`./ai-agent-environment/GRAVITAS_INTEGRATION_GUIDE.md`](./ai-agent-environment/GRAVITAS_INTEGRATION_GUIDE.md), and [`./ai-agent-environment/UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md`](./ai-agent-environment/UNIFIED_WORKFLOWS_AND_TROUBLESHOOTING.md).

| Command (run from repository root) | Purpose | Side-effect boundary |
|---|---|---|
| `./scripts/ai-env/bootstrap.sh [--refresh-egm] [--refresh-gravitas]` | Hydrate ECC, AgentShield, Google EGM, and Gravitas runtimes | Network, package install, Python venv, and `rm -rf`/copy operations under `.tools/`, `.egm/`, and `.gravitas-core/`; creates `.tools/memory-vault/` and `docs/egm-artifacts/`. ECC/EGM/Gravitas pins are declared, but AgentShield is installed by floating package name rather than the documented `v1.6.0` pin. Never treat this as read-only or auto-run it from another audit command. |
| `./scripts/ai-env/gravitas <subcommand> [args]` | Run the Gravitas `v4.0.0` Python CLI | The wrapper creates/chmods `.tools/gravitas-anchors/` for every invocation. `context` writes `.gravitas/repo-index.json`; validators/session commands can write `.gravitas/`. Classify each subcommand before use; do not label the wrapper or `context` universally read-only. |
| `./scripts/ai-env/ecc <subcommand> [args]` | Run the ECC lifecycle CLI (`doctor`, `repair`, `list-installed`, `catalog`, `consult`, `memory`, `security-ioc-scan`, `uninstall`, etc.) | Read-only for `doctor`, `list-installed`, `plan`, `catalog`, `consult`, and `security-ioc-scan`; mutates ECC-managed `.github/` / `.claude/` files on `repair` / `install` / `uninstall`, or `.ecc-memory/` on `memory` write subcommands. Bootstraps `.tools/` if absent. |
| `./scripts/ai-env/ecc-install [args]` | Apply or preview (`--dry-run`) selective ECC install manifests (`ecc-copilot-install.json`, `ecc-claude-install.json`) or `--skills` | Writes ECC-managed agent/skill/command/rule/hook files in `.github/` or `.claude/` unless `--dry-run` is passed. Zero impact on `new-app/`. |
| `./scripts/ai-env/ecc-memory-mcp` | Start the local stdio MCP server (`ecc-memory`) configured in `.vscode/mcp.json` and `.mcp.json` | Creates/uses gitignored `.ecc-memory/` (`ECC_MEMORY_PROJECT_ROOT` + `ECC_MEMORY_HARNESS`) for local project memories and cross-harness handoffs; rejects credential-shaped inputs. |
| `./scripts/ai-env/ecc-plan-canvas [args]` | Launch or inspect the local ECC interactive implementation-plan canvas helper | Local developer-tooling process backed by `.tools/ecc/scripts/plan-canvas.js`; zero impact on `new-app/`. |
| `./scripts/ai-env/ecc-ui-canvas [args]` | Launch or inspect the local ECC UI design/layout canvas helper | Local developer-tooling process backed by `.tools/ecc/scripts/ui-canvas.js`; zero impact on `new-app/`. |
| `./scripts/ai-env/ecc-control-pane [args]` | Run the local ECC operator control pane | Local developer-tooling process backed by `.tools/ecc/scripts/control-pane.js`; zero impact on `new-app/`. |
| `./scripts/ai-env/agentshield <subcommand> [args]` | Scan AI-agent configs, hooks, skills, and MCP definitions with `ecc-agentshield` (e.g., `scan`) | Read-only configuration security analysis (hydrates `.tools/agentshield/` via `bootstrap.sh` on first run if absent); zero impact on `new-app/`. |
| `node scripts/ai-env/verify-integration.mjs` | Inspect and exercise the 3-repository AI environment | **Not non-destructive.** It creates temporary state, executes Gravitas context (which writes `.gravitas/`), starts MCP, and force-removes `new-app/.gravitas`. It also directly smoke-tests a hook script without proving that `.claude/settings.json` registers hooks. Run only in a disposable copy and after explicit cleanup-path approval. |
