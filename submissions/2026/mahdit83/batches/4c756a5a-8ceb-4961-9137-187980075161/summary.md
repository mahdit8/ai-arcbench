# [Benchmark] T007 | all-architectures | claude-code/claude-opus-4-8 | 4c756a5a-8ceb-4961-9137-187980075161

## Experiment objective

Compare token consumption on the same frozen features across the selected architectures.

- **T007 v0.3.0** Expense editing and reversal. Prompt SHA-256 `cc70a3d4fa0a081816058f8cc1fc91ecc3c910f92e23edeb78d740282f2935bc`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript.

## Run configuration

Contributor mahdit83. Started 2026-12-02T06:14:54.172Z. Repetitions 1. Seed `fresh-20261202-150654`.
Agent claude-code. Requested model `claude-opus-4-8`. Isolation local-workspace.
TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.
- Runner `0.8.0`, agent `2.1.185`, evaluator `a937dd400d59a4b9381c90a5d8ff84a5877d25b7`, platform `darwin arm64 25.6.0 v22.23.5`, settings `1fca1b32aafce2a28b81485f25ceebfde0aa821d70b8089105a5503bbe70b3b8`.

## Attempts

| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write | Implementation tokens | Test tokens | Combined tokens | Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| dde49c3c-1c69-44f7-bfe1-1b057ebbf9e8 | T007 | vertical-slice | claude-code/2.1.185 | claude-opus-4-8 | 1 | 35 | 24512 | 371895 | 34863 | 431305 | 0 | 431305 | 306506 | 1.1546425 | passed | passed / passed | 0 | [Summary](../../dde49c3c-1c69-44f7-bfe1-1b057ebbf9e8/summary.md) · [Patch](../../dde49c3c-1c69-44f7-bfe1-1b057ebbf9e8/changes.patch) |
| e7578f9f-4cba-4d94-8d70-7736cd9c4cf3 | T007 | simple-monolith | claude-code/2.1.185 | claude-opus-4-8 | 1 | 29 | 16403 | 229897 | 25591 | 271920 | 0 | 271920 | 202213 | 0.7881685 | passed | passed / passed | 0 | [Summary](../../e7578f9f-4cba-4d94-8d70-7736cd9c4cf3/summary.md) · [Patch](../../e7578f9f-4cba-4d94-8d70-7736cd9c4cf3/changes.patch) |
| 712674b6-c010-44bf-91bd-f6fdf548baaf | T007 | modular-monolith | claude-code/2.1.185 | claude-opus-4-8 | 1 | 21 | 19941 | 166843 | 29296 | 216101 | 0 | 216101 | 239474 | 0.8821265000000001 | passed | passed / passed | 0 | [Summary](../../712674b6-c010-44bf-91bd-f6fdf548baaf/summary.md) · [Patch](../../712674b6-c010-44bf-91bd-f6fdf548baaf/changes.patch) |
| 4ae735a1-fc6a-4ad6-8900-fd6de5fa4dae | T007 | clean | claude-code/2.1.185 | claude-opus-4-8 | 1 | 29 | 18229 | 273208 | 28111 | 319577 | 0 | 319577 | 226164 | 0.880674 | passed | passed / passed | 0 | [Summary](../../4ae735a1-fc6a-4ad6-8900-fd6de5fa4dae/summary.md) · [Patch](../../4ae735a1-fc6a-4ad6-8900-fd6de5fa4dae/changes.patch) |
| 1093bd34-b69c-4400-ba34-9885d395eaf4 | T007 | hexagonal | claude-code/2.1.185 | claude-opus-4-8 | 1 | 45 | 16906 | 352590 | 25256 | 394797 | 0 | 394797 | 207126 | 0.8588199999999999 | passed | passed / passed | 0 | [Summary](../../1093bd34-b69c-4400-ba34-9885d395eaf4/summary.md) · [Patch](../../1093bd34-b69c-4400-ba34-9885d395eaf4/changes.patch) |
| 9cf5e99a-eaf1-475f-a80e-eac53db287d4 | T007 | layered | claude-code/2.1.185 | claude-opus-4-8 | 1 | 29 | 12064 | 219592 | 21681 | 253366 | 0 | 253366 | 168120 | 0.635466 | passed | passed / passed | 0 | [Summary](../../9cf5e99a-eaf1-475f-a80e-eac53db287d4/summary.md) · [Patch](../../9cf5e99a-eaf1-475f-a80e-eac53db287d4/changes.patch) |

## Matched totals

Planned 6. Recorded 6. Omitted 0. Not run 0.
Verification level community-submitted. N/A indicates unavailable telemetry.
- Absent from agent telemetry or unavailable for this outcome.
Implementation token statistics cover submitted passing runs with complete usage.
The independent evaluator uses zero model tokens when it runs. A sum is N/A if any constituent count is unavailable.
- T007 / clean / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 319577 (n=1, Q1 319577, Q3 319577). Wall ms median 226164 (Q1 226164, Q3 226164).
  - Test tokens median 0 (n=1). Combined tokens median 319577 (n=1).
  - Token sums · implementation 319577, tests 0, combined 319577.
- T007 / hexagonal / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 394797 (n=1, Q1 394797, Q3 394797). Wall ms median 207126 (Q1 207126, Q3 207126).
  - Test tokens median 0 (n=1). Combined tokens median 394797 (n=1).
  - Token sums · implementation 394797, tests 0, combined 394797.
- T007 / layered / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 253366 (n=1, Q1 253366, Q3 253366). Wall ms median 168120 (Q1 168120, Q3 168120).
  - Test tokens median 0 (n=1). Combined tokens median 253366 (n=1).
  - Token sums · implementation 253366, tests 0, combined 253366.
- T007 / modular-monolith / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 216101 (n=1, Q1 216101, Q3 216101). Wall ms median 239474 (Q1 239474, Q3 239474).
  - Test tokens median 0 (n=1). Combined tokens median 216101 (n=1).
  - Token sums · implementation 216101, tests 0, combined 216101.
- T007 / simple-monolith / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 271920 (n=1, Q1 271920, Q3 271920). Wall ms median 202213 (Q1 202213, Q3 202213).
  - Test tokens median 0 (n=1). Combined tokens median 271920 (n=1).
  - Token sums · implementation 271920, tests 0, combined 271920.
- T007 / vertical-slice / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 431305 (n=1, Q1 431305, Q3 431305). Wall ms median 306506 (Q1 306506, Q3 306506).
  - Test tokens median 0 (n=1). Combined tokens median 431305 (n=1).
  - Token sums · implementation 431305, tests 0, combined 431305.

## Reproduction

```sh
npm ci
npm run benchmark -- --agent claude-code --live --model claude-opus-4-8 --task T007 --task-version 0.3.0 --architecture all --repeat 1 --seed fresh-20261202-150654 --output .runs/reproduce-4c756a5a-8ceb-4961-9137-187980075161
```

Use the [Claude Code guide](../../../../../agents/claude-code/README.md) for setup and authentication.
Local mode separates workspace files and uses the participant’s host permissions.
Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.

## Contributor checklist

- [ ] Included all passing runs. Non-passing slots have no attached artifacts.
- [ ] Reviewed sanitized artifacts, patch scope and human assistance.
- [ ] Validated artifacts. Only submission paths changed.
- [ ] Used real participant telemetry for public evidence.
