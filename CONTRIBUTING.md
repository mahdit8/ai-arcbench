# Contributing to AI ArcBench

Run `npm ci`, `npm run check` and `npm test` before opening a pull request. Follow the architecture contract and existing milestone instructions.

## Benchmark runs

Run a frozen design with the model and budget approved for your environment. Keep all attempts, including failures. From the root:

```sh
npm run submissions -- --run .runs/<run-id>
npm run submissions -- --run .runs/<run-id> --prepare <github-handle>
```

Review the generated directory under `submissions/<year>/<handle>/<run-id>/`. Include the six artifact files together. Check the patch for private data and credentials before sharing. Submit run artifacts in a dedicated pull request. Treat accepted run directories as immutable. The preparation command writes local files.

The CI job reads strings and Git blobs from the proposed revision while running code from the base revision. It verifies hashes, schema, path scope and patch applicability. With the repository's `ARCBENCH_EVALUATOR_IMAGE` variable set to a trusted Node digest, the same job reruns the patch evaluator in isolated containers. Test reproduction corroborates behavior. The provider telemetry remains self-reported.

## Architectures, tasks and adapters

Use a separate PR for a new architecture, task or adapter. An architecture must preserve the REST contract and baseline suite. A task needs a versioned prompt, clear workspace scope, an independent acceptance suite and a pinned starting revision. An adapter needs a documented telemetry contract, sanitized output, timeouts, explicit opt-in for paid calls and offline tests.

## Generated results

Run `npm run results` to regenerate JSON, CSV, Markdown and the README summary from the current submissions. Actions produces a report artifact for changes on main. Incorporate tracked report updates in a maintainer PR. Protect the main branch and require review from the configured code owner after the repository is set up.
