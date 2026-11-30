# AI ArcBench

AI ArcBench measures how software architecture affects coding agents. SplitBill gives each backend the same expense-sharing behavior and REST contract.

## How the benchmark works

![AI ArcBench workflow from a plain-English feature request through six architecture runs, implementation and test tokens, and accepted benchmark results](docs/benchmark-workflow.svg)

Choose a task to preview the written instructions the agent receives. [Open the interactive guide after running `npm start`](http://127.0.0.1:4310/benchmark-workflow.html).

Contributors select a [versioned task](tasks/README.md). The runner sends its plain-English spec to each fresh agent session. Keep the agent, model, settings and prompt version fixed when comparing architectures.

Compare median **implementation tokens** across all attempts with complete usage, including failed attempts. Pass rates sit alongside usage so readers can see where the feature was completed. Reports also show **test tokens** and **combined tokens**. The independent tests use **0 model tokens** when they run. The combined value is the sum of the two phases. It stays unavailable if either phase count is unavailable. Architecture-level sums require complete counts across the matched attempts.

## Run locally

Use Node 22.23.5 from `.nvmrc`, npm, Git and `tar`. From the project root, run:

```sh
npm ci
npm start
```

Open http://127.0.0.1:4310. Choose any of the six architectures in the header. Each backend starts with its own copy of the Japan Trip fixture. **Reset demo data** replaces the selected backend's data.

`npm test` runs architecture dependency checks and independent HTTP contract tests. `npm run check` runs strict TypeScript checks. To run a backend separately, use `npm start --workspace @arcbench/<profile>`. Start the shared UI separately with `npm start --workspace @arcbench/web`.

Root startup accepts `WEB_PORT`, `MONOLITH_PORT`, `LAYERED_PORT`, `CLEAN_PORT`, `HEXAGONAL_PORT`, `VERTICAL_SLICE_PORT` and `MODULAR_MONOLITH_PORT`. Set `PORT` to override a standalone service's port and configure the web server's backend endpoints with their respective environment variables. `ARCBENCH_DATA_DIR` overrides the per-process default `.data/` directory. Set an absolute path to use the same location with root and standalone commands.

The [OpenAPI contract](specification/openapi.yaml), [business rules](specification/business-rules.md) and [architecture profiles](specification/architecture-profiles.md) define the baseline. See [implementation status](docs/IMPLEMENTATION_STATUS.md) for verified features.

## Run an offline benchmark

```sh
npm run benchmark -- --task all --architecture all --seed demo
npm run benchmark -- --task all --architecture simple-monolith --mock-reference
```

The first command runs the unchanged baseline and should fail feature acceptance while passing regression checks. The second verifies the evaluator against a reference patch. Both write synthetic artifacts under `.runs/`. They make no model calls and provide no research evidence.

Use `npm run benchmark -- --list-agents` to see adapters. The [Claude Code guide](agents/claude-code/README.md) shows how participants choose their own model and run one or all architectures locally. See [benchmark runtime](benchmark/README.md) for execution, telemetry and isolation, and the [adapter guide](agents/README.md) for adding Codex, Gemini CLI or another agent.

## Benchmark results

<!-- ARCBENCH_RESULTS_START -->
No eligible runs have been accepted yet.
<!-- ARCBENCH_RESULTS_END -->

Compare token consumption across architectures for the same task and model. See [the generated results](results/leaderboard.md), [accepted attempts](results/runs.md), [participant instructions](docs/BENCHMARK_PARTICIPANT.md), [contribution guide](CONTRIBUTING.md) and [methodology](METHODOLOGY.md).
