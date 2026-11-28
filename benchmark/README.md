# Benchmark runtime

The runner gets each target from the commit pinned by its task. It copies only one backend, the shared API shapes, synthetic fixtures and necessary transport/storage support. A separate Git index captures changes. The evaluator gets a fresh data directory for each suite and checks scope, baseline behavior, architecture boundaries and task acceptance.

Execution order is reproducible from the seed. Runs are sequential and fresh. The outputs retain failures. Provider-specific token counts and the client-reported dollar estimate stay separate from wall time. The artifact contains a filtered result record and never stores raw Claude messages, tool inputs or command output.

## Claude Code adapter

The adapter targets Claude Code 2.1.330. It uses [Claude Code print mode and stream JSON](https://code.claude.com/docs/en/cli-reference). Costs come from the reported estimate and are distinct from billed cost. [Claude token accounting](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) differentiates uncached input from cache reads and writes.

The container lane is implemented and requires an end-to-end preflight on a Docker host. Build the agent image from `agents/claude-code/Dockerfile` with an official Node 22.23.5 image pinned by digest. Preload an official Node 22.23.5 evaluator image. Obtain local immutable `sha256:` image IDs with `docker image inspect`. Keep the dependency installation and the evaluator commit fixed across matched runs.

The agent container receives the approved API key, read-only shared input and a writable mount for the single backend directory. It runs with a temporary home and Claude file tools only. The evaluator container has no network interface except loopback and receives no API key. The candidate runs under an unprivileged UID with a read-only source mount. The approved agent container still needs network access to reach the provider. Restrict outbound traffic on the pilot host if the research setting requires endpoint-level enforcement.

With approval for the model and finite USD budget, the operator supplies `--agent claude-code --live --model <dated-id> --agent-image <local-id> --evaluator-image <local-id> --budget-usd <per-run-cap> --max-total-usd <total-cap>` plus design options. The total checks planned client caps before launch. Provider costs can overshoot a client cap on the final API request. Set a provider-side spend limit and leave headroom. The offline fixture uses Node's permission model as a local guardrail for trusted code. Use the container evaluator for generated or contributed patches.

For a credential-free container preflight, validate a reference artifact with `npm run submissions -- --run <reference-run-directory> --evaluator-image <local-node-image-id>`. Repeat on one unchanged baseline artifact to verify that the trusted evaluator reproduces both passing and failing cases.
