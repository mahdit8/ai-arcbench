# AI ArcBench

AI ArcBench measures how software architecture affects coding agents. SplitBill gives each backend the same expense-sharing behavior and REST contract.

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
| Task | Architecture | Model | Isolation | Runs | Passed | Failed | Timed out | Median tokens per attempt | Median tokens per success |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| T001 0.1.0 | clean | claude-opus-4-8 | local-workspace | 1 | 0 | 1 | 0 | 133221 | — |
| T001 0.1.0 | clean | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 0 | 86844 | — |
| T001 0.1.0 | clean | claude-haiku-4-5-20251001 | local-workspace | 1 | 0 | 1 | 0 | 299077 | — |
| T001 0.1.0 | hexagonal | claude-opus-4-8 | local-workspace | 1 | 1 | 0 | 0 | 259008 | 259008 |
| T001 0.1.0 | hexagonal | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 0 | 107542 | — |
| T001 0.1.0 | hexagonal | claude-haiku-4-5-20251001 | local-workspace | 1 | 0 | 1 | 0 | 419560 | — |
| T001 0.1.0 | layered | claude-opus-4-8 | local-workspace | 1 | 0 | 1 | 0 | 121759 | — |
| T001 0.1.0 | layered | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 0 | 103102 | — |
| T001 0.1.0 | layered | claude-haiku-4-5-20251001 | local-workspace | 1 | 0 | 1 | 0 | 108390 | — |
| T001 0.1.0 | modular-monolith | claude-opus-4-8 | local-workspace | 1 | 0 | 1 | 0 | 98316 | — |
| T001 0.1.0 | modular-monolith | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 0 | 102715 | — |
| T001 0.1.0 | modular-monolith | claude-haiku-4-5-20251001 | local-workspace | 1 | 0 | 1 | 0 | 150765 | — |
| T001 0.1.0 | simple-monolith | claude-opus-4-8 | local-workspace | 1 | 0 | 1 | 0 | 93085 | — |
| T001 0.1.0 | simple-monolith | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 1 | — | — |
| T001 0.1.0 | simple-monolith | claude-haiku-4-5-20251001 | local-workspace | 1 | 0 | 1 | 0 | 137440 | — |
| T001 0.1.0 | vertical-slice | claude-opus-4-8 | local-workspace | 1 | 0 | 1 | 0 | 144788 | — |
| T001 0.1.0 | vertical-slice | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 0 | 100317 | — |
| T001 0.1.0 | vertical-slice | claude-haiku-4-5-20251001 | local-workspace | 1 | 0 | 1 | 0 | 411479 | — |
<!-- ARCBENCH_RESULTS_END -->

Compare token consumption across architectures for the same task and model. See [the generated results](results/leaderboard.md), [accepted attempts](results/runs.md), [participant instructions](docs/BENCHMARK_PARTICIPANT.md), [contribution guide](CONTRIBUTING.md) and [methodology](METHODOLOGY.md).
