# Benchmark challenges

The candidate catalog is in PROJECT_SPEC.md. Three independent v0.1.0 challenges use the six-profile baseline. Each challenge starts fresh from its pinned commit.

| Task | Challenge |
| --- | --- |
| T001 | Add percentage-based expense splits |
| T007 | Edit and reverse existing expenses |
| T015 | Prevent duplicate expenses |

The agent sees the prompt and the target backend with its necessary shared dependencies. An independent evaluator runs the acceptance cases and baseline checks from outside the agent's writable workspace. The task manifests default to a zero-dollar budget. Any live pilot needs an explicit budget and approval.

The reference patch under tests/fixtures verifies the evaluator against a working local candidate. Neither the patch nor the evaluator is in the agent input.
