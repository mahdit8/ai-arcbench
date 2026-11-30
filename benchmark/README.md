# Benchmark runtime

Install the pinned Node version from `.nvmrc`, npm, Git, and a `tar` command. Use a clone with the frozen baseline commit in its history. From the repository root, run `npm ci`. The application, tests, artifact validator and offline runner need no model account.

## Offline verification

```sh
npm run benchmark -- --list-agents
npm run benchmark -- --task all --architecture all --repeat 1 --seed local-check
npm run benchmark -- --task all --architecture simple-monolith --mock-reference
```

The default mock leaves the baseline untouched. Baseline, architecture and scope checks should pass, and each feature acceptance check should reject the unchanged candidate. The reference fixture verifies the success path. Both modes produce synthetic artifacts under `.runs/` and use no provider.

## Run and evaluate a task

Choose an adapter with `--agent`, the adapter's exact model identifier with `--model`, and one of T001, T007, T015 or `all` with `--task`. Choose one of the profile slugs listed in [architecture profiles](../specification/architecture-profiles.md) a comma-separated list, or `all` with `--architecture`. Record a seed and use `--repeat` to repeat each selected task/profile. `--output` selects the artifact directory. [Claude Code instructions](../agents/claude-code/README.md) show the opt-in command for a participant.

The runner creates a fresh temporary workspace for each attempt from the task's pinned commit. It copies only the selected backend and its shared contract, fixtures and runtime dependencies. The evaluator and its tests live outside that workspace. A separate Git index captures changes. Execution is sequential and reproducible from the seed. The independent evaluator checks patch scope, baseline behavior, architecture boundaries and task acceptance. Failure and timeout records are retained. The runner prints the batch directory containing the structured matrix, all attempt references, the batch report and generated PR title/body. Validate it with `npm run submissions -- --batch PRINTED_BATCH_DIRECTORY`. See the [participant guide](../docs/BENCHMARK_PARTICIPANT.md) for full commands.

## Isolation and telemetry

`local-workspace` is the default for development and participant runs. Directory separation and Node's candidate test permissions limit ordinary file access. They are not a security sandbox. The local agent runs with the participant's OS access. Use local evaluation for your own experiments and trusted fixtures. Review patches before submitting them. To independently rerun an untrusted contribution, use the container evaluator, which has loopback only, a low-privilege candidate process and read-only source. CI uses only trusted base code to validate submitted artifacts.

Implementation tokens add uncached input, output, cache reads and cache writes when all four are reported. The independent evaluator uses zero model tokens when it runs. Combined tokens add both phases. Skipped evaluation and missing telemetry stay unknown. An architecture sum uses every attempt in its matched group and requires a complete set of counts. Missing metrics remain null. The runner independently measures wall time and stores only filtered metadata and a normalized result record. The manifest records the selected adapter, exact requested and observed model IDs, versions, settings, isolation mode, seed and baseline. Reports keep isolation modes in separate groups.

For an optional container run, follow the adapter's container instructions. To run a credential-free container evaluator preflight, use `npm run submissions -- --run <trusted-reference-run-directory> --evaluator-image <local-node-image-id>` on a mock-reference artifact. Repeat with one unchanged baseline artifact. The local Claude protocol is verified with an offline CLI fixture. Live provider behavior and the optional container path await participant verification.
