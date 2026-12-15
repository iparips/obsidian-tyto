---
created: 2026-12-15
updated: 2026-12-15
---

# Design Prompt: Judging A Branch Against The Skill

Starts the design session. Paste the block, or run new-agent-tab on this file.

```text
Design the spec at docs/spec/2-active/2026-12-15c-judging-a-branch-against-the-skill. This session is design only: write no production code, and change nothing under scripts/, src/ or .github/.

Read in this order: index.md, 1-requirements/1-requirements.md, 1-requirements/decisions/1-index.md and the two files it links, 1-requirements/2-acceptance-criteria.md, 1-requirements/4-review.md. D1 to D7 are all resolved by the user: implement them, do not reopen them. Any new decision is yours to raise in 2-design/decisions.md, numbered from D8.

The change: bun run report gains a base-ref option. With it, every category narrows to the files the branch changed against that ref, working tree and untracked files included, and a new judge step sends each changed file whole, with its diff, to claude -p against the code-generation skill. Its findings show as a Coding Guidelines Compliance category and an unscored list in priorities.md. The same command runs locally and in the Build workflow's pull-request job.

Load the sdd skill and run its Write Design workflow; it ends with the stage review and the build handover. Follow CLAUDE.md and docs/developer/architecture/1-overview.md. The design-format Logging section does not apply: the report has no runtime logger, and each step writes logs/<step>.log, so describe what the judge's log holds instead.

This builds on the report library (2026-12-15b-code-health-report-library), designed but not yet built. Design against its 2-design files, above all 03-package.md, 04-config.md and 05-runner-and-page.md, not against today's scripts/report.mjs. Where the library design leaves no seam for this change, say so in the design rather than redesigning the library.

Verify before trusting, read 2026-12-15:
- claude --help: --bare shuts out CLAUDE.md, hooks and skills but accepts only ANTHROPIC_API_KEY. Find the flags that isolate claude -p while still signing in from CLAUDE_CODE_OAUTH_TOKEN, and run them, from a scratch folder, before naming them.
- claude -p's --output-format json and --json-schema: confirm a schema holds the finding shape, or design the parse-and-retry.
- That a CLAUDE_CODE_OAUTH_TOKEN from claude setup-token signs in claude -p in a non-interactive shell, and how long it lasts.
- .github/workflows/build.yml's report job: fetch-depth 0, and the pull_request trigger.

The question with teeth is isolation: how the judge runs with the same context locally as in CI. The design must name the exact invocation and the working directory, and say how the acceptance check on local and CI agreement would catch a leak. If no isolation works with the OAuth token, CI falls back to an API key, per D1.

Secondary: the cap on a large change set (the assumption says about 30 files) and which files it skips; the rubric hash and model named in the report.

Plan unit tests against scripts/report-page/tests, above all scope-files.test.mjs, priorities-markdown.test.mjs and report-fixtures.mjs, as they sit after the library move. The judge's model call is behind a seam the tests fake; no unit test runs claude.

Do not run bun run verify: it reformats the repo. Where the spec is wrong, fix the spec and record it in the design's decisions; do not design around it.
```
