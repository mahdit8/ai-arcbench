# [Benchmark] batch | all-architectures | codex/gpt-6.2-sol | 61f3af69-a60c-4f1b-a587-f459b71a5cb5

## Experiment objective

Compare token consumption on the same frozen features across the selected architectures.

- **T001 v0.3.0** Percentage-based expense splits. Prompt SHA-256 `faee2a798575f03382023a4872de980ac0091189abb592b98225f15cd6543f6d`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript. Shared input SHA-256 `11e2188c78bf3fdc6fdac229fd32ffa3b54f7297885015fa47e8fb0d242ec813`.
- **T007 v0.3.0** Expense editing and reversal. Prompt SHA-256 `cc70a3d4fa0a081816058f8cc1fc91ecc3c910f92e23edeb78d740282f2935bc`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript.
- **T015 v0.3.0** Duplicate expense prevention. Prompt SHA-256 `ecbc3d03c2e76f9e32f9590db6f55a81189fb3351302c688df5cb2fe2e3dc222`. Baseline `57a6e000cbddd3575aac4b6ae3d1fc529c038907`. Scope is the target backend TypeScript.

## Run configuration

Contributor mahdit8. Started 2026-12-10T07:09:49.324Z. Repetitions 3. Seed `mahdit8-20261210`.
Agent codex. Requested model `gpt-6.2-sol`. Isolation local-workspace.
TypeScript on Node.js. Shared prompt and acceptance suite. Documentation condition `none`.
- Runner `0.8.0`, agent `0.176.0`, evaluator `6cc23aec52856747f34d9eabf3f89f7656ea82aa`, platform `darwin arm64 25.6.0 v22.23.5`, settings `9950e83bba27ab4e119c406a61957bffc63f1e9735d321cf7ec94bb8d97fd935`.

## Attempts

