# [Benchmark] T015 | all-architectures | claude-code/claude-sonnet-4-6 | 7958d0f9-8dac-4ea8-a9b2-75e270aa7f14

## Experiment objective

Compare token consumption on the same frozen features across the selected architectures.

- **T015 v0.3.0** Duplicate expense prevention. Prompt SHA-256 `ecbc3d03c2e76f9e32f9590db6f55a81189fb3351302c688df5cb2fe2e3dc222`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript.

## Run configuration

Contributor mahdit83. Started 2026-12-02T07:14:44.898Z. Repetitions 1. Seed `fresh-20261202-150654`.
Agent claude-code. Requested model `claude-sonnet-4-6`. Isolation local-workspace.
TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.
- Runner `0.8.0`, agent `2.1.185`, evaluator `a937dd400d59a4b9381c90a5d8ff84a5877d25b7`, platform `darwin arm64 25.6.0 v22.23.5`, settings `1fca1b32aafce2a28b81485f25ceebfde0aa821d70b8089105a5503bbe70b3b8`.

## Attempts

| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write | Implementation tokens | Test tokens | Combined tokens | Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| 2f149443-bd6d-4496-890b-f660634df5d6 | T015 | simple-monolith | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 6 | 4224 | 37198 | 8460 | 49888 | 0 | 49888 | 72343 | 0.1279104 | passed | passed / passed | 0 | [Summary](../../2f149443-bd6d-4496-890b-f660634df5d6/summary.md) · [Patch](../../2f149443-bd6d-4496-890b-f660634df5d6/changes.patch) |
| e9a1c152-53f5-4de2-844b-f67bddc51f39 | T015 | hexagonal | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 9 | 5951 | 79963 | 13689 | 99612 | 0 | 99612 | 114046 | 0.1980279 | passed | passed / passed | 0 | [Summary](../../e9a1c152-53f5-4de2-844b-f67bddc51f39/summary.md) · [Patch](../../e9a1c152-53f5-4de2-844b-f67bddc51f39/changes.patch) |
| 736689eb-891b-43ef-8243-8c71b56b0a79 | T015 | modular-monolith | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 7 | 3582 | 47235 | 8534 | 59358 | 0 | 59358 | 71540 | 0.1217385 | passed | passed / passed | 0 | [Summary](../../736689eb-891b-43ef-8243-8c71b56b0a79/summary.md) · [Patch](../../736689eb-891b-43ef-8243-8c71b56b0a79/changes.patch) |
| — | T015 | vertical-slice | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | layered | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | clean | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |

## Matched totals

Planned 6. Recorded 3. Omitted 3. Not run 0.
Verification level community-submitted. N/A indicates unavailable telemetry.
- Absent from agent telemetry or unavailable for this outcome.
Implementation token statistics cover submitted passing runs with complete usage.
The independent evaluator uses zero model tokens when it runs. A sum is N/A if any constituent count is unavailable.
- T015 / hexagonal / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 99612 (n=1, Q1 99612, Q3 99612). Wall ms median 114046 (Q1 114046, Q3 114046).
  - Test tokens median 0 (n=1). Combined tokens median 99612 (n=1).
  - Token sums · implementation 99612, tests 0, combined 99612.
- T015 / modular-monolith / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 59358 (n=1, Q1 59358, Q3 59358). Wall ms median 71540 (Q1 71540, Q3 71540).
  - Test tokens median 0 (n=1). Combined tokens median 59358 (n=1).
  - Token sums · implementation 59358, tests 0, combined 59358.
- T015 / simple-monolith / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 49888 (n=1, Q1 49888, Q3 49888). Wall ms median 72343 (Q1 72343, Q3 72343).
  - Test tokens median 0 (n=1). Combined tokens median 49888 (n=1).
  - Token sums · implementation 49888, tests 0, combined 49888.

## Reproduction

```sh
npm ci
npm run benchmark -- --agent claude-code --live --model claude-sonnet-4-6 --task T015 --task-version 0.3.0 --architecture all --repeat 1 --seed fresh-20261202-150654 --output .runs/reproduce-7958d0f9-8dac-4ea8-a9b2-75e270aa7f14
```

Use the [Claude Code guide](../../../../../agents/claude-code/README.md) for setup and authentication.
Local mode separates workspace files and uses the participant’s host permissions.
Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.

## Contributor checklist

- [ ] Included all passing runs. Non-passing slots have no attached artifacts.
- [ ] Reviewed sanitized artifacts, patch scope and human assistance.
- [ ] Validated artifacts. Only submission paths changed.
- [ ] Used real participant telemetry for public evidence.
