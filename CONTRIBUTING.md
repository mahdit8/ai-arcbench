# Contributing to AI ArcBench

Run `npm ci`, `npm run check` and `npm test` before opening a pull request. Follow the architecture contract and existing milestone instructions.

## Benchmark runs

Use the [participant guide](docs/BENCHMARK_PARTICIPANT.md) to run an experiment. Official submission preparation is available for versions listed in `benchmark/released-task-versions.json`. Before a release, run without `--output` to see the outcome in the terminal. An explicit `.runs/` output is available for local debugging.

Use the same agent, model, settings and task version across architectures. For an approved release, supply `--output` and retain the printed batch directory. One PR covers one batch and its passing run artifacts. Preparation removes failed run details and preserves the corresponding slots without IDs, patches or telemetry. An all-failed batch stays local. [Task catalog](tasks/README.md)

Replace the example values below. Start from a fork for pushes.

```sh
git switch -c submit/my-t001-comparison
local_batch=.runs/t001-comparison/.batches/BATCH_ID
npm run submissions -- --batch "$local_batch"
npm run submissions -- --batch "$local_batch" --prepare YOUR_GITHUB_HANDLE
git status --short
```

The command prints the prepared batch path. Review the batch report and every generated run under `submissions/`. Inspect patches for private data, credentials and human assistance. Stage the complete batch and its run directories. Keep other changes out of the PR. For a checkout with a clean submissions tree before preparation:

```sh
git add -- submissions/
git commit -m "Add T001 benchmark batch"
git push -u origin submit/my-t001-comparison
```

On GitHub, open a PR from your fork's branch to the project's main branch. For a body with links pinned to your fork's committed revision:

```sh
prepared_batch=submissions/UTC_YEAR/YOUR_GITHUB_HANDLE/batches/BATCH_ID
npm run --silent submissions -- --pr-body "$prepared_batch"   --head-repo YOUR_GITHUB_HANDLE/YOUR_FORK_NAME --head-sha "$(git rev-parse HEAD)" > .runs/pr-body.md
```

Copy `pr-title.txt` from the prepared batch and paste `.runs/pr-body.md` into GitHub, or use the optional GitHub CLI:

```sh
gh pr create --title "$(cat "$prepared_batch/pr-title.txt")" --body-file .runs/pr-body.md
```

Review the selected base and head before submitting. Accepted runs and batch records are immutable. Synthetic runs stay local. To inspect one attempt without staging it, use `npm run submissions -- --run RUN_DIRECTORY`.

The CI job reads strings and Git blobs from the proposed revision while running code from the base revision. It checks release eligibility, passing status, hashes, schema, path scope and patch applicability. Treat submitted test evidence and provider telemetry as self-reported. Proposed patches are checked as data.

## Architectures, tasks and adapters

Use a separate PR for a new architecture, task or adapter. An architecture must preserve the REST contract and baseline suite. A task needs a versioned prompt, clear workspace scope, an independent acceptance suite and a pinned starting revision. An adapter needs a documented telemetry contract, sanitized output, timeouts, explicit opt-in for paid calls and offline tests.

## Generated results

Run `npm run results` to regenerate aggregate JSON, CSV, Markdown, the detailed per-run index and the README summary from the current submissions. Actions produces a report artifact for changes on main. Incorporate tracked report updates in a maintainer PR. Protect the main branch and require review from the configured code owner after the repository is set up.

When approving a release, add the tested task version to `benchmark/released-task-versions.json` in a maintainer change. Start an upgrade with a new task version. Once released, results for the upgrade appear in separate groups beside any retained results from earlier releases.
