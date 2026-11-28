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

## Remaining work

M2 (NOR-22) adds Clean, Hexagonal, Vertical Slice and Modular Monolith, then verifies six-way parity. M3–M5 cover benchmark challenges and runner, community submissions, and the controlled pilot.
