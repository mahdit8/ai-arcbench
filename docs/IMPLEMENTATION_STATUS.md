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

NOR-24 implements fresh target workspaces, deterministic scheduling, patch capture, independent evaluation, failure records, and versioned token artifacts. The participant selects an adapter and model at run time. The model-backed Claude Code adapter defaults to the installed CLI and its existing sign-in. An offline executable fixture verifies the local invocation and parser. Live provider behavior and the optional container lane are unverified.

Final framework verification passed `npm run check` and all 22 local tests, including the fake CLI and isolation metadata checks. The offline matrix produced the expected 18 acceptance rejections with passing baseline, architecture and scope checks, plus three passing reference attempts. All 21 artifacts validated and the results table stayed empty.

## M4 — Contributions and results

NOR-25 adds versioned schemas, strict artifact and Git-blob validation, scope-limited patch application and a read-only submission CI workflow. NOR-26 adds deterministic aggregated JSON, CSV, Markdown and README reporting. The checked-in results are empty because only synthetic runs exist. The complete 19-test local suite passed, along with local validation of three real offline-run artifact bundles and both workflow YAML files. Hosted Actions and container patch re-evaluation are available as optional deployment checks. Local workspace mode does not change how untrusted patches are handled.

### Benchmark PR protocol (NOR-28)

The runner creates one batch index, full report and PR title/body from the scheduled attempts. Run artifacts include test counts, file and line counts, isolation limits, explicit missing metrics and the captured patch. Batch preparation validates run references and manifest hashes, preserves unsuccessful attempts and creates one reviewable PR payload. Large PR bodies link the full attempt table. Accepted results have deterministic aggregate and per-run indexes.

The local suite passed 23 tests. The repeated two-architecture fixture produced four attempts with two reference successes, two baseline failures and unavailable model metrics. The six-architecture matrix produced 18 expected feature rejections. All 22 artifacts and their reports validated. A temporary Git fixture verified preparation and validation against a prospective PR's Git blobs, including reference, digest, scope and synthetic-data rejections. Both public indexes remained empty.

Live provider behavior, hosted GitHub and the optional container execution path were outside this offline verification. Manual sessions are separate from the automatic submission path.

## M5 — Future owner-led experiments

NOR-27 has a frozen 54-attempt schedule, related-work notes, a separate documentation experiment design and a pilot analyzer. The local rehearsal recorded all 54 expected task rejections with passing regression, architecture and scope checks. The analyzer verified the full schedule, 18 task/profile cells, and five matched comparisons. The final local suite passed all 21 tests.

The owner will run real experiments later. Implementation verification uses regular software tests and deterministic offline fixtures. The results table is empty until real submissions are accepted.

## First live run (2026-11-30)

The first model-backed experiment ran T001 across all six architectures on an owner machine (Node 22.23.5, Claude Code CLI 2.1.185, claude.ai first-party sign-in, local-workspace isolation). It produced the first non-synthetic submission and a populated results table.

### Environment fixes required before a live run

- **Adapter vs. current CLI.** The CLI 2.1.185 removed `--permission-prompts`, which `agents/claude-code/adapter.ts` sent and required. Dropped the flag and relaxed the preflight to check `--permission-mode` instead. Every other adapter flag (`--safe-mode`, `--print`, `--output-format stream-json`, `--setting-sources`, `--strict-mcp-config`, `--no-session-persistence`, `--tools`, `--allowedTools`, `--model`) is supported unchanged.
- **Baseline commit must be present.** The runner builds each workspace from the task's pinned `baselineCommit` via `git archive`; a shallow clone makes this fail as a silent `runner_error`. A full clone (or `git fetch --unshallow`) is required.
- **Single-model telemetry.** The CLI invokes a background Haiku helper, so `modelsObserved` returned two models and `exactModel` failed every run. Setting `ANTHROPIC_SMALL_FAST_MODEL` to the requested model id collapses telemetry to one model. Pass exact ids (`claude-opus-4-8`, `claude-sonnet-4-6`), not aliases.

A one-line diagnostic was added to the runner to log out-of-scope paths on a scope failure.

### Commands and results

```
ANTHROPIC_SMALL_FAST_MODEL=claude-opus-4-8 npm run benchmark -- --agent claude-code --live \
  --model claude-opus-4-8 --task T001 --architecture all --repeat 1 \
  --seed t001-opus-run1 --output .runs/t001-opus-run1
npm run submissions -- --batch .runs/t001-opus-run1/.batches/<id> --prepare mahdit83
npm run results
```

Opus 4.8, one repetition per architecture. One attempt passed all four gates: **hexagonal** (259,008 tokens, $0.63, 18 turns). The other five completed but failed the **scope** gate — each edited the shared `specification/contract.ts` in addition to its in-scope backend file, which `allowedChanges` forbids. The reference patch implements T001 inside the backend alone, so staying in scope is achievable. A separate Sonnet 4.6 batch (single-model telemetry, `.runs/t001-sonnet-run2`) failed scope on all six for the same reason, with one 900 s timeout. The submission validator accepted all six Opus runs; `npm run results` wrote the first non-empty `results/` and README table from `submissions/2026/mahdit83/`.

### Caveats and remaining work

- One repetition per cell: high variance, not a claim-grade result. Repeat at least three times before drawing conclusions.
- Scope failures short-circuit before acceptance, so the token totals of failed runs measure rejected work, not matched same-task effort. Only the hexagonal pass reflects a completed, accepted implementation.
- Provider telemetry is self-reported. Live authentication and provider responses remain unverified by the project.
- Not yet published: the batch is prepared and committed locally only; pushing a fork and opening a submission PR is a separate, owner-authorized step. The Sonnet batch is not yet added to `submissions/`.
