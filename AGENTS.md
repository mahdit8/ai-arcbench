# AI ArcBench

Keep replies to Mahdi short and plain. Put technical details in project notes.

Read PROJECT_SPEC.md before implementation and update docs/IMPLEMENTATION_STATUS.md with verified results. Follow the milestone order in Linear project P-NOR-2.

Keep each backend's business logic independent. Share the HTTP contract, tooling and black-box tests. Preserve baseline behavior and keep challenge features out of it.

Keep evaluators outside agent-writable workspaces. Record failed runs and unknown metrics honestly. Use regular application tests and deterministic offline fixtures to verify the framework. Implementation and maintenance sessions do not run real AI experiments. Participants choose their agent, exact model and authentication independently. Use fresh local temporary workspaces for participant runs. Validate third-party patches as data and keep their code out of local evaluation. Obtain explicit authorization before remote repository creation, pushes or publication.

Use `npm run check`, `npm test`, and the offline benchmark commands in README.md. Maintain the [runtime guide](benchmark/README.md), [Claude Code guide](agents/claude-code/README.md), and [contribution guide](CONTRIBUTING.md) when changing their workflows.

Test each milestone locally before merging it into main. Begin the next milestone after verifying the merge.
