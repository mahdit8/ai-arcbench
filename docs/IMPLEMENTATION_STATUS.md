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

## Remaining work

M3 starts with NOR-23, freezing versioned challenges and independent acceptance. NOR-24 adds the runner. M4–M5 cover community submissions and the controlled pilot.

## M3 — Frozen benchmark challenges

NOR-23 freezes T001, T007 and T015 against the verified M2 baseline. A trusted HTTP evaluator checks exact allocation, edit and reversal accounting, duplicate identity and concurrency, rejection behavior and restart persistence. The suite passed all seven acceptance cases against the isolated reference candidate. The baseline suite continued to pass for all six profiles.

### Runner and adapter

NOR-24 implements the offline runner, fresh scoped workspaces, deterministic scheduling, patch capture, isolated evaluation, failure records and versioned artifacts. The Claude Code adapter targets the locally inspected 2.1.330 CLI and its documented result schema. Docker is unavailable on this machine, so the container lane and live provider call are pending an approved preflight.

The 16 local tests passed. The offline matrix correctly rejected the unchanged baseline on all 18 task/profile pairs while all regression and architecture checks passed. Three positive reference runs passed. These 21 runs used no provider.

## M4 — Contributions and results

NOR-25 adds versioned schemas, strict artifact and Git-blob validation, scope-limited patch application and a read-only submission CI workflow. NOR-26 adds deterministic aggregated JSON, CSV, Markdown and README reporting. The checked-in results are empty because only synthetic runs exist. The complete 19-test local suite passed, along with local validation of three real offline-run artifact bundles and both workflow YAML files. Hosted GitHub Actions and Docker patch re-evaluation still need a deployed preflight.

## M5 — Controlled pilot preparation

NOR-27 has a frozen 54-attempt schedule, related-work notes, a separate documentation experiment design and a pilot analyzer. The local rehearsal recorded all 54 expected task rejections with passing regression, architecture and scope checks. The analyzer verified the full schedule, 18 task/profile cells, and five matched comparisons. The final local suite passed all 21 tests.

Live M5 data collection needs a Docker host preflight and explicit approval of the exact Claude model and USD spend. Hosted GitHub Actions, independently reproduced live data, findings and publication are pending.
