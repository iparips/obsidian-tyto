---
created: 2026-12-14
updated: 2026-12-14
---

# Prompt: Design For Sub-spec 2, engine

Hands the design of sub-spec 2, engine to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Design sub-spec 2, engine of the spec in docs/spec/2-active/2026-12-14b-fixing-report-findings. This is design only: write no production or test code, and change nothing under src, scripts or the config files.

Read up front, from the parent folder docs/spec/2-active/2026-12-14b-fixing-report-findings: index.md, 1-requirements/2-requirements.md, 1-requirements/4-decisions.md and 1-requirements/3-acceptance-criteria.md. Then this sub-spec's 2-sub-specs/2-engine/index.md. Every decision in the parent's 1-requirements/4-decisions.md is resolved and is implemented, not reopened: D1 to D17.

Sub-spec 2 fixes src/engine, 31 source and 30 test files with findings, plus anEngine in src/testUtils/builders.ts and all 20 test files that build through it (D16). It splits tool-schemas.ts (D6) and engine/turn, which is past 10 files (D9), and edits src/wiring/engine-factory.ts only at the construction sites of classes it reshapes.

Load the sdd skill and run its Write Design workflow, which ends with the design review and writing 2-sub-specs/2-engine/2-build/1-prompt.md. Load code-generation, with its TypeScript reference, and code-unit-tests before naming anything. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the subsystem doc for each package you touch.

Every fix is a refactor, so design-format.md's Behaviour change table, Behaviour sequence diagram and Logging section have no content here: drop them. In their place give each reshaped file a Today | New structure table: classes, methods and files before and after. A fix you doubt makes the code easier to read goes in your 1-design/09-decisions.md for the user's review, not into the build order.

Plan unit tests against the existing tests beside each file. A refactor mostly moves tests with their subject; new tests are for coverage findings and for classes a split creates.

Verify before trusting, as read on 2026-12-14:
- TurnRunnerFactory's constructor takes 15 parameters, and anEngine passes all 15.
- src/wiring/engine-factory.ts line 119 holds the only production new TurnRunnerFactory.
- engine/turn holds 12 files and engine/tools 10, counted per 1-overview.md's Size section.

The decision with teeth is how TurnRunnerFactory, ToolDispatcher and the turn runners lose their long constructors. The skill says a parameter used by one method marks a class to extract, and a value bundles only parameters that travel together; an options bag is not a fix. Say for each class which split you chose and why it reads better, and list any you doubt for the user. Splitting the long edit-engine test files to 240 lines is secondary.

Five sessions design sub-specs of this spec at the same time, in this one checkout, so:
- Write only inside docs/spec/2-active/2026-12-14b-fixing-report-findings/2-sub-specs/2-engine/. Put this sub-spec's design decisions in its own 1-design/09-decisions.md, under a Design section, and its review notes in its own 1-design/10-review.md. Do not edit the parent's root files; if one is wrong or needs a design-stage change, say so in your report and in your 1-design/10-review.md.
- Do not run bun run report, bun run verify or the evals: a report run deletes reports/ under the others. Work from reports/priorities.md as it stands, generated on 2026-12-14. bun run test is fine.
- At handover, commit this sub-folder alone: git add docs/spec/2-active/2026-12-14b-fixing-report-findings/2-sub-specs/2-engine and git commit with that path as the pathspec, so no other session's files are swept in. Then stop. Do not start the build session: the user creates a git worktree for each build first.

If the spec is wrong, fix it in this sub-spec's files and report it, rather than designing around it.
```
