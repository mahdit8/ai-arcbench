# [Benchmark] T001 | all-architectures | claude-code/claude-opus-4-8 | a8ba727f-03c4-4450-8f5c-649940b1301c

## Experiment objective

Compare token consumption on the same frozen features across the selected architectures.

- **T001 v0.1.0** Percentage-based expense splits. Prompt SHA-256 `ec534b574baf761caa5eac597fed24c49f1447b54315106dd2d48d17ca886986`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript.

## Run configuration

Contributor mahdit83. Started 2026-11-30T02:41:56.017Z. Repetitions 1. Seed `t001-opus-run1`.
Agent claude-code. Requested model `claude-opus-4-8`. Isolation local-workspace.
TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.
- Runner `0.4.0`, agent `2.1.185`, evaluator `120dc8ac966e4a1e4a2917073d3e690a72933352`, platform `darwin arm64 25.6.0 v22.23.5`, settings `29fb4f4d406518f51cffa08069495d9d7d7a18d73fa633c4642d8ae50464a1b7`.

## Attempts

| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write | Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| e3cca54b-e06a-459b-ab7f-69b99bdaa97a | T001 | hexagonal | claude-code/2.1.185 | claude-opus-4-8 | 1 | 35 | 12366 | 226372 | 20235 | 154040 | 0.630431 | passed | passed / passed | 0 | [Summary](../../e3cca54b-e06a-459b-ab7f-69b99bdaa97a/summary.md) · [Patch](../../e3cca54b-e06a-459b-ab7f-69b99bdaa97a/changes.patch) |
| 3ffe0177-0bc7-44e5-8b83-c4c405993e64 | T001 | simple-monolith | claude-code/2.1.185 | claude-opus-4-8 | 1 | 17 | 5631 | 76715 | 10722 | 70588 | 0.29203250000000003 | evaluation failed | skipped / skipped | 0 | [Summary](../../3ffe0177-0bc7-44e5-8b83-c4c405993e64/summary.md) · [Patch](../../3ffe0177-0bc7-44e5-8b83-c4c405993e64/changes.patch) |
| 33278e96-7db9-419b-b8a9-b9c10ddb6081 | T001 | vertical-slice | claude-code/2.1.185 | claude-opus-4-8 | 1 | 27 | 7236 | 123235 | 14290 | 91284 | 0.3911475 | evaluation failed | skipped / skipped | 0 | [Summary](../../33278e96-7db9-419b-b8a9-b9c10ddb6081/summary.md) · [Patch](../../33278e96-7db9-419b-b8a9-b9c10ddb6081/changes.patch) |
| 23ba7e60-fe50-4677-aa6b-6bb3251678a5 | T001 | layered | claude-code/2.1.185 | claude-opus-4-8 | 1 | 23 | 6870 | 101883 | 12983 | 85048 | 0.35823150000000004 | evaluation failed | skipped / skipped | 0 | [Summary](../../23ba7e60-fe50-4677-aa6b-6bb3251678a5/summary.md) · [Patch](../../23ba7e60-fe50-4677-aa6b-6bb3251678a5/changes.patch) |
| 6e76a01e-b1d6-41a1-af60-f7a391d1673f | T001 | modular-monolith | claude-code/2.1.185 | claude-opus-4-8 | 1 | 21 | 5419 | 82773 | 10103 | 70232 | 0.28359149999999994 | evaluation failed | skipped / skipped | 0 | [Summary](../../6e76a01e-b1d6-41a1-af60-f7a391d1673f/summary.md) · [Patch](../../6e76a01e-b1d6-41a1-af60-f7a391d1673f/changes.patch) |
| b5f3cfea-e811-4341-85df-9c619c388bc8 | T001 | clean | claude-code/2.1.185 | claude-opus-4-8 | 1 | 25 | 6798 | 112612 | 13786 | 88158 | 0.36983600000000005 | evaluation failed | skipped / skipped | 0 | [Summary](../../b5f3cfea-e811-4341-85df-9c619c388bc8/summary.md) · [Patch](../../b5f3cfea-e811-4341-85df-9c619c388bc8/changes.patch) |

## Matched totals

Planned 6. Recorded 6. Not run 0.
Verification level community-submitted. N/A indicates unavailable telemetry.
- Absent from agent telemetry or unavailable for this outcome.
- T001 / clean / claude-code / claude-opus-4-8. n=1, passed=0, failed=1, timeouts=0. Tokens median 133221 (Q1 133221, Q3 133221). Wall ms median 88158 (Q1 88158, Q3 88158).
- T001 / hexagonal / claude-code / claude-opus-4-8. n=1, passed=1, failed=0, timeouts=0. Tokens median 259008 (Q1 259008, Q3 259008). Wall ms median 154040 (Q1 154040, Q3 154040).
- T001 / layered / claude-code / claude-opus-4-8. n=1, passed=0, failed=1, timeouts=0. Tokens median 121759 (Q1 121759, Q3 121759). Wall ms median 85048 (Q1 85048, Q3 85048).
- T001 / modular-monolith / claude-code / claude-opus-4-8. n=1, passed=0, failed=1, timeouts=0. Tokens median 98316 (Q1 98316, Q3 98316). Wall ms median 70232 (Q1 70232, Q3 70232).
- T001 / simple-monolith / claude-code / claude-opus-4-8. n=1, passed=0, failed=1, timeouts=0. Tokens median 93085 (Q1 93085, Q3 93085). Wall ms median 70588 (Q1 70588, Q3 70588).
- T001 / vertical-slice / claude-code / claude-opus-4-8. n=1, passed=0, failed=1, timeouts=0. Tokens median 144788 (Q1 144788, Q3 144788). Wall ms median 91284 (Q1 91284, Q3 91284).

## Reproduction

```sh
npm ci
npm run benchmark -- --agent claude-code --live --model claude-opus-4-8 --task T001 --architecture all --repeat 1 --seed t001-opus-run1 --output .runs/reproduce-a8ba727f-03c4-4450-8f5c-649940b1301c
```

Use the [Claude Code guide](../../../../../agents/claude-code/README.md) for setup and authentication.
Local mode separates workspace files and uses the participant’s host permissions. Container mode uses distinct isolation and requires matching images.
Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.

## Contributor checklist

- [ ] Included all attempts and declared any unattempted slots.
- [ ] Reviewed sanitized artifacts, patch scope and human assistance.
- [ ] Validated artifacts. Only submission paths changed.
- [ ] Used real participant telemetry for public evidence.
