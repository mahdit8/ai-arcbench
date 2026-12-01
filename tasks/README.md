# Benchmark challenges

The candidate catalog is in PROJECT_SPEC.md. Three independent challenges use the six-profile baseline. Each challenge starts fresh from its pinned commit.

| Task | Challenge | Default (0.3.0) | 0.2.0 | 0.1.0 |
| --- | --- | --- | --- | --- |
| T001 | Add percentage-based expense splits | [Prompt](T001/versions/0.3.0/prompt.md) | [Prompt](T001/versions/0.2.0/prompt.md) | [Prompt](T001/prompt.md) |
| T007 | Edit and reverse existing expenses | [Prompt](T007/versions/0.3.0/prompt.md) | [Prompt](T007/versions/0.2.0/prompt.md) | [Prompt](T007/prompt.md) |
| T015 | Prevent duplicate expenses | [Prompt](T015/versions/0.3.0/prompt.md) | [Prompt](T015/versions/0.2.0/prompt.md) | [Prompt](T015/prompt.md) |

Version 0.2.0 clarifies inputs, edge cases and expected behavior with examples. Version 0.3.0 names the writable area explicitly. For T001 it also gives every backend the same optional `Expense.percentages` type in the workspace copy of the shared contract. The declaration supplies no runtime behavior. All three versions use the same pinned commit, timeout, patch scope and evaluator. Use `--task-version` to select a revision. The runner records the revision, prompt digest, and any additional input digest. Compare architectures within one revision.

The agent sees the prompt and the target backend with its necessary shared dependencies. An independent evaluator runs the acceptance cases and baseline checks from outside the agent's writable workspace. Each task has a fixed timeout. Live runs require an explicit opt-in.

The reference patch under tests/fixtures verifies the evaluator against a working local candidate. Neither the patch nor the evaluator is in the agent input.
