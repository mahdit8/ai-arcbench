# Implementation status

## M1 — Working SplitBill foundation

Completed locally on 2026-11-28. Linear tracks the work in NOR-19, NOR-20 and NOR-21.

- Root npm workspace with Node 22.23.5, TypeScript 5.9.3 and a dependency lockfile.
- OpenAPI 3.1 contract, business rules, architecture profiles and canonical project specification.
- Independent Simple Monolith and Layered backends with separate, atomically replaced JSON snapshots. Both use Node's native HTTP server and start with the same synthetic demo data.
- A shared browser UI with architecture selection, health, group and member management, equal-split expense recording, balances, settlements and demo reset. The UI uses native browser APIs and a same-origin loopback proxy.

## Verification

- `npm ci --offline` installed from the project lockfile and local npm cache.
- `npm run check` passed strict TypeScript checking.
- `npm test` passed the same black-box HTTP suite for both backends. It covers valid writes, concurrent member creation, error responses, stable remainder allocation, balance conservation, settlement validation, restart persistence and demo reset.
- `npm start` launched all three services. In the browser, the tested flow created an expense and a settlement, created a group and added a member, then switched to the layered backend and confirmed the group was isolated to the monolith. Ctrl-C stopped all three listeners.

## M2 — Six architecture parity

Completed locally. NOR-22 adds Clean, Hexagonal, Vertical Slice and Modular Monolith. All six run together behind the shared UI and use independent persistence. The OpenAPI operations and financial rules are unchanged.

The 13 local tests cover six black-box contract runs, six static dependency checks and one startup check. The startup check hits the shared web server and all six proxied health endpoints, writes a group to one backend, verifies isolation, and confirms all seven listeners stop. The static checks cover relative import and re-export declarations, sibling implementation isolation, the Layered controller/service/persistence direction, Clean and Hexagonal inner boundaries, and Modular Monolith public module interfaces. They do not enforce all profile conventions or inspect runtime imports.

| Profile | TypeScript files | Nonblank lines | Decision points |
| --- | ---: | ---: | ---: |
| Simple Monolith | 1 | 122 | 26 |
| Layered | 4 | 184 | 30 |
| Clean | 5 | 185 | 17 |
| Hexagonal | 6 | 193 | 18 |
| Vertical Slice | 8 | 192 | 20 |
| Modular Monolith | 7 | 225 | 23 |

Counts cover TypeScript within each backend directory, excluding shared tooling and tests. The decision-point count uses TypeScript AST nodes for branches, loops, case clauses, catches and conditional expressions. It excludes short-circuit operators and serves as a simple complexity measure.

## M3 — Frozen benchmark challenges

NOR-23 freezes T001, T007 and T015 against the verified M2 baseline. A trusted HTTP evaluator checks exact allocation, edit and reversal accounting, duplicate identity and concurrency, rejection behavior and restart persistence. The suite passed all seven acceptance cases against the isolated reference candidate. The baseline suite continued to pass for all six profiles.

### Runner and adapter

NOR-24 implements fresh target workspaces, deterministic scheduling, patch capture, independent evaluation, failure records, and versioned token artifacts. The participant selects an adapter and model at run time. The model-backed Claude Code adapter defaults to the installed CLI and its existing sign-in. An offline executable fixture verifies the local invocation and parser. Live provider behavior remains unverified by project tests.

Final framework verification passed `npm run check` and all 22 local tests, including the fake CLI and isolation metadata checks. The offline matrix produced the expected 18 acceptance rejections with passing baseline, architecture and scope checks, plus three passing reference attempts. All 21 artifacts validated and the results table stayed empty.

### Codex CLI compatibility

The Codex adapter supports current CLI versions that use an explicit workspace-write sandbox and versions that advertise `--full-auto`. It starts sessions in ArcBench's temporary source directories, where Git metadata lives separately, and uses ephemeral sessions when supported. TypeScript checks and all 28 tests passed. A signed-in Codex CLI 0.176.0-alpha.10 probe created a file in a scratch workspace and returned usage events.

### Shared contributor workflow

Claude Code, Codex and Gemini CLI use the same matrix and submission commands. Generated results PRs refer contributors to the selected adapter's setup guide. The validator accepts reports with the previous setup wording. The Codex telemetry parser records reported cache writes and counts each input category once. The 28-test suite covered Codex PR preparation and validation with legacy report wording, and submission validation passed for 32 existing runs.

## M4 — Contributions and results

NOR-25 adds versioned schemas, strict artifact and Git-blob validation, scope-limited patch application and a read-only submission CI workflow. NOR-26 adds deterministic aggregated JSON, CSV, Markdown and README reporting. The checked-in results are empty because only synthetic runs exist. The complete 19-test local suite passed, along with local validation of three real offline-run artifact bundles and both workflow YAML files. Hosted Actions checks submitted patches without executing them. Local evaluation is limited to the participant’s own or trusted code.

### Benchmark PR protocol (NOR-28)

The runner can save one local batch index and a full report from the scheduled attempts. Saved run artifacts include test counts, file and line counts, isolation limits, explicit missing metrics and the captured patch. Local batches preserve unsuccessful attempts. Submission preparation validates run references and manifest hashes and creates one reviewable PR payload. Large PR bodies link the full attempt table. Accepted results have deterministic aggregate and per-run indexes.

