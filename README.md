# AI ArcBench

AI ArcBench measures how software architecture affects coding agents. SplitBill gives each backend the same expense-sharing behavior and REST contract.

## For coding agents

When asked to check this project, start at the repository root. Read [AGENTS.md](AGENTS.md) for repository rules and [PROJECT_SPEC.md](PROJECT_SPEC.md) for the expected behavior. Use the Node version in `.nvmrc`, install dependencies with `npm ci` if needed, and use a checkout containing the pinned baseline commit.

Run these checks in order:

```sh
npm run check
npm test
npm run submissions
npm run benchmark -- --agent mock --task all --architecture all --seed agent-check
npm run benchmark -- --agent mock --task all --architecture simple-monolith --mock-reference
```

- In the first benchmark, all six architectures should pass baseline, scope and architecture checks. Feature acceptance should fail on the unchanged baseline for all 18 task and architecture pairs.
- In the reference benchmark, all three tasks should pass with the supplied fixture. If a required check fails, report the command, task, architecture and check that failed. Report the outcome in chat.
- Use terminal-only output for a routine check. Use `--output .runs/<name>` if asked to save local diagnostics. Run a live experiment or push changes only with explicit authorization. For a live comparison, hold the task version, agent, exact model and settings fixed across architectures. Official submissions accept passing runs from released task versions only. [Participant workflow](docs/BENCHMARK_PARTICIPANT.md)

For a requested code change, keep the backends independent and the shared API compatible. Run the relevant checks again, and update [implementation status](docs/IMPLEMENTATION_STATUS.md) with the verified outcome.

## How the benchmark works

![AI ArcBench workflow from a plain-English feature request through six architecture runs, implementation and test tokens, and accepted benchmark results](docs/benchmark-workflow.svg)

Choose a task to preview the written instructions the agent receives. [Open the interactive guide after running `npm start`](http://127.0.0.1:4310/benchmark-workflow.html).

Contributors select a [versioned task](tasks/README.md). The runner sends its plain-English spec to each fresh agent session. Keep the agent, model, settings and prompt version fixed when comparing architectures.

Official results compare median **implementation tokens** for passing runs on the same released task version. Reports also show **test tokens** and **combined tokens**. The independent tests use **0 model tokens** when they run. Combined values and sums require complete counts.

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
npm run benchmark -- --agent mock --task all --architecture all --seed demo
npm run benchmark -- --agent mock --task all --architecture simple-monolith --mock-reference
```

The first command runs the unchanged baseline and should fail feature acceptance while passing regression checks. The second verifies the evaluator against a reference patch. Both print outcomes without saving result files or calling a model. For local debugging, add an explicit `--output .runs/check`.

Use `npm run benchmark -- --list-agents` to see adapters. The [Claude Code guide](agents/claude-code/README.md) shows how participants choose their own model and run one or all architectures locally. See [benchmark runtime](benchmark/README.md) for execution, telemetry and isolation, and the [adapter guide](agents/README.md) for adding Codex, Gemini CLI or another agent.

## Benchmark results

During development, the official table stays empty. A maintainer opens submissions for a task version by adding it to `benchmark/released-task-versions.json`. Once open, only real runs that pass all required checks are eligible. Failed attempts stay local. A changed prompt, baseline or measurement rule requires a new task version, with its own results.

<!-- ARCBENCH_RESULTS_START -->
No eligible runs have been accepted yet.
<!-- ARCBENCH_RESULTS_END -->

Compare token consumption across architectures for the same task and model. See [the generated results](results/leaderboard.md), [accepted attempts](results/runs.md), [participant instructions](docs/BENCHMARK_PARTICIPANT.md), [contribution guide](CONTRIBUTING.md) and [methodology](METHODOLOGY.md).
