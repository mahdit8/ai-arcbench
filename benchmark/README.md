# Benchmark runtime

Install the pinned Node version from `.nvmrc`, npm, Git, and a `tar` command. Use a clone with the frozen baseline commit in its history. From the repository root, run `npm ci`. The application, tests, artifact validator and offline runner need no model account.

## Offline verification

```sh
npm run benchmark -- --list-agents
npm run benchmark -- --agent mock --task all --architecture all --repeat 1 --seed local-check
npm run benchmark -- --agent mock --task all --architecture simple-monolith --mock-reference
```

The default mock leaves the baseline untouched. Baseline, architecture and scope checks should pass, and each feature acceptance check should reject the unchanged candidate. The reference fixture verifies the success path. Both modes print outcomes in the terminal. Set `--output .runs/local-check` to retain local synthetic artifacts for debugging.

## Run and evaluate a task

Choose an adapter with `--agent`, the adapter's exact model identifier with `--model`, and one of T001, T007, T015 or `all` with `--task`. Choose a profile slug, a comma-separated list, or `all` with `--architecture`. Record a seed and use `--repeat` to repeat each selected task/profile. Use `--output` only to retain local artifacts or prepare a submission on a released version. [Agent setup guides](../agents/README.md)

The runner defaults to task version `0.3.0`. Set `--task-version 0.1.0` to reproduce the original prompts, including when replaying an old batch report whose command omitted the version flag. Version `0.2.0` remains available. Use the same version across a comparison. The feature evaluator and baseline commit are shared across versions. [Task catalog](../tasks/README.md)

The runner creates a fresh temporary workspace for each attempt from the task's pinned commit and removes it when the attempt finishes. It copies only the selected backend and its shared contract, fixtures and runtime dependencies. The evaluator and its tests live outside that workspace. A separate Git index captures changes. Execution is sequential and reproducible from the seed. The evaluator checks patch scope, baseline behavior, architecture boundaries and task acceptance. When `--output` is supplied, the runner saves local evidence for every attempt and prints the batch directory. Validate it with `npm run submissions -- --batch PRINTED_BATCH_DIRECTORY`. Public preparation keeps the passing run artifacts and leaves failure details in local diagnostics. [Participant guide](../docs/BENCHMARK_PARTICIPANT.md)

For T001 `0.3.0`, the runner adds the same optional percentage type to the shared contract before capturing the workspace's starting state. It records the extra input digest, and patch validation reconstructs that state. Agent edits are still limited to TypeScript in the selected backend. If a change falls outside that scope, the local runner prints the offending paths when available and skips evaluator execution.

## Isolation and telemetry

The runner creates fresh local workspaces. Directory separation and the Node candidate test permissions are not a security sandbox. Run the evaluator only on your own or otherwise trusted code. Submission validation checks Git objects, hashes, scope and patch applicability without running submitted code.

Implementation tokens add uncached input, output, cache reads and cache writes when all four are reported. Local diagnostics include all attempts. Official medians cover passing runs on released versions. The independent evaluator uses zero model tokens when it runs. Combined tokens add both phases. Skipped evaluation and missing telemetry stay unknown. Sums require complete counts. The runner independently measures wall time. Saved manifests record the selected adapter, requested and observed model IDs, versions, settings, isolation mode, seed and baseline. Claude permission telemetry records the CLI-reported mode and denial count when available. Reports group attempts by the observed permission mode.

Offline CLI fixtures verify the adapter invocation and telemetry parsing for Claude Code, Codex and Gemini CLI. See each adapter's guide for its live verification status and telemetry fields.
