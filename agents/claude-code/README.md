# Claude Code participant guide

The local adapter uses the installed Claude Code CLI and its existing sign-in. Development and offline verification work with just the repository prerequisites in [benchmark runtime](../../benchmark/README.md).

## Prepare your local CLI

1. Install a Claude Code CLI that supports `--safe-mode` and `--permission-prompts`. Use `claude --version` and `claude --help` to check your installation.
2. Sign in using your normal Claude Code account with `claude auth login`, or use your existing authorized provider setup. Check the selected account with `claude auth status`. Normal account sign-in does not require an API key. If your chosen provider uses an API key, set it outside the repository. Credentials belong outside commands, patches and submissions.
3. From a clean checkout, run `npm ci` and the offline smoke command in the [project README](../../README.md). Select the exact model identifier available to your account. Model aliases can resolve to a different reported ID and fail exact-model matching.

[Official Claude Code CLI reference](https://code.claude.com/docs/en/cli-reference) · [Authentication](https://code.claude.com/docs/en/authentication)

## Run your experiment

Replace `EXACT_MODEL_ID` with your selected model identifier. The following starts real model requests when a participant executes it.

```sh
npm run benchmark -- --agent claude-code --live --model EXACT_MODEL_ID \
  --task T001 --architecture all --repeat 3 --seed my-t001-comparison \
  --output .runs/my-t001-comparison
```

Use `--task all` for the full set. Keep the model, CLI version, task version, environment and isolation mode fixed when comparing architectures. Each run starts fresh. The local adapter uses print mode with stream JSON, safe mode, file tools and disabled session persistence. It records the CLI version, model evidence and reported usage. See [benchmark runtime](../../benchmark/README.md) for the workspace limits. The documented CLI protocol and fixture behavior were checked offline. Live authentication and provider responses have not been verified by the project.

## Validate and share results

Use the printed batch directory to validate all its attempts together. The contributor guide covers artifact preparation, generated PR text and GitHub submission. [Contribution guide](../../CONTRIBUTING.md)

## Optional container profile

Build the optional agent image using its [Dockerfile](Dockerfile) and an official Node image pinned by digest. Obtain both immutable local image IDs with `docker image inspect --format '{{.Id}}' IMAGE`. This profile uses an explicitly provided `ANTHROPIC_API_KEY` and the container's bare CLI mode.

Add `--isolation container --agent-image AGENT_LOCAL_ID --evaluator-image EVALUATOR_LOCAL_ID` to the participant command. Keep those images fixed across matched runs and preflight the container evaluator with trusted fixtures. The agent container needs provider network access. The candidate evaluator runs with loopback only. This profile is separate from ordinary local usage.