| Run ID | Task | Architecture | Agent/version | Observed model | Repeat | Input | Output | Cache read | Cache write | Implementation tokens | Test tokens | Combined tokens | Wall ms | Cost USD | Outcome | Acceptance / baseline | Human interventions | Artifacts |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | ---: | --- |
| acf62381-3d71-44b5-9711-85ddbe29dcb0 | T007 | vertical-slice | codex/0.176.0 | gpt-6.2-sol | 3 | 28162 | 6500 | 237440 | 0 | 272102 | 0 | 272102 | 166472 | N/A | passed | passed / passed | 0 | [Summary](../../acf62381-3d71-44b5-9711-85ddbe29dcb0/summary.md) · [Patch](../../acf62381-3d71-44b5-9711-85ddbe29dcb0/changes.patch) |
| 80118e9e-021b-43fb-a615-dc33ddd577d2 | T007 | modular-monolith | codex/0.176.0 | gpt-6.2-sol | 3 | 27518 | 5277 | 303872 | 0 | 336667 | 0 | 336667 | 154022 | N/A | passed | passed / passed | 0 | [Summary](../../80118e9e-021b-43fb-a615-dc33ddd577d2/summary.md) · [Patch](../../80118e9e-021b-43fb-a615-dc33ddd577d2/changes.patch) |
| b61d8ad9-5198-4355-b40e-2605f609020e | T015 | simple-monolith | codex/0.176.0 | gpt-6.2-sol | 1 | 16477 | 2939 | 233088 | 0 | 252504 | 0 | 252504 | 96637 | N/A | passed | passed / passed | 0 | [Summary](../../b61d8ad9-5198-4355-b40e-2605f609020e/summary.md) · [Patch](../../b61d8ad9-5198-4355-b40e-2605f609020e/changes.patch) |
| fec0636f-5469-459b-a62e-195331a50b7a | T007 | modular-monolith | codex/0.176.0 | gpt-6.2-sol | 2 | 21240 | 5844 | 296320 | 0 | 323404 | 0 | 323404 | 169953 | N/A | passed | passed / passed | 0 | [Summary](../../fec0636f-5469-459b-a62e-195331a50b7a/summary.md) · [Patch](../../fec0636f-5469-459b-a62e-195331a50b7a/changes.patch) |
| 1a164073-48d3-4ef6-8e4e-a29f99ccd695 | T015 | modular-monolith | codex/0.176.0 | gpt-6.2-sol | 3 | 11445 | 2647 | 171520 | 0 | 185612 | 0 | 185612 | 85002 | N/A | passed | passed / passed | 0 | [Summary](../../1a164073-48d3-4ef6-8e4e-a29f99ccd695/summary.md) · [Patch](../../1a164073-48d3-4ef6-8e4e-a29f99ccd695/changes.patch) |
| 4e0da42b-9bf2-4b9a-a967-05b4298d2f8d | T007 | simple-monolith | codex/0.176.0 | gpt-6.2-sol | 2 | 19799 | 5435 | 243072 | 0 | 268306 | 0 | 268306 | 159621 | N/A | passed | passed / passed | 0 | [Summary](../../4e0da42b-9bf2-4b9a-a967-05b4298d2f8d/summary.md) · [Patch](../../4e0da42b-9bf2-4b9a-a967-05b4298d2f8d/changes.patch) |
| 0e4b6ae4-3c51-4d4d-90a6-cc3ded3e5091 | T007 | clean | codex/0.176.0 | gpt-6.2-sol | 2 | 18695 | 5511 | 232192 | 0 | 256398 | 0 | 256398 | 155494 | N/A | passed | passed / passed | 0 | [Summary](../../0e4b6ae4-3c51-4d4d-90a6-cc3ded3e5091/summary.md) · [Patch](../../0e4b6ae4-3c51-4d4d-90a6-cc3ded3e5091/changes.patch) |
| 9d8ca778-1330-4017-ad5c-b69ebfeae637 | T001 | vertical-slice | codex/0.176.0 | gpt-6.2-sol | 2 | 27059 | 4321 | 207360 | 0 | 238740 | 0 | 238740 | 128057 | N/A | passed | passed / passed | 0 | [Summary](../../9d8ca778-1330-4017-ad5c-b69ebfeae637/summary.md) · [Patch](../../9d8ca778-1330-4017-ad5c-b69ebfeae637/changes.patch) |
| 9ab5ae0b-04e3-4d6a-bbec-df49b1291107 | T015 | clean | codex/0.176.0 | gpt-6.2-sol | 3 | 12450 | 2417 | 189056 | 0 | 203923 | 0 | 203923 | 86209 | N/A | passed | passed / passed | 0 | [Summary](../../9ab5ae0b-04e3-4d6a-bbec-df49b1291107/summary.md) · [Patch](../../9ab5ae0b-04e3-4d6a-bbec-df49b1291107/changes.patch) |
| f2fa0b7b-88f0-4d8f-b0eb-981de06387b6 | T007 | modular-monolith | codex/0.176.0 | gpt-6.2-sol | 1 | 28929 | 6042 | 337024 | 0 | 371995 | 0 | 371995 | 168934 | N/A | passed | passed / passed | 0 | [Summary](../../f2fa0b7b-88f0-4d8f-b0eb-981de06387b6/summary.md) · [Patch](../../f2fa0b7b-88f0-4d8f-b0eb-981de06387b6/changes.patch) |
| 29ac16e9-0f21-47fc-a846-a7eb0486d9aa | T007 | clean | codex/0.176.0 | gpt-6.2-sol | 1 | 44683 | 5138 | 263552 | 0 | 313373 | 0 | 313373 | 143937 | N/A | passed | passed / passed | 0 | [Summary](../../29ac16e9-0f21-47fc-a846-a7eb0486d9aa/summary.md) · [Patch](../../29ac16e9-0f21-47fc-a846-a7eb0486d9aa/changes.patch) |
| 3b5f0713-9949-422b-bfef-a72e66e72bab | T007 | hexagonal | codex/0.176.0 | gpt-6.2-sol | 3 | 28798 | 5021 | 210688 | 0 | 244507 | 0 | 244507 | 139337 | N/A | passed | passed / passed | 0 | [Summary](../../3b5f0713-9949-422b-bfef-a72e66e72bab/summary.md) · [Patch](../../3b5f0713-9949-422b-bfef-a72e66e72bab/changes.patch) |
| 5cdc26cf-7ee7-4f42-97c6-ff9275d335f0 | T015 | hexagonal | codex/0.176.0 | gpt-6.2-sol | 3 | 21071 | 2938 | 256000 | 0 | 280009 | 0 | 280009 | 109623 | N/A | passed | passed / passed | 0 | [Summary](../../5cdc26cf-7ee7-4f42-97c6-ff9275d335f0/summary.md) · [Patch](../../5cdc26cf-7ee7-4f42-97c6-ff9275d335f0/changes.patch) |
| 4d97a63e-c2f0-4c93-b36b-cfcb0640e21e | T001 | simple-monolith | codex/0.176.0 | gpt-6.2-sol | 2 | 22321 | 3939 | 254208 | 0 | 280468 | 0 | 280468 | 121048 | N/A | passed | passed / passed | 0 | [Summary](../../4d97a63e-c2f0-4c93-b36b-cfcb0640e21e/summary.md) · [Patch](../../4d97a63e-c2f0-4c93-b36b-cfcb0640e21e/changes.patch) |
| 5e758dd7-eea2-4065-9cd2-496d665717e5 | T015 | vertical-slice | codex/0.176.0 | gpt-6.2-sol | 1 | 25645 | 2750 | 180608 | 0 | 209003 | 0 | 209003 | 87740 | N/A | passed | passed / passed | 0 | [Summary](../../5e758dd7-eea2-4065-9cd2-496d665717e5/summary.md) · [Patch](../../5e758dd7-eea2-4065-9cd2-496d665717e5/changes.patch) |
| 7ca269f9-4943-40c3-93bc-c3cfd4b96936 | T001 | hexagonal | codex/0.176.0 | gpt-6.2-sol | 1 | 15674 | 4624 | 251520 | 0 | 271818 | 0 | 271818 | 132517 | N/A | passed | passed / passed | 0 | [Summary](../../7ca269f9-4943-40c3-93bc-c3cfd4b96936/summary.md) · [Patch](../../7ca269f9-4943-40c3-93bc-c3cfd4b96936/changes.patch) |
| a830e51d-5804-4637-b4af-065c3e8c97c0 | T015 | clean | codex/0.176.0 | gpt-6.2-sol | 1 | 17183 | 2350 | 208128 | 0 | 227661 | 0 | 227661 | 82100 | N/A | passed | passed / passed | 0 | [Summary](../../a830e51d-5804-4637-b4af-065c3e8c97c0/summary.md) · [Patch](../../a830e51d-5804-4637-b4af-065c3e8c97c0/changes.patch) |
| 72334b2d-7cd0-4f5e-8996-dc0f75341ee2 | T015 | hexagonal | codex/0.176.0 | gpt-6.2-sol | 1 | 29846 | 2938 | 243200 | 0 | 275984 | 0 | 275984 | 98204 | N/A | passed | passed / passed | 0 | [Summary](../../72334b2d-7cd0-4f5e-8996-dc0f75341ee2/summary.md) · [Patch](../../72334b2d-7cd0-4f5e-8996-dc0f75341ee2/changes.patch) |
| a85ee11e-4bb7-4c18-85c4-ac1ce8e9ed22 | T001 | simple-monolith | codex/0.176.0 | gpt-6.2-sol | 3 | 20853 | 4120 | 184192 | 0 | 209165 | 0 | 209165 | 116817 | N/A | passed | passed / passed | 0 | [Summary](../../a85ee11e-4bb7-4c18-85c4-ac1ce8e9ed22/summary.md) · [Patch](../../a85ee11e-4bb7-4c18-85c4-ac1ce8e9ed22/changes.patch) |
| d22aa1bd-50b7-42a6-9ccc-8bfcbb7c8ec0 | T001 | layered | codex/0.176.0 | gpt-6.2-sol | 2 | 26209 | 4119 | 192128 | 0 | 222456 | 0 | 222456 | 125347 | N/A | passed | passed / passed | 0 | [Summary](../../d22aa1bd-50b7-42a6-9ccc-8bfcbb7c8ec0/summary.md) · [Patch](../../d22aa1bd-50b7-42a6-9ccc-8bfcbb7c8ec0/changes.patch) |
| 2f3aef58-9b73-448d-9c53-695862824d4d | T001 | clean | codex/0.176.0 | gpt-6.2-sol | 3 | 20344 | 4016 | 210944 | 0 | 235304 | 0 | 235304 | 121616 | N/A | passed | passed / passed | 0 | [Summary](../../2f3aef58-9b73-448d-9c53-695862824d4d/summary.md) · [Patch](../../2f3aef58-9b73-448d-9c53-695862824d4d/changes.patch) |
| 78551be5-064a-438b-8aa2-6ce91d20e107 | T007 | simple-monolith | codex/0.176.0 | gpt-6.2-sol | 1 | 34689 | 6516 | 279296 | 0 | 320501 | 0 | 320501 | 182268 | N/A | passed | passed / passed | 0 | [Summary](../../78551be5-064a-438b-8aa2-6ce91d20e107/summary.md) · [Patch](../../78551be5-064a-438b-8aa2-6ce91d20e107/changes.patch) |
| — | T001 | vertical-slice | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T001 | layered | — | — | 3 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | modular-monolith | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | simple-monolith | — | — | 2 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | clean | — | — | 2 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T007 | vertical-slice | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T007 | vertical-slice | — | — | 2 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | hexagonal | — | — | 2 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T007 | layered | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | layered | — | — | 2 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T007 | clean | — | — | 3 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T001 | layered | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | simple-monolith | — | — | 3 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | vertical-slice | — | — | 3 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | layered | — | — | 3 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T001 | modular-monolith | — | — | 2 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T001 | clean | — | — | 2 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T001 | modular-monolith | — | — | 3 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T001 | clean | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T015 | vertical-slice | — | — | 2 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T007 | layered | — | — | 2 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T007 | hexagonal | — | — | 2 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T001 | simple-monolith | — | — | 1 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| — | T001 | hexagonal | — | — | 3 | — | — | — | — | — | — | — | — | — | not-passed | — | — | — |
| 4332c8d4-c541-453f-a0b9-ccc432ae3012 | T001 | hexagonal | codex/0.176.0 | gpt-6.2-sol | 2 | 30331 | 4613 | 262656 | 0 | 297600 | 0 | 297600 | 140732 | N/A | passed | passed / passed | 0 | [Summary](../../4332c8d4-c541-453f-a0b9-ccc432ae3012/summary.md) · [Patch](../../4332c8d4-c541-453f-a0b9-ccc432ae3012/changes.patch) |
| b498a3ef-efbd-4040-8284-cf7e24f888e8 | T007 | hexagonal | codex/0.176.0 | gpt-6.2-sol | 1 | 15329 | 5693 | 281088 | 0 | 302110 | 0 | 302110 | 155149 | N/A | passed | passed / passed | 0 | [Summary](../../b498a3ef-efbd-4040-8284-cf7e24f888e8/summary.md) · [Patch](../../b498a3ef-efbd-4040-8284-cf7e24f888e8/changes.patch) |
| f2671a6f-3f24-490c-aa12-9ffbc945bec0 | T007 | simple-monolith | codex/0.176.0 | gpt-6.2-sol | 3 | 31535 | 6109 | 185216 | 0 | 222860 | 0 | 222860 | 161232 | N/A | passed | passed / passed | 0 | [Summary](../../f2671a6f-3f24-490c-aa12-9ffbc945bec0/summary.md) · [Patch](../../f2671a6f-3f24-490c-aa12-9ffbc945bec0/changes.patch) |
| ebde618a-1c76-401c-b9c3-466ca00b64c3 | T015 | layered | codex/0.176.0 | gpt-6.2-sol | 1 | 20808 | 2714 | 181632 | 0 | 205154 | 0 | 205154 | 92944 | N/A | passed | passed / passed | 0 | [Summary](../../ebde618a-1c76-401c-b9c3-466ca00b64c3/summary.md) · [Patch](../../ebde618a-1c76-401c-b9c3-466ca00b64c3/changes.patch) |
| 8eff84cf-df5c-43ed-b71f-8a2d5a2455e3 | T007 | layered | codex/0.176.0 | gpt-6.2-sol | 3 | 18346 | 4351 | 264448 | 0 | 287145 | 0 | 287145 | 127321 | N/A | passed | passed / passed | 0 | [Summary](../../8eff84cf-df5c-43ed-b71f-8a2d5a2455e3/summary.md) · [Patch](../../8eff84cf-df5c-43ed-b71f-8a2d5a2455e3/changes.patch) |
| 53f638ee-8cbe-4434-94f3-9396904af025 | T001 | modular-monolith | codex/0.176.0 | gpt-6.2-sol | 1 | 29096 | 3974 | 235648 | 0 | 268718 | 0 | 268718 | 117366 | N/A | passed | passed / passed | 0 | [Summary](../../53f638ee-8cbe-4434-94f3-9396904af025/summary.md) · [Patch](../../53f638ee-8cbe-4434-94f3-9396904af025/changes.patch) |
| 022acaf6-d018-4e7b-9a9b-8003afbb2832 | T015 | modular-monolith | codex/0.176.0 | gpt-6.2-sol | 2 | 28595 | 3304 | 287872 | 0 | 319771 | 0 | 319771 | 113895 | N/A | passed | passed / passed | 0 | [Summary](../../022acaf6-d018-4e7b-9a9b-8003afbb2832/summary.md) · [Patch](../../022acaf6-d018-4e7b-9a9b-8003afbb2832/changes.patch) |
| f7f39c53-08fb-479f-9f62-bc23ec57b470 | T001 | vertical-slice | codex/0.176.0 | gpt-6.2-sol | 3 | 19866 | 3855 | 199552 | 0 | 223273 | 0 | 223273 | 110683 | N/A | passed | passed / passed | 0 | [Summary](../../f7f39c53-08fb-479f-9f62-bc23ec57b470/summary.md) · [Patch](../../f7f39c53-08fb-479f-9f62-bc23ec57b470/changes.patch) |

