# Agent adapters

Agents working on the benchmark follow `AGENTS.md`. Use terminal-only offline verification during development by omitting `--output`. Official result preparation is limited to passing runs on released task versions. Keep failure diagnostics local.

Use `npm run benchmark -- --list-agents` to see the registered adapters. Follow your adapter's guide for local setup, then use the shared [participant workflow](../docs/BENCHMARK_PARTICIPANT.md) to run, validate and submit a batch.

| Adapter | `--agent` value |
| --- | --- |
| [Claude Code](claude-code/README.md) | `claude-code` |
| [Codex](codex/README.md) | `codex` |
| [Gemini CLI](gemini/README.md) | `gemini` |

Use `--agent mock` for an offline fixture.

## Add another agent

1. Add a TypeScript adapter under `agents/<agent-slug>/`. Implement the [agent interface](../benchmark/runner/agent.ts) and register it in [the adapter registry](../benchmark/runner/adapters.ts). The CLI uses the registered slug with `--agent` and passes the participant's model identifier through unchanged.
2. In `prepare()`, detect the CLI and record the version and non-secret settings. Support the usual local authentication flow for that tool. Read current official CLI documentation when implementing its arguments and telemetry parser.
3. In `run()`, start a fresh session with the supplied prompt, target cwd, timeout and abort signal. Return normalized usage, any exact observed model IDs, elapsed milliseconds, exit status and outcome. Map input, output and cache categories to mutually exclusive counts. Use null for unreported quantities.
4. Store only sanitized metadata. Leave candidate selection, scope checks, trusted evaluation and publishing to the existing runner and submission tooling. Document local host access and the permissions your adapter records.
5. Add deterministic parser fixtures and a fake CLI invocation test. Document unverified live integration behavior and add the setup guide to the table above. Send the adapter in its own PR.
