# AI ArcBench controlled pilot protocol

Version 1. This is a future owner-led research protocol. Framework verification is offline. The pilot asks whether coding-agent task success and the token consumption of matched attempts differs across the six SplitBill implementations. It is exploratory.

## Frozen design

Each of T001, T007 and T015 runs independently on Simple Monolith, Layered, Clean, Hexagonal, Vertical Slice and Modular Monolith. Three repetitions per task/profile produce 54 attempts. The task manifests pin the baseline. Protocol v1 uses the original `0.1.0` prompts. Use seed `arcbench-pilot-v1`; the runner assigns a deterministic randomized order across all attempts. Simple Monolith is the reference for within-task, within-repetition comparisons. The repetition label is a pairing block, not a shared model random seed.

Use one exact Claude model ID, one CLI version, the same effective tool permissions, one evaluator revision and platform, no architecture documentation and no human fixes. For this separate research protocol, preserve all attempts and the original schedule in local diagnostic files. Record interruptions. If the protocol changes, record the deviation and analyze a separate group. The pilot must report provider failures and missing expected attempts, rather than replacing them informally.

## Preflight and authorization

1. Execute the synthetic matrix locally and review the analysis. It should show 54 expected feature rejections with passing baseline, architecture and scope checks.
2. Review the local workspace limits and verify the offline reference and baseline fixtures. Check recorded permission settings when comparing live attempts.
3. Choose and record the exact model and follow the participant authentication instructions for your selected adapter.
4. Keep pilot artifacts separate from community submissions and protect any privately retained evidence. Report deviations, missing metrics and cancellations. Review publication venue requirements before release.

Offline rehearsal:

```sh
npm run benchmark -- --task all --task-version 0.1.0 --architecture all --repeat 3 --seed arcbench-pilot-v1 --output .runs/pilot-offline
npm run pilot:analyze -- --offline --input .runs/pilot-offline
```

For a live-approved environment, use the same design flags and a fresh output directory, adding the participant arguments in the [Claude Code guide](../agents/claude-code/README.md) or the selected adapter guide. Analyze that output without `--offline`. The analysis rejects mixed configurations, unexpected order, duplicate attempts and synthetic/live mixtures. It reports missing attempts and exits with code 2 for an incomplete design.

## Analysis and write-up

Report per-task outcomes, exact model evidence and failure categories. Report count, median and quartiles for token consumption across all attempts and successful attempts. Report time and available cost estimates as secondary metrics. Compare each architecture with the simple monolith by task and repetition. Report concordant and discordant success counts, and paired token and time differences where both attempts succeeded. A token difference requires complete counts for each attempt. A paired cost difference also needs both costs. Discuss cache semantics, censored timeouts, unavailable telemetry, constrained tools and implementation differences. Three repetitions are suitable for checking feasibility and variability. Use the pilot to plan a larger experiment before making broader claims.

The article can describe question, design, reproducibility, protocol deviations, results and threats to validity. Fill the results section only from reviewed live data.

## Related work and follow-on experiment

SWE-bench uses real repository issues and executable tests to assess code changes. AI ArcBench uses the same behavior across intentionally varied implementations to study the codebase as an experimental factor. [SWE-bench, ICLR 2024](https://proceedings.iclr.cc/paper_files/paper/2024/hash/edac78c3e300629acfe6cbe9ca88fb84-Abstract-Conference.html)

The similarly named ArchBench evaluates GenAI on architecting tasks. AI ArcBench evaluates maintenance tasks over a prepared architecture comparison. [ArchBench preprint](https://arxiv.org/abs/2603.17833)

RepoCoder studies repository context for code completion. An independent documentation experiment can hold code, tasks and tooling fixed and vary the material shown to the agent, with no-documentation and content-matched README conditions plus AGENTS.md, C4 DSL, and C4 DSL with ADRs and AGENTS.md. Record documentation tokens, order, and caching separately. [RepoCoder, EMNLP 2023](https://aclanthology.org/2023.emnlp-main.151/), [Structurizr DSL](https://docs.structurizr.com/dsl)

METR's study measured experienced developers working with AI on real tasks. This pilot measures autonomous attempts under a fixed tool configuration. Report any findings within that scope. [METR study](https://arxiv.org/abs/2507.09089)