## Matched totals

Planned 54. Recorded 30. Omitted 24. Not run 0.
Verification level community-submitted. N/A indicates unavailable telemetry.
- Absent from agent telemetry or unavailable for this outcome.
Implementation token statistics cover submitted passing runs with complete usage.
The independent evaluator uses zero model tokens when it runs. A sum is N/A if any constituent count is unavailable.
- T001 / clean / codex / gpt-6.2-sol / permission mode unknown. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 235304 (n=1, Q1 235304, Q3 235304). Wall ms median 121616 (Q1 121616, Q3 121616).
  - Test tokens median 0 (n=1). Combined tokens median 235304 (n=1).
  - Token sums · implementation 235304, tests 0, combined 235304.
- T001 / hexagonal / codex / gpt-6.2-sol / permission mode unknown. n=2, passed=2, failed=0, timeouts=0. Implementation tokens median 284709 (n=2, Q1 278263.5, Q3 291154.5). Wall ms median 136624.5 (Q1 134570.75, Q3 138678.25).
  - Test tokens median 0 (n=2). Combined tokens median 284709 (n=2).
  - Token sums · implementation 569418, tests 0, combined 569418.
- T001 / layered / codex / gpt-6.2-sol / permission mode unknown. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 222456 (n=1, Q1 222456, Q3 222456). Wall ms median 125347 (Q1 125347, Q3 125347).
  - Test tokens median 0 (n=1). Combined tokens median 222456 (n=1).
  - Token sums · implementation 222456, tests 0, combined 222456.