The local suite passed 23 tests. The repeated two-architecture fixture produced four attempts with two reference successes, two baseline failures and unavailable model metrics. The six-architecture matrix produced 18 expected feature rejections. All 22 artifacts and their reports validated. A temporary Git fixture verified preparation and validation against a prospective PR's Git blobs, including reference, digest, scope and synthetic-data rejections. Both public indexes remained empty.

Live provider behavior and hosted GitHub were outside this offline verification. Manual sessions are separate from the automatic submission path.

### Local-only runner and Claude permissions

Claude Code uses its own permissions. The runner records the CLI version, reported permission mode and denial count. Since the first live smoke run (CLI 2.1.330, Haiku 5.5) showed headless print mode denying every edit, the adapter passes `--permission-mode acceptEdits`. Edits inside the fresh workspace are auto-accepted; shell commands stay unavailable because the tool list excludes Bash. An offline CLI fixture modeled version 2.1.185, all 23 tests passed, and the six-architecture offline batch validated. An existing local batch remained valid. The submission validator checks patches as data.

### Prompt revision and architecture comparison

Task prompt version 0.2.0 clarified inputs and edge cases for T001, T007 and T015 and became the default at that release. Version 0.1.0 remained selectable. Both versions use the original baseline and acceptance checks. Run and batch validation checks that the revision and prompt digest match. The primary report statistic is median implementation tokens from all attempts with complete usage. Pass counts appear alongside usage.

TypeScript checks and all 23 tests passed, including a failed attempt with recorded tokens and rejection of a mixed-version batch. The offline matrix validated 18 attempts across the six architectures. The reference fixture passed all three tasks under each prompt revision. A previously validated local batch also passed.

### T001 shared contract input (0.3.0)

Version 0.3.0 supplies the optional `Expense.percentages` declaration identically in the shared contract copy for all six T001 workspaces. The runner adds it before measuring agent changes and records its digest. Submission validation reconstructs the same workspace and rejects an incorrect digest. All three prompts name the writable backend directory explicitly. The pinned application, allowed paths and acceptance criteria remain unchanged. Scope failures now print the offending paths locally when available.

`npm run check` and all 24 software tests passed. A mock-only matrix validated 18 runs across the six profiles. All 18 passed the scope, baseline and architecture checks. Three monolith attempts with the reference patch passed feature acceptance. The other 15 used the unchanged baseline and were rejected by feature acceptance as expected. Two additional T001 reference attempts passed and validated on versions 0.1.0 and 0.2.0. No model was called. The live pass rate for 0.3.0 remains unmeasured.

### Development and public result retention

The runner prints results in the terminal by default and removes each temporary workspace. `--output` explicitly saves local diagnostics. The trusted `benchmark/released-task-versions.json` list is empty during development. Opening a version enables preparation, validation and reporting of passing real runs on that version. A prepared batch keeps scheduled slots and omits the IDs, patches and telemetry of failed runs. The current submissions and generated reports are clear of prerelease trials.

`npm run check` and all 24 software tests passed. An 18-attempt offline matrix printed 18 outcomes and created no default result directory. An explicitly saved two-attempt fixture validated locally. Simulated submissions verified that a closed version is blocked and that failed artifacts stay local when a release is open. Both official result indexes remained empty.

### Agent handoff

The README checklist is the entry point for project reviews from coding agents. `AGENTS.md` and `CLAUDE.md` direct agents there. The exact checklist passed TypeScript and all 24 ordinary tests, validated the empty submission tree, and verified the expected outcomes for all 18 baseline attempts and all three reference passes. Regeneration confirmed empty official result indexes.

## M5 — Future owner-led experiments

NOR-27 has a frozen 54-attempt schedule, related-work notes, a separate documentation experiment design and a pilot analyzer. The local rehearsal recorded all 54 expected task rejections with passing regression, architecture and scope checks. The analyzer verified the full schedule, 18 task/profile cells, and five matched comparisons. The final local suite passed all 21 tests.

The owner will run real experiments later. Implementation verification uses regular software tests and deterministic offline fixtures. The results table is empty until real submissions are accepted.

### First live run with three Claude models (2026-12-01)

With `acceptEdits`, Claude Code 2.1.330 ran T001, T007 and T015 (version 0.3.0) on all six architectures with Haiku 5.5, Sonnet 5.5 and Opus 5.5. That's one attempt per cell, seed `full-2026-12-01`. All 54 attempts passed scope, acceptance, baseline and architecture checks, and the three local batches validated. Version 0.3.0 is unreleased, so these stay local diagnostics and are not official results.

Implementation tokens (thousands), summed over the three tasks:

| Architecture | Haiku 5.5 | Sonnet 5.5 | Opus 5.5 |
| --- | ---: | ---: | ---: |
| simple-monolith | 267 | 122 | 265 |
| layered | 361 | 203 | 273 |
| clean | 517 | 233 | 268 |
| hexagonal | 548 | 213 | 373 |
| vertical-slice | 543 | 158 | 380 |
| modular-monolith | 606 | 224 | 315 |

Simple monolith was cheapest for all three models. T007 (expense editing) cost the most on every architecture. With one attempt per cell, these are indicative only; official comparisons need repeats on a released version.
