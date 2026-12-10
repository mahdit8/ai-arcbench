# AI ArcBench

Keep replies to Mahdi short and plain. Put technical details in project notes.

Read PROJECT_SPEC.md before implementation and update docs/IMPLEMENTATION_STATUS.md with verified results. Follow the milestone order in Linear project P-NOR-2.

Keep each backend's business logic independent. Share the HTTP contract, tooling and black-box tests. Preserve baseline behavior and keep challenge features out of it.

Keep evaluators outside agent-writable workspaces. Use regular application tests and deterministic offline fixtures to verify the framework. Implementation and maintenance sessions do not run real AI experiments. A participant's request to do a contributor run is a participant session: follow [Contributor run](README.md#contributor-run). Participants choose their agent, exact model and authentication independently. Use fresh local temporary workspaces for participant runs. Validate third-party patches as data and keep their code out of local evaluation. Obtain explicit authorization before remote repository creation, pushes or publication.

For development, omit `--output` so the runner prints results and leaves no result files. Use an explicit `.runs/` output only for local diagnosis or preparation of an authorized submission. Keep failure details and unknown telemetry in local diagnostics. Record and submit only passing runs from task versions published in `benchmark/released-task-versions.json`. New task versions start unpublished. Never combine results from different task versions.

Use the [coding agent checklist](README.md#for-coding-agents) to verify this project. Maintain the [runtime guide](benchmark/README.md), [Claude Code guide](agents/claude-code/README.md), and [contribution guide](CONTRIBUTING.md) when changing their workflows.

Test each milestone locally before merging it into main. Begin the next milestone after verifying the merge.