- T001 / modular-monolith / codex / gpt-6.2-sol / permission mode unknown. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 268718 (n=1, Q1 268718, Q3 268718). Wall ms median 117366 (Q1 117366, Q3 117366).
  - Test tokens median 0 (n=1). Combined tokens median 268718 (n=1).
  - Token sums · implementation 268718, tests 0, combined 268718.
- T001 / simple-monolith / codex / gpt-6.2-sol / permission mode unknown. n=2, passed=2, failed=0, timeouts=0. Implementation tokens median 244816.5 (n=2, Q1 226990.75, Q3 262642.25). Wall ms median 118932.5 (Q1 117874.75, Q3 119990.25).
  - Test tokens median 0 (n=2). Combined tokens median 244816.5 (n=2).
  - Token sums · implementation 489633, tests 0, combined 489633.
- T001 / vertical-slice / codex / gpt-6.2-sol / permission mode unknown. n=2, passed=2, failed=0, timeouts=0. Implementation tokens median 231006.5 (n=2, Q1 227139.75, Q3 234873.25). Wall ms median 119370 (Q1 115026.5, Q3 123713.5).
  - Test tokens median 0 (n=2). Combined tokens median 231006.5 (n=2).
  - Token sums · implementation 462013, tests 0, combined 462013.
- T007 / clean / codex / gpt-6.2-sol / permission mode unknown. n=2, passed=2, failed=0, timeouts=0. Implementation tokens median 284885.5 (n=2, Q1 270641.75, Q3 299129.25). Wall ms median 149715.5 (Q1 146826.25, Q3 152604.75).
  - Test tokens median 0 (n=2). Combined tokens median 284885.5 (n=2).
  - Token sums · implementation 569771, tests 0, combined 569771.
