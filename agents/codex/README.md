# Codex CLI participant guide

The `codex` adapter drives the installed [OpenAI Codex CLI](https://developers.openai.com/codex/) in non-interactive mode and uses its existing sign-in. Development and offline verification work with just the repository prerequisites in [benchmark runtime](../../benchmark/README.md).

## Prepare your local CLI

1. Install the Codex CLI and confirm `codex --version` works. The adapter also checks that `codex exec --help` lists `--json`.
2. Sign in with your normal account (`codex login`) or set `OPENAI_API_KEY` outside the repository. Credentials belong outside commands, patches and submissions.
3. From a clean checkout, run `npm ci` and the offline smoke command in the [project README](../../README.md). Select the exact model identifier available to your account (for example `gpt-5-codex`). Model aliases can resolve to a different reported ID.

## Run your experiment

Replace `EXACT_MODEL_ID` with your selected model identifier. This starts real model requests. Omit `--output` for a terminal-only development check.

```sh
npm run benchmark -- --agent codex --live --model EXACT_MODEL_ID \
  --task T001 --task-version 0.3.0 --architecture all --repeat 3 --seed my-t001-comparison \
  --output .runs/my-t001-comparison
```

The adapter runs `codex --ask-for-approval never exec --sandbox workspace-write --json --skip-git-repo-check --model EXACT_MODEL_ID -` on current CLIs and uses `--full-auto` on versions that advertise it. It passes the task prompt on stdin inside a fresh per-run workspace with Git metadata stored outside the workspace, and uses `--ephemeral` when available. It records the CLI version, reported token usage and outcome. Keep the model, CLI version, task version, environment and isolation mode fixed when comparing architectures.

## Known limitations (live-unconfirmed)

- **Observed model is flag-asserted, not telemetry-verified.** Codex `exec --json` does not emit the model id in its events, so the adapter records the requested `--model` as the observed model. This passes the exact-model gate on the assumption that `codex exec` runs exactly the requested model with no background helper. If a future CLI build emits the model in its JSONL, the parser prefers that value. **Confirm on the first real run** that the intended model is used.
- **Token mapping:** `turn.completed.usage` reports total input and output. ArcBench subtracts reported cache reads and writes from input to count each category once. Older CLIs may omit cache writes. Missing fields and per-run cost remain unknown (`null`).
- The documented CLI protocol and fixture behavior were checked offline. Live authentication and provider responses have not been verified by the project.

## Validate and share results

Use the printed batch directory to validate saved attempts together. Official submission preparation takes only passing runs on a released task version. Keep unsuccessful attempt details local. [Contribution guide](../../CONTRIBUTING.md)
