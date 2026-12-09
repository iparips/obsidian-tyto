---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Implementation Prompt

Handover to the session that builds it.

```text
Build docs/spec/2-active/2026-12-09d-counting-what-a-case-costs: refused tool results marked in the history, and each eval case's spend reported in summary.md, results.json and its run logs.

Read up front: 1-index.md, 2-requirements.md, 3-decisions.md, 5-design-counting-what-a-case-costs.md (its Build Order is the commit sequence). Then, before the commit that needs it:
- steps 1 and 2: 5-design-interfaces.md, unit-tests/2-marking.md
- step 3: 5-design-spend.md, unit-tests/3-refusals.md, unit-tests/4-spend.md
- steps 4 and 5: 5-design-reports.md, unit-tests/5-reports.md
- step 6: 5-design-docs.md

Conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. Load the code-generation and code-unit-tests skills before writing code or tests.

Verify before trusting, as read on 2026-12-09:
- ChatMessage's constructor is private and its five factories are the only callers, so a defaulted refused parameter changes none of them.
- Every dispatcher refusal goes through ToolCallOutcome.refused or asRefusal (eight sites in tool-dispatcher.ts), and the cancelled and declined results go through ToolCallOutcome.of.
- ModelService records a ProviderCall whatever complete returns, so a failed call reaches RunRecord.providerCalls with usage null.
- The three whole-output tests unit-tests/5-reports.md names are the only existing tests step 5 breaks.

Run bun run test and bun run typecheck after each commit, not bun run verify: verify reformats the whole repo.

End to end: run the suite on one group (docs/developer/evals/2-running-the-suite.md) and work through 4-acceptance-criteria.md. Never commit a transcript or results folder.

If the spec is wrong about the code, fix the spec and say so rather than building around it.

Once the last commit is green, run the code-review skill's Self-Review and report its findings before stopping.
```
