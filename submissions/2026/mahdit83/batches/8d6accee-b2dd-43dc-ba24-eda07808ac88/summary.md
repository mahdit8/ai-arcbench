# [Benchmark] T007 | all-architectures | claude-code/claude-sonnet-4-6 | 8d6accee-b2dd-43dc-ba24-eda07808ac88

## Experiment objective

Compare token consumption on the same frozen features across the selected architectures.

- **T007 v0.3.0** Expense editing and reversal. Prompt SHA-256 `cc70a3d4fa0a081816058f8cc1fc91ecc3c910f92e23edeb78d740282f2935bc`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript.

## Run configuration

Contributor mahdit83. Started 2026-12-02T06:52:04.069Z. Repetitions 1. Seed `fresh-20261202-150654`.
Agent claude-code. Requested model `claude-sonnet-4-6`. Isolation local-workspace.
TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.
- Runner `0.8.0`, agent `2.1.185`, evaluator `a937dd400d59a4b9381c90a5d8ff84a5877d25b7`, platform `darwin arm64 25.6.0 v22.23.5`, settings `1fca1b32aafce2a28b81485f25ceebfde0aa821d70b8089105a5503bbe70b3b8`.

## Attempts

| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write | Implementation tokens | Test tokens | Combined tokens | Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| fdc04449-e725-4665-8a6e-2d51435301c7 | T007 | vertical-slice | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 15 | 17198 | 238126 | 25280 | 280619 | 0 | 280619 | 262807 | 0.4841928 | passed | passed / passed | 0 | [Summary](../../fdc04449-e725-4665-8a6e-2d51435301c7/summary.md) · [Patch](../../fdc04449-e725-4665-8a6e-2d51435301c7/changes.patch) |
| bcd3b421-c8bc-44e6-a104-21fee08cd67c | T007 | simple-monolith | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 8 | 10970 | 80043 | 20056 | 111077 | 0 | 111077 | 153281 | 0.31198289999999995 | passed | passed / passed | 0 | [Summary](../../bcd3b421-c8bc-44e6-a104-21fee08cd67c/summary.md) · [Patch](../../bcd3b421-c8bc-44e6-a104-21fee08cd67c/changes.patch) |
| 290028ba-86e8-43c3-92d5-5300336e384c | T007 | modular-monolith | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 13 | 16008 | 170684 | 24379 | 211084 | 0 | 211084 | 253879 | 0.44069819999999993 | passed | passed / passed | 0 | [Summary](../../290028ba-86e8-43c3-92d5-5300336e384c/summary.md) · [Patch](../../290028ba-86e8-43c3-92d5-5300336e384c/changes.patch) |
| 17480e46-5ee6-4ca3-b30c-1096983a2512 | T007 | clean | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 16 | 16566 | 260476 | 26973 | 304031 | 0 | 304031 | 247674 | 0.49157880000000004 | passed | passed / passed | 0 | [Summary](../../17480e46-5ee6-4ca3-b30c-1096983a2512/summary.md) · [Patch](../../17480e46-5ee6-4ca3-b30c-1096983a2512/changes.patch) |
| 447a9142-a49b-4bb3-b9f2-98d38b6185f7 | T007 | hexagonal | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 17 | 16458 | 293598 | 26586 | 336659 | 0 | 336659 | 261515 | 0.4975763999999999 | passed | passed / passed | 0 | [Summary](../../447a9142-a49b-4bb3-b9f2-98d38b6185f7/summary.md) · [Patch](../../447a9142-a49b-4bb3-b9f2-98d38b6185f7/changes.patch) |
| 2413aa39-0c13-4107-938a-c7a4e7d13be7 | T007 | layered | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 14 | 11523 | 193734 | 21292 | 226563 | 0 | 226563 | 176861 | 0.36183420000000005 | passed | passed / passed | 0 | [Summary](../../2413aa39-0c13-4107-938a-c7a4e7d13be7/summary.md) · [Patch](../../2413aa39-0c13-4107-938a-c7a4e7d13be7/changes.patch) |

## Matched totals

Planned 6. Recorded 6. Omitted 0. Not run 0.
Verification level community-submitted. N/A indicates unavailable telemetry.
- Absent from agent telemetry or unavailable for this outcome.
Implementation token statistics cover submitted passing runs with complete usage.
The independent evaluator uses zero model tokens when it runs. A sum is N/A if any constituent count is unavailable.
- T007 / clean / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 304031 (n=1, Q1 304031, Q3 304031). Wall ms median 247674 (Q1 247674, Q3 247674).
  - Test tokens median 0 (n=1). Combined tokens median 304031 (n=1).
  - Token sums · implementation 304031, tests 0, combined 304031.
- T007 / hexagonal / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 336659 (n=1, Q1 336659, Q3 336659). Wall ms median 261515 (Q1 261515, Q3 261515).
  - Test tokens median 0 (n=1). Combined tokens median 336659 (n=1).
  - Token sums · implementation 336659, tests 0, combined 336659.
- T007 / layered / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 226563 (n=1, Q1 226563, Q3 226563). Wall ms median 176861 (Q1 176861, Q3 176861).
  - Test tokens median 0 (n=1). Combined tokens median 226563 (n=1).
  - Token sums · implementation 226563, tests 0, combined 226563.
- T007 / modular-monolith / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 211084 (n=1, Q1 211084, Q3 211084). Wall ms median 253879 (Q1 253879, Q3 253879).
  - Test tokens median 0 (n=1). Combined tokens median 211084 (n=1).
  - Token sums · implementation 211084, tests 0, combined 211084.
- T007 / simple-monolith / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 111077 (n=1, Q1 111077, Q3 111077). Wall ms median 153281 (Q1 153281, Q3 153281).
  - Test tokens median 0 (n=1). Combined tokens median 111077 (n=1).
  - Token sums · implementation 111077, tests 0, combined 111077.
- T007 / vertical-slice / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 280619 (n=1, Q1 280619, Q3 280619). Wall ms median 262807 (Q1 262807, Q3 262807).
  - Test tokens median 0 (n=1). Combined tokens median 280619 (n=1).
  - Token sums · implementation 280619, tests 0, combined 280619.

## Reproduction

```sh
npm ci
npm run benchmark -- --agent claude-code --live --model claude-sonnet-4-6 --task T007 --task-version 0.3.0 --architecture all --repeat 1 --seed fresh-20261202-150654 --output .runs/reproduce-8d6accee-b2dd-43dc-ba24-eda07808ac88
```

Use the [Claude Code guide](../../../../../agents/claude-code/README.md) for setup and authentication.
Local mode separates workspace files and uses the participant’s host permissions.
Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.

## Contributor checklist

- [ ] Included all passing runs. Non-passing slots have no attached artifacts.
- [ ] Reviewed sanitized artifacts, patch scope and human assistance.
- [ ] Validated artifacts. Only submission paths changed.
- [ ] Used real participant telemetry for public evidence.
