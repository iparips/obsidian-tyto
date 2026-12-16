---
created: 2026-12-13
updated: 2026-12-13
---

# Design Prompt

Hands the design of the code health report to a fresh session.

```text
Design the code health report specified in docs/spec/2-active/2026-12-13-code-health-report. This is design only: write no production code, change nothing outside the spec folder, and install nothing into package.json.

Read in this order: 1-index.md, 2-requirements.md, 3-decisions.md, 4-acceptance-criteria.md, 9-reviews.md. Then the research it implements, in docs/spec/3-archived/2026-12-10e-idea-code-health-report/research: 09-recommendation.md, 05-code-city.md, 06-rule-flags.md, 07-ddd-checks.md.

The change: one bun run report command that runs Vitest coverage, fallow, a report-only ESLint config and CodeCharta's ccsh over Tyto, writing files under a gitignored reports/ folder, followed by a written evaluation of what each tool produced. Existing tools only; nothing custom beyond the script that runs them.

D1 to D6 are settled; implement them, do not reopen them. D7 is open and non-blocking: take its recommendation unless the user has answered it, and record that in 3-decisions.md.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Repo conventions are in AGENTS.md and CLAUDE.md. The design adds no TypeScript classes and no runtime logging, so drop design-format.md's New interfaces and Logging sections unless the design finds a reason for them.

Verify before trusting, all read on 2026-12-13 from the tools' repos, not by running them on Tyto:
- fallow's commands and flags: health with --coverage and --hotspots --since, dupes, dead-code, architecture, security, viz with --out and --no-open, and their --format options. Run npx fallow --help and each command's --help.
- ccsh's commands: unifiedparser, coverageimport --format=lcov, gitlogparser log-scan with --git-log and --repo-files, merge. Check the git log command gitlogparser expects.
- That fallow reads Vitest's v8 coverage-final.json and matches its paths.
The decision with teeth is how the report script runs per churn window: each window repeats fallow's hotspots and ccsh's gitlogparser, and the design must say how windows are named in reports/ and how a failing tool is told apart from one reporting findings.

Running each tool once on the checkout, writing into a scratch folder, is the cheapest way to settle these; do it, and record what each run showed in the design. Do not run bun run verify, which reformats the repo; run bunx prettier on the spec folder alone.

Unit tests: the report script is shell or a short bun script; say whether any part of it warrants a test and, if so, where, beside scripts/.

If the spec is wrong, fix the spec and say so rather than designing around it.
```
