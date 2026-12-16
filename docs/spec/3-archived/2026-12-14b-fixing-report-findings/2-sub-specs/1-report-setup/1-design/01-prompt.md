---
created: 2026-12-14
updated: 2026-12-14
---

# Prompt: Design For Sub-spec 1, report setup and shared test helpers

Hands the design of sub-spec 1, report setup and shared test helpers to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Design sub-spec 1, report setup and shared test helpers of the spec in docs/spec/2-active/2026-12-14b-fixing-report-findings. This is design only: write no production or test code, and change nothing under src, scripts or the config files.

Read up front, from the parent folder docs/spec/2-active/2026-12-14b-fixing-report-findings: index.md, 1-requirements/2-requirements.md, 1-requirements/4-decisions.md and 1-requirements/3-acceptance-criteria.md. Then this sub-spec's 2-sub-specs/1-report-setup/index.md. Every decision in the parent's 1-requirements/4-decisions.md is resolved and is implemented, not reopened: D1 to D17.

Sub-spec 1 configures the report for everything after it: the `current` filter (D7) and the test block's 240-line limit (D11) in eslint.report.config.mjs, the repo's first fallow config file holding type-aware mode (D5), the evals' entry files by glob (D15) and the gate's src-only reach (D17), plus src/testUtils outside evals and outside anEngine. Its build runs first and alone; sub-specs 2 to 5 rank against the report it leaves.

Load the sdd skill and run its Write Design workflow, which ends with the design review and writing 2-sub-specs/1-report-setup/2-build/1-prompt.md. Load code-generation, with its TypeScript reference, and code-unit-tests before naming anything. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the subsystem doc for each package you touch.

Every fix is a refactor, so design-format.md's Behaviour change table, Behaviour sequence diagram and Logging section have no content here: drop them. In their place give each reshaped file a Today | New structure table: classes, methods and files before and after. A fix you doubt makes the code easier to read goes in your 1-design/09-decisions.md for the user's review, not into the build order.

Plan unit tests against the existing tests beside each file. A refactor mostly moves tests with their subject; new tests are for coverage findings and for classes a split creates.

Verify before trusting, as read on 2026-12-14:
- fallow 3.57.0 accepts a config file (fallow config-schema prints its schema) and has --type-aware.
- A file-level fallow-ignore-file unused-class-member comment hides a fake's members; it did in a scratch run.
- Whether type-aware mode clears the unused-member findings on union variants such as TargetResolved in src/engine/note-binding/target-resolution.ts. Unverified.

The decision with teeth is the fallow config's shape: one file holding the src-only scope, type-aware mode and the eval entries, read the same way by bun run report, verify and CI. If type-aware mode leaves union-variant findings, the design says which ones and that D5's per-file suppressions cover them. The fake suppressions (D14) and builders.ts's clone and unused type are secondary.

Five sessions design sub-specs of this spec at the same time, in this one checkout, so:
- Write only inside docs/spec/2-active/2026-12-14b-fixing-report-findings/2-sub-specs/1-report-setup/. Put this sub-spec's design decisions in its own 1-design/09-decisions.md, under a Design section, and its review notes in its own 1-design/10-review.md. Do not edit the parent's root files; if one is wrong or needs a design-stage change, say so in your report and in your 1-design/10-review.md.
- Do not run bun run report, bun run verify or the evals: a report run deletes reports/ under the others. Work from reports/priorities.md as it stands, generated on 2026-12-14. bun run test is fine.
- At handover, commit this sub-folder alone: git add docs/spec/2-active/2026-12-14b-fixing-report-findings/2-sub-specs/1-report-setup and git commit with that path as the pathspec, so no other session's files are swept in. Then stop. Do not start the build session: the user creates a git worktree for each build first.

If the spec is wrong, fix it in this sub-spec's files and report it, rather than designing around it.
```
