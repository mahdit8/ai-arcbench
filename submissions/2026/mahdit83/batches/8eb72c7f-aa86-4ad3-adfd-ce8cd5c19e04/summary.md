# [Benchmark] T001 | all-architectures | claude-code/claude-sonnet-4-6 | 8eb72c7f-aa86-4ad3-adfd-ce8cd5c19e04

## Experiment objective

Compare token consumption on the same frozen features across the selected architectures.

- **T001 v0.3.0** Percentage-based expense splits. Prompt SHA-256 `faee2a798575f03382023a4872de980ac0091189abb592b98225f15cd6543f6d`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript. Shared input SHA-256 `11e2188c78bf3fdc6fdac229fd32ffa3b54f7297885015fa47e8fb0d242ec813`.

## Run configuration

Contributor mahdit83. Started 2026-12-02T06:42:23.945Z. Repetitions 1. Seed `fresh-20261202-150654`.
Agent claude-code. Requested model `claude-sonnet-4-6`. Isolation local-workspace.
TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.
- Runner `0.8.0`, agent `2.1.185`, evaluator `a937dd400d59a4b9381c90a5d8ff84a5877d25b7`, platform `darwin arm64 25.6.0 v22.23.5`, settings `1fca1b32aafce2a28b81485f25ceebfde0aa821d70b8089105a5503bbe70b3b8`.

## Attempts

| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write | Implementation tokens | Test tokens | Combined tokens | Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| — | T001 | layered | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| 51b4835a-2c12-4d10-918e-3383e71bba23 | T001 | vertical-slice | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 9 | 6184 | 75797 | 13114 | 95104 | 0 | 95104 | 102417 | 0.19710209999999997 | passed | passed / passed | 0 | [Summary](../../51b4835a-2c12-4d10-918e-3383e71bba23/summary.md) · [Patch](../../51b4835a-2c12-4d10-918e-3383e71bba23/changes.patch) |
| a819f09e-be31-4169-b9cc-470fb009f482 | T001 | hexagonal | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 8 | 9026 | 66406 | 16057 | 91497 | 0 | 91497 | 138548 | 0.2545698 | passed | passed / passed | 0 | [Summary](../../a819f09e-be31-4169-b9cc-470fb009f482/summary.md) · [Patch](../../a819f09e-be31-4169-b9cc-470fb009f482/changes.patch) |
| 1d528d25-95c6-4338-96fd-3c10d72d811b | T001 | simple-monolith | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 7 | 5841 | 54150 | 13831 | 73829 | 0 | 73829 | 90094 | 0.189759 | passed | passed / passed | 0 | [Summary](../../1d528d25-95c6-4338-96fd-3c10d72d811b/summary.md) · [Patch](../../1d528d25-95c6-4338-96fd-3c10d72d811b/changes.patch) |
| eb80cc6c-fabd-4cba-b8fa-afeadd40e621 | T001 | modular-monolith | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 8 | 4902 | 61455 | 11548 | 77913 | 0 | 77913 | 76615 | 0.1641705 | passed | passed / passed | 0 | [Summary](../../eb80cc6c-fabd-4cba-b8fa-afeadd40e621/summary.md) · [Patch](../../eb80cc6c-fabd-4cba-b8fa-afeadd40e621/changes.patch) |
| 415729c3-238a-4e01-bc45-9718142dab9c | T001 | clean | claude-code/2.1.185 | claude-sonnet-4-6 | 1 | 7 | 5342 | 51744 | 12321 | 69414 | 0 | 69414 | 83423 | 0.17249219999999998 | passed | passed / passed | 0 | [Summary](../../415729c3-238a-4e01-bc45-9718142dab9c/summary.md) · [Patch](../../415729c3-238a-4e01-bc45-9718142dab9c/changes.patch) |

## Matched totals

Planned 6. Recorded 5. Omitted 1. Not run 0.
Verification level community-submitted. N/A indicates unavailable telemetry.
- Absent from agent telemetry or unavailable for this outcome.
Implementation token statistics cover submitted passing runs with complete usage.
The independent evaluator uses zero model tokens when it runs. A sum is N/A if any constituent count is unavailable.
- T001 / clean / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 69414 (n=1, Q1 69414, Q3 69414). Wall ms median 83423 (Q1 83423, Q3 83423).
  - Test tokens median 0 (n=1). Combined tokens median 69414 (n=1).
  - Token sums · implementation 69414, tests 0, combined 69414.
- T001 / hexagonal / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 91497 (n=1, Q1 91497, Q3 91497). Wall ms median 138548 (Q1 138548, Q3 138548).
  - Test tokens median 0 (n=1). Combined tokens median 91497 (n=1).
  - Token sums · implementation 91497, tests 0, combined 91497.
- T001 / modular-monolith / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 77913 (n=1, Q1 77913, Q3 77913). Wall ms median 76615 (Q1 76615, Q3 76615).
  - Test tokens median 0 (n=1). Combined tokens median 77913 (n=1).
  - Token sums · implementation 77913, tests 0, combined 77913.
- T001 / simple-monolith / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 73829 (n=1, Q1 73829, Q3 73829). Wall ms median 90094 (Q1 90094, Q3 90094).
  - Test tokens median 0 (n=1). Combined tokens median 73829 (n=1).
  - Token sums · implementation 73829, tests 0, combined 73829.
- T001 / vertical-slice / claude-code / claude-sonnet-4-6 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 95104 (n=1, Q1 95104, Q3 95104). Wall ms median 102417 (Q1 102417, Q3 102417).
  - Test tokens median 0 (n=1). Combined tokens median 95104 (n=1).
  - Token sums · implementation 95104, tests 0, combined 95104.

## Reproduction

```sh
npm ci
npm run benchmark -- --agent claude-code --live --model claude-sonnet-4-6 --task T001 --task-version 0.3.0 --architecture all --repeat 1 --seed fresh-20261202-150654 --output .runs/reproduce-8eb72c7f-aa86-4ad3-adfd-ce8cd5c19e04
```

Use the [Claude Code guide](../../../../../agents/claude-code/README.md) for setup and authentication.
Local mode separates workspace files and uses the participant’s host permissions.
Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.

## Contributor checklist

- [ ] Included all passing runs. Non-passing slots have no attached artifacts.
- [ ] Reviewed sanitized artifacts, patch scope and human assistance.
- [ ] Validated artifacts. Only submission paths changed.
- [ ] Used real participant telemetry for public evidence.
