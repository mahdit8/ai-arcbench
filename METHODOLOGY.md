# AI ArcBench methodology

AI ArcBench measures how software architecture affects the tokens a coding agent consumes on the same feature request. The reference application is SplitBill. Its six backends share equivalent baseline behavior, a TypeScript and Node stack, a REST contract and independent tests.

## Run design

A run starts from a pinned baseline with one target backend. Hold the agent, exact model, CLI version, effective permissions, task version and prompt hash fixed across architectures. The default docs condition exposes the code and the helper files it needs. Each attempt uses a fresh agent session, isolated data and an independent evaluator. Record model, CLI version, tools, prompt hash, task, seed, order and environment. Run the schedule sequentially and keep timeouts, API failures and cancellations.

Success requires the selected model with a completed run, accepted scope, passing task acceptance, passing baseline regressions and passing implemented dependency checks. A passing patch is evidence about the specified behavior. Scope and dependency checks cover documented boundaries and cannot establish all aspects of code quality.

## Metrics

Track wall time independently. Record provider-reported API time, uncached input tokens, output tokens, cache reads, cache writes and USD estimates when available. Unknown values are null. Do not substitute zero or treat cost estimates as invoices. Preserve reported cache counts and disclose preexisting cache, any concurrency and interruptions.

The primary comparison is median implementation tokens per architecture across all attempts with complete usage, including failed attempts and timeouts. Show the number of measured attempts and the quartiles. Implementation tokens sum uncached input, output, cache reads and cache writes. The independent Node tests contribute zero model tokens when they run. Combined tokens add implementation and test counts per attempt. A combined count stays unknown when either count is unavailable. Architecture-level sums require a complete set of counts across the matched attempts.

Report pass rates and interruptions alongside token counts. Pass provides evidence that an attempt completed the requested feature under the frozen checks. If only one architecture passes, all measured attempts still show token consumption, and the successful-completion comparison has evidence for just that architecture. Use paired blocks by task and repetition for controlled comparisons. Keep the original and clarified prompt versions in separate groups because the input text itself contributes tokens.

## Evidence and interpretation

Community submissions supply artifacts and self-reported telemetry. Hash and schema validation protect reproducibility within a submission. An isolated rerun can independently validate patch behavior. Independently reproduced telemetry requires a fresh controlled run. The reporting tool excludes synthetic fixtures and keeps community summaries separate from the controlled pilot analysis.

Architectural profiles differ beyond their file organization, including size and stylistic implementation choices. One application, three tasks and few repetitions cannot establish a universal ranking. A separate experiment should hold code fixed and vary only documentation.

See the [controlled pilot protocol](docs/PILOT_PROTOCOL.md) for the frozen schedule, analysis rules and offline rehearsal.

Local workspace mode records the participant environment and uses temporary directories and separate test runs. It does not establish a security boundary. Compare attempts with the same CLI version, reported permission mode and effective tool policies. Permission denials can affect both completion and token use. All implementation verification uses regular tests or offline fixtures. Real experiments belong to participants.