- T007 / hexagonal / codex / gpt-6.2-sol / permission mode unknown. n=2, passed=2, failed=0, timeouts=0. Implementation tokens median 273308.5 (n=2, Q1 258907.75, Q3 287709.25). Wall ms median 147243 (Q1 143290, Q3 151196).
  - Test tokens median 0 (n=2). Combined tokens median 273308.5 (n=2).
  - Token sums · implementation 546617, tests 0, combined 546617.
- T007 / layered / codex / gpt-6.2-sol / permission mode unknown. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 287145 (n=1, Q1 287145, Q3 287145). Wall ms median 127321 (Q1 127321, Q3 127321).
  - Test tokens median 0 (n=1). Combined tokens median 287145 (n=1).
  - Token sums · implementation 287145, tests 0, combined 287145.
- T007 / modular-monolith / codex / gpt-6.2-sol / permission mode unknown. n=3, passed=3, failed=0, timeouts=0. Implementation tokens median 336667 (n=3, Q1 330035.5, Q3 354331). Wall ms median 168934 (Q1 161478, Q3 169443.5).
  - Test tokens median 0 (n=3). Combined tokens median 336667 (n=3).
  - Token sums · implementation 1032066, tests 0, combined 1032066.
- T007 / simple-monolith / codex / gpt-6.2-sol / permission mode unknown. n=3, passed=3, failed=0, timeouts=0. Implementation tokens median 268306 (n=3, Q1 245583, Q3 294403.5). Wall ms median 161232 (Q1 160426.5, Q3 171750).
  - Test tokens median 0 (n=3). Combined tokens median 268306 (n=3).
  - Token sums · implementation 811667, tests 0, combined 811667.
