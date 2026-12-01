# Run and submit a benchmark batch

Use a fork or local clone with the baseline commit in its history. Install Node from `.nvmrc`, npm, Git and tar. Run `npm ci`. Available task IDs are T001 (percentage splits), T007 (expense editing and reversal), and T015 (duplicate prevention). Choose the adapter with `--agent` and the exact available model with `--model`. See the [Claude Code guide](../agents/claude-code/README.md) for local authentication and the [adapter guide](../agents/README.md) for adding another agent.

## Start with offline examples

```sh
npm run benchmark -- --list-agents
npm run benchmark -- --task T001 --architecture layered
npm run benchmark -- --task all --architecture all
npm run benchmark -- --task T001 --architecture simple-monolith,layered \
  --repeat 2 --mock-reference --seed pr-fixture --output .runs/pr-fixture
```

The last command produces four synthetic attempts with reference successes, baseline failures and missing model metrics. The runner prints the batch directory under the chosen output's `.batches/`. Read its `summary.md`, `pr-title.txt` and `pr-body.md`. Validate it using `npm run submissions -- --batch PRINTED_BATCH_DIRECTORY`. Synthetic fixtures remain local.

## Run a real participant comparison

When you choose to run an experiment, replace `EXACT_MODEL_ID` with your selected Claude model:

```sh
npm run benchmark -- --agent claude-code --live --model EXACT_MODEL_ID \
  --task T001 --task-version 0.3.0 --architecture all --repeat 3 --seed t001-comparison \
  --output .runs/t001-comparison
```

Use one architecture slug, a comma-separated list, or `all`. Task selection also accepts a comma-separated list or `all`. The runner schedules a fresh workspace and session for each attempt, saves provider telemetry and measured wall time, captures the patch and separately evaluates it. A finished attempt has a run ID even if the feature failed. A received interrupt is recorded, and remaining slots are marked unattempted. A forced process stop can leave completed run folders without a final batch report. Keep those folders for investigation.

Each run has a manifest, metrics, test evidence, patch, sanitized telemetry and summary. The batch records the planned matrix and links every run. Unavailable metrics appear as `null` or N/A. Use local mode for your own work. Its directory separation is not a sandbox. [Runtime and isolation](../benchmark/README.md)

Hold the agent, exact model, tool settings and task version fixed across architectures. The default is `0.3.0`. For T001 it gives all six backends the same `Expense.percentages` type, ready for use in their implementations. Select an earlier version with `--task-version 0.1.0` or `--task-version 0.2.0` and keep that batch separate. Use implementation token statistics from all measured attempts for the architecture comparison. Consult pass counts to see which attempts completed the feature. [Task prompts](../tasks/README.md)

## Orchestrator prompt to copy

> Read docs/BENCHMARK_PARTICIPANT.md, CONTRIBUTING.md and the selected adapter guide. Use the task IDs, task version, architecture slugs, exact model, repeat count and seed I supply. Use the offline example unless I explicitly ask for a real run. Execute the benchmark runner from the project root. Its measured agent receives only the frozen task prompt and selected backend workspace. Read the batch report, account for all failed or missing attempts, and run the submission validator. For an authorized real batch, prepare local submission files and a reviewable PR title and body using the commands in CONTRIBUTING.md. Report any unavailable metrics. Leave the branch unpushed and the PR unopened unless I explicitly ask you to publish them.

Manually orchestrated experiments must be identified as human/manual. The automatic submission path covers recorded adapter runs. If you run an agent manually, keep it separate and treat unsupported metrics as unknown. Agent self-estimates are not measured telemetry.
