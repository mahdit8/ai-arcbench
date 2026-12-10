# Claude Code participant guide

The local adapter uses the installed Claude Code CLI and its existing sign-in. Development and offline verification work with just the repository prerequisites in [benchmark runtime](../../benchmark/README.md).

## Prepare your local CLI

1. From the repo, run `nvm install`, `nvm use` and `node -v` if you use nvm. The repo pins Node 22.23.5 in `.nvmrc`. Use `claude --version` and `claude --help` to check that Claude Code supports `--safe-mode`.
2. Sign in using your normal Claude Code account with `claude auth login`, or use your existing authorized provider setup. Check the selected account with `claude auth status`. Normal account sign-in does not require an API key. If your chosen provider uses an API key, set it outside the repository. Credentials belong outside commands, patches and submissions.
3. From a clean checkout, run `npm ci` and the offline smoke command in the [project README](../../README.md). Select the exact model identifier available to your account. Model aliases can resolve to a different reported ID and fail exact-model matching.

[Official Claude Code CLI reference](https://code.claude.com/docs/en/cli-reference) · [Authentication](https://code.claude.com/docs/en/authentication)

## Run your experiment

Replace `EXACT_MODEL_ID` with your selected model identifier. This starts real model requests. The example retains local files for submission on a released task version. Omit `--output` for a terminal-only development check.

```sh
ANTHROPIC_SMALL_FAST_MODEL=EXACT_MODEL_ID npm run benchmark -- --agent claude-code --live --model EXACT_MODEL_ID \
  --task T001 --task-version 0.3.0 --architecture all --repeat 3 --seed my-t001-comparison \
  --output .runs/my-t001-comparison
```

Set `ANTHROPIC_SMALL_FAST_MODEL` to the same model ID as shown. The CLI otherwise invokes a background helper model for small tasks, which makes the observed model impure and fails every run's exact-model check. Use `--task all` for the full set. Keep the model, CLI version, task version, environment and isolation mode fixed when comparing architectures. Each run starts fresh. The local adapter uses print mode with stream JSON, safe mode, file tools and disabled session persistence. It sets `--permission-mode acceptEdits`, so a headless run can apply file edits inside its fresh workspace without approving shell commands. Managed policies can still deny edits. It records the CLI version, model evidence, reported usage, permission mode and denial count when available. Unknown values appear as N/A. If a policy denies edits in a headless run, the resulting attempt may fail acceptance. Compare runs with the same reported mode, CLI version and effective policies. See [benchmark runtime](../../benchmark/README.md) for the workspace limits. The documented CLI protocol and fixture behavior were checked offline. Live authentication and provider responses have not been verified by the project.

## Validate and share results

Use the printed batch directory to validate saved attempts together. Official submission preparation takes only passing runs on a released task version. Keep unsuccessful attempt details local. [Contribution guide](../../CONTRIBUTING.md)