- T007 / vertical-slice / codex / gpt-6.2-sol / permission mode unknown. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 272102 (n=1, Q1 272102, Q3 272102). Wall ms median 166472 (Q1 166472, Q3 166472).
  - Test tokens median 0 (n=1). Combined tokens median 272102 (n=1).
  - Token sums · implementation 272102, tests 0, combined 272102.
- T015 / clean / codex / gpt-6.2-sol / permission mode unknown. n=2, passed=2, failed=0, timeouts=0. Implementation tokens median 215792 (n=2, Q1 209857.5, Q3 221726.5). Wall ms median 84154.5 (Q1 83127.25, Q3 85181.75).
  - Test tokens median 0 (n=2). Combined tokens median 215792 (n=2).
  - Token sums · implementation 431584, tests 0, combined 431584.
- T015 / hexagonal / codex / gpt-6.2-sol / permission mode unknown. n=2, passed=2, failed=0, timeouts=0. Implementation tokens median 277996.5 (n=2, Q1 276990.25, Q3 279002.75). Wall ms median 103913.5 (Q1 101058.75, Q3 106768.25).
  - Test tokens median 0 (n=2). Combined tokens median 277996.5 (n=2).
  - Token sums · implementation 555993, tests 0, combined 555993.
- T015 / layered / codex / gpt-6.2-sol / permission mode unknown. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 205154 (n=1, Q1 205154, Q3 205154). Wall ms median 92944 (Q1 92944, Q3 92944).
  - Test tokens median 0 (n=1). Combined tokens median 205154 (n=1).
  - Token sums · implementation 205154, tests 0, combined 205154.
