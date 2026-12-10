# Gemini CLI participant guide

The `gemini` adapter drives the installed [Gemini CLI](https://geminicli.com/) in headless mode and uses its existing sign-in. Development and offline verification work with just the repository prerequisites in [benchmark runtime](../../benchmark/README.md).

## Prepare your local CLI

1. Install the Gemini CLI and confirm `gemini --version` works. The adapter also checks that `gemini --help` lists `--output-format`.
2. Sign in with your normal Google account, or set `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) outside the repository. For Vertex set `GOOGLE_GENAI_USE_VERTEXAI=true`. Credentials belong outside commands, patches and submissions.
3. From a clean checkout, run `npm ci` and the offline smoke command in the [project README](../../README.md). Select the exact model identifier available to your account (for example `gemini-2.5-pro`). Model aliases can resolve to a different reported ID.

## Run your experiment

Replace `EXACT_MODEL_ID` with your selected model identifier. This starts real model requests. Omit `--output` for a terminal-only development check.

```sh
npm run benchmark -- --agent gemini --live --model EXACT_MODEL_ID \
  --task T001 --task-version 0.3.0 --architecture all --repeat 3 --seed my-t001-comparison \
  --output .runs/my-t001-comparison
```

The adapter invokes `gemini --output-format json --approval-mode yolo --model EXACT_MODEL_ID --prompt <task>` inside the fresh per-run workspace. `--approval-mode yolo` applies file edits without approval prompts. It records the CLI version, reported token usage and outcome. Keep the model, CLI version, task version, environment and isolation mode fixed when comparing architectures.

## Known limitations (live-unconfirmed)

- **Token mapping tolerates two `stats` shapes.** The `--output-format json` object is parsed for both the flat form (`prompt_tokens`, `candidate_tokens`, `cached_tokens`, `model`) and the nested form (`stats.models[name].tokens.{prompt,candidates,cached}`). Confirm which your CLI version emits on the first real run.
- **Model id** comes from `stats` when present, otherwise falls back to the requested `--model`. Cache-write tokens, per-run cost, turn and tool counts are not mapped and record as unknown (`null`).
- The documented CLI protocol and fixture behavior were checked offline. Live authentication and provider responses have not been verified by the project.

## Validate and share results

Use the printed batch directory to validate saved attempts together. Official submission preparation takes only passing runs on a released task version. Keep unsuccessful attempt details local. [Contribution guide](../../CONTRIBUTING.md)
