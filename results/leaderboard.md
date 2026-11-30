# AI ArcBench results

| Task | Architecture | Model | Isolation | Runs | Passed | Failed | Timed out | Median tokens per attempt | Median tokens per success |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| T001 0.1.0 | clean | claude-opus-4-8 | local-workspace | 1 | 0 | 1 | 0 | 133221 | — |
| T001 0.1.0 | clean | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 0 | 86844 | — |
| T001 0.1.0 | hexagonal | claude-opus-4-8 | local-workspace | 1 | 1 | 0 | 0 | 259008 | 259008 |
| T001 0.1.0 | hexagonal | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 0 | 107542 | — |
| T001 0.1.0 | layered | claude-opus-4-8 | local-workspace | 1 | 0 | 1 | 0 | 121759 | — |
| T001 0.1.0 | layered | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 0 | 103102 | — |
| T001 0.1.0 | modular-monolith | claude-opus-4-8 | local-workspace | 1 | 0 | 1 | 0 | 98316 | — |
| T001 0.1.0 | modular-monolith | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 0 | 102715 | — |
| T001 0.1.0 | simple-monolith | claude-opus-4-8 | local-workspace | 1 | 0 | 1 | 0 | 93085 | — |
| T001 0.1.0 | simple-monolith | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 1 | — | — |
| T001 0.1.0 | vertical-slice | claude-opus-4-8 | local-workspace | 1 | 0 | 1 | 0 | 144788 | — |
| T001 0.1.0 | vertical-slice | claude-sonnet-4-6 | local-workspace | 1 | 0 | 1 | 0 | 100317 | — |

Each row describes one matched configuration. See results.json for the full configuration, sample sizes and quartiles. Submitted telemetry is self-reported.
