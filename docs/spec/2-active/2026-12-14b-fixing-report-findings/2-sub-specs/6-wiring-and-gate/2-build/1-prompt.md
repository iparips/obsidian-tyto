---
created: 2026-12-15
updated: 2026-12-15
---

# Prompt: Build Sub-spec 6, Wiring, Main And The Gate

Hands the build of sub-spec 6 to a fresh session in the sub-spec-6-wiring-and-gate worktree. Paste the block, or start it with new-agent-tab.

```text
Build sub-spec 6, wiring, main and the gate, of the spec in docs/spec/2-active/2026-12-14b-fixing-report-findings: the last findings in src fixed, every sibling sub-spec's suppressions landed, and every report rule failing lint, verify and CI, specified in 2-sub-specs/6-wiring-and-gate/.

Read up front: the parent's 1-requirements/2-requirements.md In Scope list, then 2-sub-specs/6-wiring-and-gate/index.md, 1-design/02-design.md, 1-design/08-tasks.md and 1-design/decisions/1-index.md. Read each design file when the commit naming it in 1-design/08-tasks.md comes up, and the unit-tests/ heading for a method before touching it. 1-design/04-suppressions.md is the checklist for G1 to G7; 1-design/03-gate.md for G1 onwards, and 1-design/09-docs.md for each commit it names.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md and 7-the-panel.md, and the code-generation and code-unit-tests skills. Load both skills before editing code.

D6.1 to D6.8 are open and non-blocking. Any still unanswered when you reach the commit that needs it takes its recommendation; record it in the decisions folder as taken by default. An answer against D6.1 to D6.3 or D6.6 to D6.8 changes G8, F1 or F2; against D6.4 or D6.5, G4 or W7.

Verify before trusting, as read on 2026-12-15:
- bun run report in this worktree still lists exactly the files 1-design/02-design.md counts: 55 source and 20 test, with 46 coverage findings. Stop if main has moved under it. One run on 2026-12-15 counted 38 coverage findings and the next 46 on the same code, so run it twice before stopping on coverage alone.
- bare fallow with --skip dupes runs dead-code and health together, and --fail-on-issues on dupes and security exits 0 today. The flags were read from fallow 3.57.0's help, not each run.
- The eslint.config.mjs layout in 03-gate.md, with `eslint --print-config` on the four files it names, before G3 and again after G8.
- run-session.ts's buildEngine reads its target only to pass it to build, before W3 drops it.
- scripts/code-health-report/package.json has no exports field, and nothing outside the package imports it by name, before F1 adds the coverage-gate entry.

bun run report, test, verify and the new test:coverage are safe here. Never run the evals locally. The end-to-end checks are the parent's acceptance criteria, all of them: W3 to W7 change how the plugin and every eval run build an engine. The user runs the Evals workflow on this branch and installs the build into a test vault.

If the spec is wrong, fix it in 6-wiring-and-gate's files and say so, rather than building around it. Do not edit the parent's root files; note any problem in 1-design/10-review.md.

Once the last commit is green, run the code-review skill's Self-Review and report its findings before stopping.
```