- T015 / modular-monolith / codex / gpt-6.2-sol / permission mode unknown. n=2, passed=2, failed=0, timeouts=0. Implementation tokens median 252691.5 (n=2, Q1 219151.75, Q3 286231.25). Wall ms median 99448.5 (Q1 92225.25, Q3 106671.75).
  - Test tokens median 0 (n=2). Combined tokens median 252691.5 (n=2).
  - Token sums · implementation 505383, tests 0, combined 505383.
- T015 / simple-monolith / codex / gpt-6.2-sol / permission mode unknown. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 252504 (n=1, Q1 252504, Q3 252504). Wall ms median 96637 (Q1 96637, Q3 96637).
  - Test tokens median 0 (n=1). Combined tokens median 252504 (n=1).
  - Token sums · implementation 252504, tests 0, combined 252504.
- T015 / vertical-slice / codex / gpt-6.2-sol / permission mode unknown. n=1, passed=1, failed=0, timeouts=0. Implementation tokens median 209003 (n=1, Q1 209003, Q3 209003). Wall ms median 87740 (Q1 87740, Q3 87740).
  - Test tokens median 0 (n=1). Combined tokens median 209003 (n=1).
  - Token sums · implementation 209003, tests 0, combined 209003.

## Reproduction

```sh
npm ci
npm run benchmark -- --agent codex --live --model gpt-6.2-sol --task all --task-version 0.3.0 --architecture all --repeat 3 --seed mahdit8-20261210 --output .runs/reproduce-61f3af69-a60c-4f1b-a587-f459b71a5cb5
```

Use the [Claude Code guide](../../../../../agents/claude-code/README.md) for setup and authentication.
Local mode separates workspace files and uses the participant’s host permissions.
Passing test evidence covers the frozen checks. Provider telemetry is self-reported by the participant’s tooling.

## Contributor checklist

- [ ] Included all passing runs. Non-passing slots have no attached artifacts.
- [ ] Reviewed sanitized artifacts, patch scope and human assistance.
- [ ] Validated artifacts. Only submission paths changed.
- [ ] Used real participant telemetry for public evidence.
