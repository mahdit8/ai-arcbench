# Run and submit a benchmark batch

Use a fork or local clone with the baseline commit in its history. Install Node from `.nvmrc`, npm, Git and tar. Run `npm ci`. Available task IDs are T001 (percentage splits), T007 (expense editing and reversal), and T015 (duplicate prevention). Choose the adapter with `--agent` and the exact available model with `--model`. Follow the setup and authentication guide for your agent. [Agent adapters](../agents/README.md)

## Start with offline examples

```sh
npm run benchmark -- --list-agents
npm run benchmark -- --task T001 --architecture layered
npm run benchmark -- --task all --architecture all
npm run benchmark -- --task T001 --architecture simple-monolith,layered \
  --repeat 2 --mock-reference --seed pr-fixture --output .runs/pr-fixture
```

The first benchmark commands print outcomes without saving files. The last command explicitly saves four synthetic attempts under `.runs/pr-fixture` for local inspection. Validate the printed batch using `npm run submissions -- --batch PRINTED_BATCH_DIRECTORY`. Synthetic fixtures remain local.

## Run a real participant comparison

Set `AGENT_ID` to a registered adapter slug and `MODEL_ID` to its exact model ID. The full matrix runs all three tasks on all six architectures, with three attempts per pair. Include `--output` to prepare a submission from a released task version, or omit it for a terminal-only check during development.

```sh
npm run benchmark -- --agent "$AGENT_ID" --live --model "$MODEL_ID" \
  --task all --task-version 0.3.0 --architecture all --repeat 3 --seed full-comparison \
  --output .runs/full-comparison
```

Use one architecture slug, a comma-separated list, or `all`. Task selection also accepts a comma-separated list or `all`. Each attempt uses a fresh workspace and session. The runner consumes provider telemetry, captures the patch and evaluates it independently. When you explicitly save a local batch, its report shows failed, missing and passing attempts. The prepared public batch retains only the artifacts of passing runs from a released task version. [Contribution guide](../CONTRIBUTING.md)

Each saved run has a manifest, metrics, test evidence, patch, sanitized telemetry and summary. Unavailable metrics appear as `null` or N/A. Use local mode for your own work. Its directory separation relies on the host's controls. [Runtime and isolation](../benchmark/README.md)

Hold the agent, exact model, tool settings and task version fixed across architectures. The default is `0.3.0`. For T001 it gives all six backends the same `Expense.percentages` type. Earlier versions remain selectable for diagnosis. Official statistics describe completed implementations. [Task prompts](../tasks/README.md)

## Orchestrator prompt to copy

To contribute with a coding agent, clone the repo and ask it to "do a contributor run using AGENT_ID and MODEL_ID, and open a results PR". Replace the two placeholders with your chosen adapter and model. The agent follows [Contributor run](../README.md#contributor-run) from setup to pull request. For a custom design, use this prompt:

> Read AGENTS.md, docs/BENCHMARK_PARTICIPANT.md and the selected adapter guide. Use the offline example without `--output` unless I request a real run or saved local diagnostics. For a participant-authorized run, use the task version, exact model, architectures, repeat count and seed I supply. Report failed checks in chat. Prepare a public batch only when I request it, its version is released and it contains passing runs. Keep failed artifacts local and ask for explicit authorization before publishing.

Manually orchestrated experiments must be identified as human/manual. The automatic submission path covers recorded adapter runs. If you run an agent manually, keep it separate and treat unsupported metrics as unknown. Agent self-estimates are not measured telemetry.
