# AI ArcBench — canonical project specification v0.1

## Current implementation scope

Prepare the framework and reference application. Verify them with application tests and deterministic offline fixtures. Real experiments and research publication belong to participants. Contributors select their own backend, agent, exact model and authentication at run time. Runs use fresh local temporary workspaces and print outcomes unless an explicit output path is provided. Public results open when a maintainer releases a task version. Submission validation checks untrusted patches without executing them.

Status: framework implemented locally. Live research and public release are separate activities. Project name AI ArcBench; proposed GitHub slug ai-arcbench under personal account mahdit83. Public open-source research intended; license MIT proposed, confirm before publishing. No employer code/data or implied endorsement.

## Research objective

Measure how software architecture affects coding-agent token consumption when performing identical changes in behaviorally equivalent software. Track task success, elapsed time, provider-reported cost, quality, regressions and architecture compliance as secondary measures. Secondary metrics: context occupancy, retries, tool calls, human intervention. No predetermined winner. Motivated by Architecture Conference 2026 questions about SOLID, design patterns and AI, and Simon Brown's machine-readable architecture documentation; this is motivation, not proof of novelty or verified quotations. Review related research before publishing.
Separate track: hold code fixed and compare no architecture documentation, ordinary README, AGENTS.md, C4/Structurizr DSL, and C4 + ADR + AGENTS.md; measure context, tokens, latency and task success. Control documentation content and overhead; do not mix with architecture treatment.

## Approved product

SplitBill, a practical group-expense-sharing web app, accessible to everyone; not blockchain-specific. TypeScript/Node.js, six independent backend REST implementations, one common API contract and shared responsive web UI with architecture selector. All six backends and UI start locally together via root npm start; individually runnable too. Initial benchmark adapter Claude Code; design extensible to Codex, Gemini CLI, other models/agents and languages as separate comparison strata. Codex is the implementation assistant, not mandatory for participants. Community may contribute runs, tasks, architectures and adapters via PR. Store submissions separately from immutable baselines.
Proposed technical defaults, not mandates: npm workspaces, supported pinned Node LTS, strict TS, consistent lightweight HTTP framework (e.g. Fastify), SQLite or consistent local persistence isolated per backend, React/Vite or lightweight equivalent; pin lockfile, versions, document choices. The reference app and offline checks run locally with Node and npm. English UI/docs/prompts.

## SplitBill baseline and contract

Create/list groups and members; add expenses with one payer, explicit participant set; equal split; expense history; member balances; record settlements; shared UI for all operations. Use synthetic demo fixtures. No authentication or real money movement required for baseline. Integer minor units, single currency per group, positive amounts, deterministic remainder allocation (stable participant order), validate membership and settlement direction/amount, atomic writes where required, conservation of balances. Specify errors, status codes, IDs, date/time and persistence semantics in OpenAPI and business rules before coding. Expense editing/reversal, permissions and other challenge features excluded. Independent black-box tests with isolated ephemeral storage. UI shows active backend and health, isolates data per backend, equivalent demo seed/reset, no accidental data mixing. Local loopback by default. UI excluded from backend task benchmarks unless explicitly separate track.

## Six architecture profiles

* A01 simple-monolith: direct cohesive code, minimal abstraction, not intentionally poor.
* A02 layered: controller/service/persistence and allowed dependency directions.
* A03 clean: entities/use cases/interface adapters/frameworks; dependencies inward.
* A04 hexagonal: application/domain core, explicit inbound/outbound ports and external adapters.
* A05 vertical-slice: organize by feature/use case, avoid default horizontal layering.
* A06 modular-monolith: explicit domain modules, controlled inter-module contracts, one deployment.
  Microservices future separate track due to network/deployment confounders. Profiles overlap in theory; document operational distinctions especially Clean vs Hexagonal. Same API, behavior, persistence, dependencies where practical, lint/tests, comparable code quality. Do not inflate abstraction or share business-logic code across architectures; shared neutral contracts/tooling/testing allowed. Independently review equivalence and LOC/files/complexity; profile-specific dependency/architecture checks where practical; document coverage.

## Candidate task catalog

T001 percentage split (low); T002 custom amount split (low); T003 recurring expenses (medium); T004 multi-currency (high); T005 exchange rate provider with deterministic mock (medium); T006 expense categories (low); T007 expense editing/reversal (high); T008 debt simplification (high); T009 audit history (medium); T010 group permissions (high); T011 CSV export (low); T012 versioned seeded bug fix (medium); T013 business-rule change (high); T014 behavior-preserving refactor (high); T015 duplicate expense prevention (medium).
MVP pilot proposed T001/T007/T015, not all 15 required immediately. Freeze prompt, task version, acceptance criteria, non-goals, allowed files/tools, independent tests, timeout and any extra task-visible inputs. Each run starts from the pinned baseline and receives the same type declarations for that task version across all architectures. Dependent tasks declare versioned prerequisites in a separate track. No leakage of sibling implementations or evaluator answers. Open-source tests are inspectable; do not claim absolute secrecy. Trusted evaluator from pinned revision runs outside agent's writable workspace. Public tests may coexist with separately supplied evaluator tests.

## Repository and developer experience

