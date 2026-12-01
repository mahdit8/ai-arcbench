# [Benchmark] T001 | all-architectures | claude-code/claude-haiku-4-5-20251001 | 52b1c7b2-dd42-4f68-aca0-014102a75746

## Experiment objective

Compare token consumption on the same frozen features across the selected architectures.

- **T001 v0.1.0** Percentage-based expense splits. Prompt SHA-256 `ec534b574baf761caa5eac597fed24c49f1447b54315106dd2d48d17ca886986`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript.

## Run configuration

Contributor mahdit83. Started 2026-11-30T06:33:40.345Z. Repetitions 1. Seed `t001-haiku-run1`.
Agent claude-code. Requested model `claude-haiku-4-5-20251001`. Isolation local-workspace.
TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.
- Runner `0.4.0`, agent `2.1.185`, evaluator `97b6141d3288c67f740a8d60968a58185b893859`, platform `darwin arm64 25.6.0 v22.23.5`, settings `29fb4f4d406518f51cffa08069495d9d7d7a18d73fa633c4642d8ae50464a1b7`.

## Attempts

| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write | Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| e25eb870-8e68-4720-b60f-a7282086a22f | T001 | modular-monolith | claude-code/2.1.185 | claude-haiku-4-5-20251001 | 1 | 97 | 7465 | 124298 | 18905 | 70308 | 0.0884598 | evaluation failed | skipped / skipped | 0 | [Summary](../../e25eb870-8e68-4720-b60f-a7282086a22f/summary.md) · [Patch](../../e25eb870-8e68-4720-b60f-a7282086a22f/changes.patch) |
| 3c89a4c1-922d-4458-b966-89079c283cf1 | T001 | vertical-slice | claude-code/2.1.185 | claude-haiku-4-5-20251001 | 1 | 209 | 11693 | 378629 | 20948 | 118814 | 0.13924089999999997 | evaluation failed | skipped / skipped | 0 | [Summary](../../3c89a4c1-922d-4458-b966-89079c283cf1/summary.md) · [Patch](../../3c89a4c1-922d-4458-b966-89079c283cf1/changes.patch) |
| 6249a38c-e901-43ff-a276-5d6a036bca47 | T001 | clean | claude-code/2.1.185 | claude-haiku-4-5-20251001 | 1 | 145 | 9064 | 270314 | 19554 | 89224 | 0.1124324 | evaluation failed | skipped / skipped | 0 | [Summary](../../6249a38c-e901-43ff-a276-5d6a036bca47/summary.md) · [Patch](../../6249a38c-e901-43ff-a276-5d6a036bca47/changes.patch) |
| 54640301-26c7-4a05-b8f1-21654a66ba4d | T001 | hexagonal | claude-code/2.1.185 | claude-haiku-4-5-20251001 | 1 | 193 | 10952 | 386566 | 21849 | 112140 | 0.13810560000000002 | evaluation failed | skipped / skipped | 0 | [Summary](../../54640301-26c7-4a05-b8f1-21654a66ba4d/summary.md) · [Patch](../../54640301-26c7-4a05-b8f1-21654a66ba4d/changes.patch) |
| bb99943d-7f91-40ef-8ae5-47431ffa425c | T001 | layered | claude-code/2.1.185 | claude-haiku-4-5-20251001 | 1 | 81 | 10077 | 87282 | 10950 | 93282 | 0.0818922 | evaluation failed | skipped / skipped | 0 | [Summary](../../bb99943d-7f91-40ef-8ae5-47431ffa425c/summary.md) · [Patch](../../bb99943d-7f91-40ef-8ae5-47431ffa425c/changes.patch) |
| 51ba3a3c-8521-4551-a4a1-11cc440423ff | T001 | simple-monolith | claude-code/2.1.185 | claude-haiku-4-5-20251001 | 1 | 73 | 10283 | 109569 | 17515 | 98534 | 0.09830290000000001 | evaluation failed | skipped / skipped | 0 | [Summary](../../51ba3a3c-8521-4551-a4a1-11cc440423ff/summary.md) · [Patch](../../51ba3a3c-8521-4551-a4a1-11cc440423ff/changes.patch) |

## Matched totals

Planned 6. Recorded 6. Not run 0.
Verification level community-submitted. N/A indicates unavailable telemetry.
- Absent from agent telemetry or unavailable for this outcome.
- T001 / clean / claude-code / claude-haiku-4-5-20251001. n=1, passed=0, failed=1, timeouts=0. Tokens median 299077 (Q1 299077, Q3 299077). Wall ms median 89224 (Q1 89224, Q3 89224).
- T001 / hexagonal / claude-code / claude-haiku-4-5-20251001. n=1, passed=0, failed=1, timeouts=0. Tokens median 419560 (Q1 419560, Q3 419560). Wall ms median 112140 (Q1 112140, Q3 112140).
- T001 / layered / claude-code / claude-haiku-4-5-20251001. n=1, passed=0, failed=1, timeouts=0. Tokens median 108390 (Q1 108390, Q3 108390). Wall ms median 93282 (Q1 93282, Q3 93282).
- T001 / modular-monolith / claude-code / claude-haiku-4-5-20251001. n=1, passed=0, failed=1, timeouts=0. Tokens median 150765 (Q1 150765, Q3 150765). Wall ms median 70308 (Q1 70308, Q3 70308).
- T001 / simple-monolith / claude-code / claude-haiku-4-5-20251001. n=1, passed=0, failed=1, timeouts=0. Tokens median 137440 (Q1 137440, Q3 137440). Wall ms median 98534 (Q1 98534, Q3 98534).
- T001 / vertical-slice / claude-code / claude-haiku-4-5-20251001. n=1, passed=0, failed=1, timeouts=0. Tokens median 411479 (Q1 411479, Q3 411479). Wall ms median 118814 (Q1 118814, Q3 118814).

## Reproduction

```sh
npm ci
npm run benchmark -- --agent claude-code --live --model claude-haiku-4-5-20251001 --task T001 --architecture all --repeat 1 --seed t001-haiku-run1 --output .runs/reproduce-52b1c7b2-dd42-4f68-aca0-014102a75746
```

Use the [Claude Code guide](../../../../../agents/claude-code/README.md) for setup and authentication.
Local mode separates workspace files and uses the participant’s host permissions. Container mode uses distinct isolation and requires matching images.
Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.

## Contributor checklist

- [ ] Included all attempts and declared any unattempted slots.
- [ ] Reviewed sanitized artifacts, patch scope and human assistance.
- [ ] Validated artifacts. Only submission paths changed.
- [ ] Used real participant telemetry for public evidence.
