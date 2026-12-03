# [Benchmark] T015 | all-architectures | claude-code/claude-opus-4-8 | c4cdbe3c-1152-47d3-9c3c-f5d48fc1eb41

## Experiment objective

Compare token consumption on the same frozen features across the selected architectures.

- **T015 v0.3.0** Duplicate expense prevention. Prompt SHA-256 `ecbc3d03c2e76f9e32f9590db6f55a81189fb3351302c688df5cb2fe2e3dc222`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript.

## Run configuration

Contributor mahdit83. Started 2026-12-02T06:37:28.483Z. Repetitions 1. Seed `fresh-20261202-150654`.
Agent claude-code. Requested model `claude-opus-4-8`. Isolation local-workspace.
TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.
- Runner `0.8.0`, agent `2.1.185`, evaluator `a937dd400d59a4b9381c90a5d8ff84a5877d25b7`, platform `darwin arm64 25.6.0 v22.23.5`, settings `1fca1b32aafce2a28b81485f25ceebfde0aa821d70b8089105a5503bbe70b3b8`.

## Attempts

| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write | Implementation tokens | Test tokens | Combined tokens | Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| c8b27505-f782-4070-9de1-6e0a65b77861 | T015 | simple-monolith | claude-code/2.1.185 | claude-opus-4-8 | 1 | 11 | 2282 | 38463 | 6439 | 47195 | 0 | 47195 | 38741 | 0.1469215 | passed | passed / passed | 0 | [Summary](../../c8b27505-f782-4070-9de1-6e0a65b77861/summary.md) · [Patch](../../c8b27505-f782-4070-9de1-6e0a65b77861/changes.patch) |
| 1eec609e-ec12-44de-a2df-c7e20c7f1266 | T015 | hexagonal | claude-code/2.1.185 | claude-opus-4-8 | 1 | 9 | 2664 | 34204 | 8100 | 44977 | 0 | 44977 | 41721 | 0.17094199999999998 | passed | passed / passed | 0 | [Summary](../../1eec609e-ec12-44de-a2df-c7e20c7f1266/summary.md) · [Patch](../../1eec609e-ec12-44de-a2df-c7e20c7f1266/changes.patch) |
| cfc1cf3b-d8c9-4f19-8f39-57b14024e68c | T015 | modular-monolith | claude-code/2.1.185 | claude-opus-4-8 | 1 | 9 | 2491 | 32370 | 7968 | 42838 | 0 | 42838 | 41779 | 0.16438000000000003 | passed | passed / passed | 0 | [Summary](../../cfc1cf3b-d8c9-4f19-8f39-57b14024e68c/summary.md) · [Patch](../../cfc1cf3b-d8c9-4f19-8f39-57b14024e68c/changes.patch) |
| d160c19d-9359-4ac4-a474-6bb5eebba52b | T015 | vertical-slice | claude-code/2.1.185 | claude-opus-4-8 | 1 | 11 | 2957 | 38692 | 7681 | 49341 | 0 | 49341 | 45701 | 0.176331 | passed | passed / passed | 0 | [Summary](../../d160c19d-9359-4ac4-a474-6bb5eebba52b/summary.md) · [Patch](../../d160c19d-9359-4ac4-a474-6bb5eebba52b/changes.patch) |
| 28b1ed69-d0e5-4024-a0e0-634d53181b37 | T015 | layered | claude-code/2.1.185 | claude-opus-4-8 | 1 | 11 | 3073 | 45569 | 9281 | 57934 | 0 | 57934 | 45290 | 0.1986695 | passed | passed / passed | 0 | [Summary](../../28b1ed69-d0e5-4024-a0e0-634d53181b37/summary.md) · [Patch](../../28b1ed69-d0e5-4024-a0e0-634d53181b37/changes.patch) |
| b9e98c32-c3d8-43e5-9616-4ddfb6aaf4e7 | T015 | clean | claude-code/2.1.185 | claude-opus-4-8 | 1 | 13 | 4458 | 59271 | 11312 | 75054 | 0 | 75054 | 77648 | 0.2604655 | passed | passed / passed | 0 | [Summary](../../b9e98c32-c3d8-43e5-9616-4ddfb6aaf4e7/summary.md) · [Patch](../../b9e98c32-c3d8-43e5-9616-4ddfb6aaf4e7/changes.patch) |

## Matched totals

Planned 6. Recorded 6. Omitted 0. Not run 0.
Verification level community-submitted. N/A indicates unavailable telemetry.
- Absent from agent telemetry or unavailable for this outcome.
Implementation token statistics cover submitted passing runs with complete usage.
The independent evaluator uses zero model tokens when it runs. A sum is N/A if any constituent count is unavailable.
- T015 / clean / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 75054 (n=1, Q1 75054, Q3 75054). Wall ms median 77648 (Q1 77648, Q3 77648).
  - Test tokens median 0 (n=1). Combined tokens median 75054 (n=1).
  - Token sums · implementation 75054, tests 0, combined 75054.
- T015 / hexagonal / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 44977 (n=1, Q1 44977, Q3 44977). Wall ms median 41721 (Q1 41721, Q3 41721).
  - Test tokens median 0 (n=1). Combined tokens median 44977 (n=1).
  - Token sums · implementation 44977, tests 0, combined 44977.
- T015 / layered / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 57934 (n=1, Q1 57934, Q3 57934). Wall ms median 45290 (Q1 45290, Q3 45290).
  - Test tokens median 0 (n=1). Combined tokens median 57934 (n=1).
  - Token sums · implementation 57934, tests 0, combined 57934.
- T015 / modular-monolith / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 42838 (n=1, Q1 42838, Q3 42838). Wall ms median 41779 (Q1 41779, Q3 41779).
  - Test tokens median 0 (n=1). Combined tokens median 42838 (n=1).
  - Token sums · implementation 42838, tests 0, combined 42838.
- T015 / simple-monolith / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 47195 (n=1, Q1 47195, Q3 47195). Wall ms median 38741 (Q1 38741, Q3 38741).
  - Test tokens median 0 (n=1). Combined tokens median 47195 (n=1).
  - Token sums · implementation 47195, tests 0, combined 47195.
- T015 / vertical-slice / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 49341 (n=1, Q1 49341, Q3 49341). Wall ms median 45701 (Q1 45701, Q3 45701).
  - Test tokens median 0 (n=1). Combined tokens median 49341 (n=1).
  - Token sums · implementation 49341, tests 0, combined 49341.

## Reproduction

```sh
npm ci
npm run benchmark -- --agent claude-code --live --model claude-opus-4-8 --task T015 --task-version 0.3.0 --architecture all --repeat 1 --seed fresh-20261202-150654 --output .runs/reproduce-c4cdbe3c-1152-47d3-9c3c-f5d48fc1eb41
```

Use the [Claude Code guide](../../../../../agents/claude-code/README.md) for setup and authentication.
Local mode separates workspace files and uses the participant’s host permissions.
Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.

## Contributor checklist

- [ ] Included all passing runs. Non-passing slots have no attached artifacts.
- [ ] Reviewed sanitized artifacts, patch scope and human assistance.
- [ ] Validated artifacts. Only submission paths changed.
- [ ] Used real participant telemetry for public evidence.
