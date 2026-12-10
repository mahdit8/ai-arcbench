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

### Contributor run

A request to "do a contributor run", "help with the benchmark" or "run ArcBench and submit results" asks for the full flow below. That request authorizes the live run. Ask once before pushing or opening a pull request.

**Use the adapter for the agent you are — do not default to Claude.** Any registered agent can contribute. Run `npm run benchmark -- --list-agents` for the adapter slugs, pick the one matching the agent running this flow, and read that adapter's guide for its exact command, authentication and gotchas.

| Agent | `--agent` slug | Guide |
| --- | --- | --- |
| Claude Code | `claude-code` | [agents/claude-code/README.md](agents/claude-code/README.md) |
| OpenAI Codex | `codex` | [agents/codex/README.md](agents/codex/README.md) |
| another registered agent | run `--list-agents` | `agents/<slug>/README.md` |

No adapter for your agent yet? Add one first — see [Add Codex, Gemini CLI or another agent](agents/README.md).

1. **Model.** Use the exact model ID the person names. Otherwise ask once which model *your* agent should use, and pick one that reliably completes the tasks (smaller or faster models can run for hours and pass nothing). Use that model for the whole batch.
2. **Setup.** Use Node from `.nvmrc`, run `npm ci`, and confirm your own agent's CLI is installed and signed in (its `--version` and login flow, per your adapter guide). The workspace for each run is built with `git archive` from the task's pinned baseline commit, so the checkout must contain it: on a shallow clone run `git fetch --unshallow` first.
3. **Offline checks.** Run the two mock benchmark commands above. Stop and report if a check behaves differently than described.
4. **Live run.** Tell the person it runs unattended for a few hours (longer for slower models), then run it with your adapter slug, your model, their GitHub handle and today's date in the seed. Apply any agent-specific environment your adapter guide lists (for example, Claude Code needs `ANTHROPIC_SMALL_FAST_MODEL=MODEL_ID` so a background helper model does not fail the exact-model check).

   ```sh
   npm run benchmark -- --agent SLUG --live --model MODEL_ID \
     --task all --task-version 0.3.0 --architecture all --repeat 3 \
     --seed HANDLE-YYYYMMDD --output .runs/HANDLE-YYYYMMDD
   ```

   `--task all --architecture all` records one batch. Do not edit the workspace or help the agent during the run.
5. **Report.** Show passed and failed counts for each task and architecture from the printed batch report. Keep failed artifacts local.
6. **Submit.** If any run passed, follow the [contribution guide](CONTRIBUTING.md#benchmark-runs): fork if needed, branch, validate and `--prepare` the batch, and check the patches for private data. Ask once, then commit only `submissions/`, push to the person's fork, and open a pull request to `mahdit83/ai-arcbench` with the generated title and body. Use `gh` if it is signed in. Otherwise give the person the remaining commands. If nothing passed, submit nothing and say so.

If a step fails: a silent `runner_error` on a fresh workspace usually means a shallow checkout (see step 2). If `--prepare` reports "not open for public results", the task version is not listed in `benchmark/released-task-versions.json`; stop and tell the owner rather than changing the released set.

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
| Task | Architecture | Model | Permission mode | Isolation | Passed runs | Median impl. | Median test | Median combined | Combined sum |
| --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| T001 0.3.0 | clean | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 64668 | 0 | 64668 | 64668 |
| T001 0.3.0 | clean | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 69414 | 0 | 69414 | 69414 |
| T001 0.3.0 | hexagonal | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 147735 | 0 | 147735 | 147735 |
| T001 0.3.0 | hexagonal | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 91497 | 0 | 91497 | 91497 |
| T001 0.3.0 | layered | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 70678 | 0 | 70678 | 70678 |
| T001 0.3.0 | modular-monolith | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 69431 | 0 | 69431 | 69431 |
| T001 0.3.0 | modular-monolith | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 77913 | 0 | 77913 | 77913 |
| T001 0.3.0 | simple-monolith | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 54620 | 0 | 54620 | 54620 |
| T001 0.3.0 | simple-monolith | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 73829 | 0 | 73829 | 73829 |
| T001 0.3.0 | vertical-slice | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 140617 | 0 | 140617 | 140617 |
| T001 0.3.0 | vertical-slice | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 95104 | 0 | 95104 | 95104 |
| T007 0.3.0 | clean | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 319577 | 0 | 319577 | 319577 |
| T007 0.3.0 | clean | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 304031 | 0 | 304031 | 304031 |
| T007 0.3.0 | hexagonal | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 394797 | 0 | 394797 | 394797 |
| T007 0.3.0 | hexagonal | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 336659 | 0 | 336659 | 336659 |
| T007 0.3.0 | layered | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 253366 | 0 | 253366 | 253366 |
| T007 0.3.0 | layered | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 226563 | 0 | 226563 | 226563 |
| T007 0.3.0 | modular-monolith | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 216101 | 0 | 216101 | 216101 |
| T007 0.3.0 | modular-monolith | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 211084 | 0 | 211084 | 211084 |
| T007 0.3.0 | simple-monolith | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 271920 | 0 | 271920 | 271920 |
| T007 0.3.0 | simple-monolith | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 111077 | 0 | 111077 | 111077 |
| T007 0.3.0 | vertical-slice | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 431305 | 0 | 431305 | 431305 |
| T007 0.3.0 | vertical-slice | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 280619 | 0 | 280619 | 280619 |
| T015 0.3.0 | clean | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 75054 | 0 | 75054 | 75054 |
| T015 0.3.0 | hexagonal | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 44977 | 0 | 44977 | 44977 |
| T015 0.3.0 | hexagonal | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 99612 | 0 | 99612 | 99612 |
| T015 0.3.0 | layered | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 57934 | 0 | 57934 | 57934 |
| T015 0.3.0 | modular-monolith | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 42838 | 0 | 42838 | 42838 |
| T015 0.3.0 | modular-monolith | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 59358 | 0 | 59358 | 59358 |
| T015 0.3.0 | simple-monolith | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 47195 | 0 | 47195 | 47195 |
| T015 0.3.0 | simple-monolith | claude-sonnet-4-6 | acceptEdits | local-workspace | 1 | 49888 | 0 | 49888 | 49888 |
| T015 0.3.0 | vertical-slice | claude-opus-4-8 | acceptEdits | local-workspace | 1 | 49341 | 0 | 49341 | 49341 |
<!-- ARCBENCH_RESULTS_END -->

Compare token consumption across architectures for the same task and model. See [the generated results](results/leaderboard.md), [accepted attempts](results/runs.md), [participant instructions](docs/BENCHMARK_PARTICIPANT.md), [contribution guide](CONTRIBUTING.md) and [methodology](METHODOLOGY.md).
