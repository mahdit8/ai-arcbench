# [Benchmark] T001 | all-architectures | claude-code/claude-sonnet-4-6 | 35b21a88-a756-4c1b-aed8-ff02d1db20dd

## Experiment objective

Compare token consumption on the same frozen features across the selected architectures.

- **T001 v0.1.0** Percentage-based expense splits. Prompt SHA-256 `ec534b574baf761caa5eac597fed24c49f1447b54315106dd2d48d17ca886986`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript.

## Run configuration

Contributor mahdit83. Started 2026-11-30T02:11:23.430Z. Repetitions 1. Seed `t001-sonnet-run2`.
Agent claude-code. Requested model `claude-sonnet-4-6`. Isolation local-workspace.
TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.
- Runner `0.4.0`, agent `2.1.185`, evaluator `120dc8ac966e4a1e4a2917073d3e690a72933352`, platform `darwin arm64 25.6.0 v22.23.5`, settings `29fb4f4d406518f51cffa08069495d9d7d7a18d73fa633c4642d8ae50464a1b7`.

## Attempts

| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write | Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| 0d3b347a-b3e8-4d29-9ffe-b0b1e0aaf73e | T001 | vertical-slice | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 9 | 7863 | 78417 | 14028 | 120856 | 0.2280471 | evaluation failed | skipped / skipped | 0 | [Summary](../../0d3b347a-b3e8-4d29-9ffe-b0b1e0aaf73e/summary.md) · [Patch](../../0d3b347a-b3e8-4d29-9ffe-b0b1e0aaf73e/changes.patch) |
| cdcfa74d-95af-48e3-8dce-1f0694cd7b3c | T001 | clean | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 8 | 5840 | 67917 | 13079 | 206757 | 0.18885510000000003 | evaluation failed | skipped / skipped | 0 | [Summary](../../cdcfa74d-95af-48e3-8dce-1f0694cd7b3c/summary.md) · [Patch](../../cdcfa74d-95af-48e3-8dce-1f0694cd7b3c/changes.patch) |
| ad9b3ca5-30ad-4bff-b694-14730ead73dc | T001 | simple-monolith | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | N/A | N/A | N/A | N/A | 1102805 | N/A | timeout | failed / passed | 0 | [Summary](../../ad9b3ca5-30ad-4bff-b694-14730ead73dc/summary.md) · [Patch](../../ad9b3ca5-30ad-4bff-b694-14730ead73dc/changes.patch) |
| 9085c964-fdcb-4d0f-bfb2-2cf5a992689b | T001 | layered | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 9 | 7716 | 79988 | 15389 | 117314 | 0.23447939999999998 | evaluation failed | skipped / skipped | 0 | [Summary](../../9085c964-fdcb-4d0f-bfb2-2cf5a992689b/summary.md) · [Patch](../../9085c964-fdcb-4d0f-bfb2-2cf5a992689b/changes.patch) |
| 00b627ae-2be2-48a7-8ddc-bbfd15cd0b2d | T001 | modular-monolith | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 9 | 7960 | 80163 | 14583 | 121415 | 0.2333559 | evaluation failed | skipped / skipped | 0 | [Summary](../../00b627ae-2be2-48a7-8ddc-bbfd15cd0b2d/summary.md) · [Patch](../../00b627ae-2be2-48a7-8ddc-bbfd15cd0b2d/changes.patch) |
| da65c587-d361-422d-b838-bb253d06e39a | T001 | hexagonal | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 9 | 7563 | 85258 | 14712 | 111846 | 0.2297034 | evaluation failed | skipped / skipped | 0 | [Summary](../../da65c587-d361-422d-b838-bb253d06e39a/summary.md) · [Patch](../../da65c587-d361-422d-b838-bb253d06e39a/changes.patch) |

## Matched totals

Planned 6. Recorded 6. Not run 0.
Verification level community-submitted. N/A indicates unavailable telemetry.
- Absent from agent telemetry or unavailable for this outcome.
- T001 / clean / claude-code / claude-sonnet-4-6. n=1, passed=0, failed=1, timeouts=0. Tokens median 86844 (Q1 86844, Q3 86844). Wall ms median 206757 (Q1 206757, Q3 206757).
- T001 / hexagonal / claude-code / claude-sonnet-4-6. n=1, passed=0, failed=1, timeouts=0. Tokens median 107542 (Q1 107542, Q3 107542). Wall ms median 111846 (Q1 111846, Q3 111846).
- T001 / layered / claude-code / claude-sonnet-4-6. n=1, passed=0, failed=1, timeouts=0. Tokens median 103102 (Q1 103102, Q3 103102). Wall ms median 117314 (Q1 117314, Q3 117314).
- T001 / modular-monolith / claude-code / claude-sonnet-4-6. n=1, passed=0, failed=1, timeouts=0. Tokens median 102715 (Q1 102715, Q3 102715). Wall ms median 121415 (Q1 121415, Q3 121415).
- T001 / simple-monolith / claude-code / claude-sonnet-4-6. n=1, passed=0, failed=1, timeouts=1. Tokens median N/A (Q1 N/A, Q3 N/A). Wall ms median 1102805 (Q1 1102805, Q3 1102805).
- T001 / vertical-slice / claude-code / claude-sonnet-4-6. n=1, passed=0, failed=1, timeouts=0. Tokens median 100317 (Q1 100317, Q3 100317). Wall ms median 120856 (Q1 120856, Q3 120856).

## Reproduction

```sh
npm ci
npm run benchmark -- --agent claude-code --live --model claude-sonnet-4-6 --task T001 --architecture all --repeat 1 --seed t001-sonnet-run2 --output .runs/reproduce-35b21a88-a756-4c1b-aed8-ff02d1db20dd
```

Use the [Claude Code guide](../../../../../agents/claude-code/README.md) for setup and authentication.
Local mode separates workspace files and uses the participant’s host permissions. Container mode uses distinct isolation and requires matching images.
Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.

## Contributor checklist

- [ ] Included all attempts and declared any unattempted slots.
- [ ] Reviewed sanitized artifacts, patch scope and human assistance.
- [ ] Validated artifacts. Only submission paths changed.
- [ ] Used real participant telemetry for public evidence.
