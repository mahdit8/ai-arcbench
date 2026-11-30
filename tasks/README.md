# Benchmark challenges

The candidate catalog is in PROJECT_SPEC.md. Three independent challenges use the six-profile baseline. Each challenge starts fresh from its pinned commit.

| Task | Challenge | Default prompt (0.2.0) | Original prompt (0.1.0) |
| --- | --- | --- | --- |
| T001 | Add percentage-based expense splits | [Read](T001/versions/0.2.0/prompt.md) | [Read](T001/prompt.md) |
| T007 | Edit and reverse existing expenses | [Read](T007/versions/0.2.0/prompt.md) | [Read](T007/prompt.md) |
| T015 | Prevent duplicate expenses | [Read](T015/versions/0.2.0/prompt.md) | [Read](T015/prompt.md) |

Version 0.2.0 clarifies inputs, edge cases and expected behavior with examples. Both versions use the same baseline, timeout, patch scope and evaluator. Use `--task-version 0.1.0` to replay the original input. The runner records the version and prompt digest. Compare architectures within one revision.

The agent sees the prompt and the target backend with its necessary shared dependencies. An independent evaluator runs the acceptance cases and baseline checks from outside the agent's writable workspace. Each task has a fixed timeout. Live runs require an explicit opt-in.

The reference patch under tests/fixtures verifies the evaluator against a working local candidate. Neither the patch nor the evaluator is in the agent input.
