# [Benchmark] T001 | all-architectures | claude-code/claude-opus-4-8 | 997a7c88-3bcf-4589-a5dc-5905cdc2664a

## Experiment objective

Compare token consumption on the same frozen features across the selected architectures.

- **T001 v0.3.0** Percentage-based expense splits. Prompt SHA-256 `faee2a798575f03382023a4872de980ac0091189abb592b98225f15cd6543f6d`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript. Shared input SHA-256 `11e2188c78bf3fdc6fdac229fd32ffa3b54f7297885015fa47e8fb0d242ec813`.

## Run configuration

Contributor mahdit83. Started 2026-12-02T06:06:59.767Z. Repetitions 1. Seed `fresh-20261202-150654`.
Agent claude-code. Requested model `claude-opus-4-8`. Isolation local-workspace.
TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.
- Runner `0.8.0`, agent `2.1.185`, evaluator `a937dd400d59a4b9381c90a5d8ff84a5877d25b7`, platform `darwin arm64 25.6.0 v22.23.5`, settings `1fca1b32aafce2a28b81485f25ceebfde0aa821d70b8089105a5503bbe70b3b8`.

## Attempts

| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write | Implementation tokens | Test tokens | Combined tokens | Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| 3f6c7639-4225-48e5-8dbc-531b6275cf29 | T001 | layered | claude-code/2.1.185 | claude-opus-4-8 | 1 | 11 | 6425 | 52194 | 12048 | 70678 | 0 | 70678 | 76285 | 0.314057 | passed | passed / passed | 0 | [Summary](../../3f6c7639-4225-48e5-8dbc-531b6275cf29/summary.md) · [Patch](../../3f6c7639-4225-48e5-8dbc-531b6275cf29/changes.patch) |
| 5d4bc693-f7cc-4ee0-84ad-3d80507f3b6d | T001 | vertical-slice | claude-code/2.1.185 | claude-opus-4-8 | 1 | 23 | 7105 | 119370 | 14119 | 140617 | 0 | 140617 | 93239 | 0.38541499999999995 | passed | passed / passed | 0 | [Summary](../../5d4bc693-f7cc-4ee0-84ad-3d80507f3b6d/summary.md) · [Patch](../../5d4bc693-f7cc-4ee0-84ad-3d80507f3b6d/changes.patch) |
| e0dcaab9-424c-4b70-98e1-c698824c3415 | T001 | hexagonal | claude-code/2.1.185 | claude-opus-4-8 | 1 | 21 | 7632 | 126087 | 13995 | 147735 | 0 | 147735 | 100337 | 0.4006985 | passed | passed / passed | 0 | [Summary](../../e0dcaab9-424c-4b70-98e1-c698824c3415/summary.md) · [Patch](../../e0dcaab9-424c-4b70-98e1-c698824c3415/changes.patch) |
| 98b3e0be-cb9a-4d0a-8dab-e54038a0f00f | T001 | simple-monolith | claude-code/2.1.185 | claude-opus-4-8 | 1 | 11 | 3823 | 42481 | 8305 | 54620 | 0 | 54620 | 50594 | 0.2067205 | passed | passed / passed | 0 | [Summary](../../98b3e0be-cb9a-4d0a-8dab-e54038a0f00f/summary.md) · [Patch](../../98b3e0be-cb9a-4d0a-8dab-e54038a0f00f/changes.patch) |
| 3dc31762-b3b4-489b-b87b-98ff1fdd84e6 | T001 | modular-monolith | claude-code/2.1.185 | claude-opus-4-8 | 1 | 13 | 5497 | 53984 | 9937 | 69431 | 0 | 69431 | 66653 | 0.270652 | passed | passed / passed | 0 | [Summary](../../3dc31762-b3b4-489b-b87b-98ff1fdd84e6/summary.md) · [Patch](../../3dc31762-b3b4-489b-b87b-98ff1fdd84e6/changes.patch) |
| 482d3660-9588-4ec6-bdcb-5deb4175d18d | T001 | clean | claude-code/2.1.185 | claude-opus-4-8 | 1 | 11 | 6676 | 45891 | 12090 | 64668 | 0 | 64668 | 82294 | 0.3176005 | passed | passed / passed | 0 | [Summary](../../482d3660-9588-4ec6-bdcb-5deb4175d18d/summary.md) · [Patch](../../482d3660-9588-4ec6-bdcb-5deb4175d18d/changes.patch) |

## Matched totals

Planned 6. Recorded 6. Omitted 0. Not run 0.
Verification level community-submitted. N/A indicates unavailable telemetry.
- Absent from agent telemetry or unavailable for this outcome.
Implementation token statistics cover submitted passing runs with complete usage.
The independent evaluator uses zero model tokens when it runs. A sum is N/A if any constituent count is unavailable.
- T001 / clean / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 64668 (n=1, Q1 64668, Q3 64668). Wall ms median 82294 (Q1 82294, Q3 82294).
  - Test tokens median 0 (n=1). Combined tokens median 64668 (n=1).
  - Token sums · implementation 64668, tests 0, combined 64668.
- T001 / hexagonal / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 147735 (n=1, Q1 147735, Q3 147735). Wall ms median 100337 (Q1 100337, Q3 100337).
  - Test tokens median 0 (n=1). Combined tokens median 147735 (n=1).
  - Token sums · implementation 147735, tests 0, combined 147735.
- T001 / layered / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 70678 (n=1, Q1 70678, Q3 70678). Wall ms median 76285 (Q1 76285, Q3 76285).
  - Test tokens median 0 (n=1). Combined tokens median 70678 (n=1).
  - Token sums · implementation 70678, tests 0, combined 70678.
- T001 / modular-monolith / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 69431 (n=1, Q1 69431, Q3 69431). Wall ms median 66653 (Q1 66653, Q3 66653).
  - Test tokens median 0 (n=1). Combined tokens median 69431 (n=1).
  - Token sums · implementation 69431, tests 0, combined 69431.
- T001 / simple-monolith / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 54620 (n=1, Q1 54620, Q3 54620). Wall ms median 50594 (Q1 50594, Q3 50594).
  - Test tokens median 0 (n=1). Combined tokens median 54620 (n=1).
  - Token sums · implementation 54620, tests 0, combined 54620.
- T001 / vertical-slice / claude-code / claude-opus-4-8 / permission mode acceptEdits. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 140617 (n=1, Q1 140617, Q3 140617). Wall ms median 93239 (Q1 93239, Q3 93239).
  - Test tokens median 0 (n=1). Combined tokens median 140617 (n=1).
  - Token sums · implementation 140617, tests 0, combined 140617.

## Reproduction

```sh
npm ci
npm run benchmark -- --agent claude-code --live --model claude-opus-4-8 --task T001 --task-version 0.3.0 --architecture all --repeat 1 --seed fresh-20261202-150654 --output .runs/reproduce-997a7c88-3bcf-4589-a5dc-5905cdc2664a
```

Use the [Claude Code guide](../../../../../agents/claude-code/README.md) for setup and authentication.
Local mode separates workspace files and uses the participant’s host permissions.
Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.

## Contributor checklist

- [ ] Included all passing runs. Non-passing slots have no attached artifacts.
- [ ] Reviewed sanitized artifacts, patch scope and human assistance.
- [ ] Validated artifacts. Only submission paths changed.
- [ ] Used real participant telemetry for public evidence.
