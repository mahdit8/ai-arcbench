# Contributing to AI ArcBench

Run `npm ci`, `npm run check` and `npm test` before opening a pull request. Follow the architecture contract and existing milestone instructions.

## Benchmark runs

Follow the [Claude Code participant guide](agents/claude-code/README.md) to choose your model and run against one profile or all six. For example, a single task with three repetitions over all six profiles produces 18 attempt folders. Keep failed attempts from the same design.

Prepare a batch from the output directory you chose. Replace `YOUR_GITHUB_HANDLE` with your lowercase GitHub handle.

```sh
git switch -c submit/my-t001-comparison
for run in .runs/my-t001-comparison/*; do
  npm run submissions -- --run "$run" --prepare YOUR_GITHUB_HANDLE || break
done
git status --short
```

To validate an individual attempt without preparing it, run `npm run submissions -- --run .runs/<run-id>`. The validator checks metadata, hashes, patch scope and applicability. The manifest records whether the participant used a local workspace or containers.

Review the generated files under `submissions/<year>/<handle>/<run-id>/` for private data and credentials. Stage the complete run directories, commit them, push the branch to your fork, and open a dedicated GitHub pull request to the project. The GitHub web interface or `gh pr create --fill` can open the PR. Include up to 20 complete runs per PR and split larger designs across PRs. Accepted run directories are immutable. Synthetic runs are for verification and are excluded from submissions.

The CI job reads strings and Git blobs from the proposed revision while running code from the base revision. It verifies hashes, schema, path scope and patch applicability. With the repository's `ARCBENCH_EVALUATOR_IMAGE` variable set to a trusted Node digest, the same job reruns the patch evaluator in isolated containers. Test reproduction corroborates behavior. The provider telemetry remains self-reported.

## Architectures, tasks and adapters

Use a separate PR for a new architecture, task or adapter. An architecture must preserve the REST contract and baseline suite. A task needs a versioned prompt, clear workspace scope, an independent acceptance suite and a pinned starting revision. An adapter needs a documented telemetry contract, sanitized output, timeouts, explicit opt-in for paid calls and offline tests.

## Generated results

Run `npm run results` to regenerate JSON, CSV, Markdown and the README summary from the current submissions. Actions produces a report artifact for changes on main. Incorporate tracked report updates in a maintainer PR. Protect the main branch and require review from the configured code owner after the repository is set up.