Root: AGENTS.md, PROJECT_SPEC.md, README.md, CONTRIBUTING.md, METHODOLOGY.md, LICENSE (confirm license before publishing), package.json, docs/IMPLEMENTATION_STATUS.md.
apps/web; architectures/{simple-monolith,layered,clean,hexagonal,vertical-slice,modular-monolith}; specification/{openapi.yaml,business-rules.md,architecture-profiles.md}; tasks/T001/{prompt.md,task.json,acceptance.md}; tests/{baseline,acceptance,architecture}; benchmark/{runner,collectors,validators,reporters,schemas}; agents/claude-code (future adapters planned); submissions/<year>/<github-handle>/<run-id>; results/{results.json,results.csv,leaderboard.md}; .github/{workflows,PULL_REQUEST_TEMPLATE.md,CODEOWNERS}.
Target commands: npm install; npm start; npm test; npm run benchmark -- --agent claude-code --live --model <exact-model-id> --task T001 --architecture all --repeat 3.
Root start prints URL, checks readiness, handles shutdown, configurable ports and isolated data. Root tests run contract checks for all implemented backends, architecture and runner tests. Offline fixture/mock smoke benchmark without model credentials, marked synthetic and excluded from real results. Model-backed runs are opt-in commands for participants. Framework development uses the offline runner. No fake integrations or misleading empty scaffolding.

## Runner and reproducibility

Adapter interface for invocation, capability discovery, metrics and errors. Use the official Claude Code CLI contract for structured output, authentication, version and cache semantics. Verify the runner with offline fixtures and document unverified provider behavior. Measure elapsed time independently, parse provider-reported metrics (not agent self-estimates). Each execution gets fresh isolated workspace containing only target architecture and approved task-visible fixtures, no sibling code, prior patches, maintainer instructions or unrelated credentials. Separate sessions, identical task prompts/permissions, randomized order, record seed/order and caching/concurrency; independent repetitions (3 pilot, more for substantive claims), no cross-run memory where configurable. Record exact model, provider, agent version/settings, prompt hash, docs condition, baseline commit, task/runner version, environment, timestamps, timeout, intervention. Confine filesystem/network as appropriate; disclose isolation limitations, do not label uncontrolled runs controlled. Evaluation and reporting outside agent write access. Record workspace mode and CLI permissions when reported. Local workspaces are organizational isolation, not a security sandbox. Capture the patch against baseline and independently evaluate. Include failures, cancellations and timeouts when saving local diagnostics. Keep human-assisted runs separate.

## Metrics and analysis

The primary public measure is implementation token consumption per architecture across submitted passing runs with complete usage. A passing run completed with the requested model and passed task acceptance, baseline regression, scope and implemented architecture checks. Keep the task version, language, baseline, exact model, agent, settings and docs condition fixed across architectures. Record sample sizes, medians and dispersion. Use an explicitly saved local report for failed attempts, timeouts and experiment-wide success rates. Collect input, output, cache reads, cache writes, estimated or reported cost, wall and API time, tool calls, files and lines changed, retries, context peak, test outcomes, violations, interventions and exit status when measurable. Preserve provider cache semantics, distinguish cost estimates from billing, and record unknowns as null with a reason.

## Community submissions and CI

Immutable per-run path submissions/<year>/<github-handle>/<run-id>/ with manifest.json, metrics.json, test-results.json, sanitized telemetry.jsonl when available/safe, changes.patch, summary.md. Submission preparation and validation take passing real runs on task versions listed in the maintained release file. A prepared batch retains scheduled slots for which no record is published. New versions enter the release list through a maintainer change. The reporter keeps each version separate. Versioned JSON schemas, unique IDs, artifact hashes, baseline and evaluator versions. No secrets, raw personal data, private prompts, absolute local paths or unsanitized transcripts. Generator prepares reviewable submission; optional GitHub CLI PR after user review, never silently publish. Separate PR types: benchmark results, new architecture, new task, new adapter. New architectures pass baseline tests; new tasks define uniform acceptance across profiles.
CI validates schema/scope/patch applicability/trusted acceptance+regression+architecture tests using base evaluator; no secrets/write token for untrusted code, resource/time limits, no privileged pull_request_target checkout/execution. Protect baseline/tasks/evaluator/workflow/reporting with CODEOWNERS and branch rules when available; document setup, don't claim configured until verified. Test validation cannot authenticate community telemetry. Levels: community-submitted, patch-validated, independently-reproduced; synthetic excluded. Deterministic generator from accepted valid submissions creates results JSON/CSV/Markdown and README table; no direct hand edits, fake rows or cherry-picking. Future GitHub Pages dashboard filters architecture/model/agent/task/language/version/docs/date.

## Delivery sequence

M1: root scaffold, contract/business/profile docs, shared tests; monolith + layered and shared UI, one command launch; verify locally.
M2: remaining four independent backends, six-way parity, architecture checks and baseline metrics; verify simultaneous start.
M3: freeze three independent tasks and verify the runner, Claude Code adapter and structured artifacts with offline fixtures.
M4: submission generation/validation, secure CI, deterministic aggregate outputs, contributor docs, empty real leaderboard; negative tests.
M5: deferred owner-led experiments, analysis and publication; future agents, languages and documentation experiments. This is outside current framework implementation.
Do not assume any milestone complete. Record actual commands/results, remaining tasks, decisions and blockers in docs/IMPLEMENTATION_STATUS.md. No remote publish/push or paid calls until authorized.
