---
created: 2026-12-15
updated: 2026-12-15
---

# Build Prompt: Judging A Branch Against The Skill

Starts the build session, once 2026-12-15b-code-health-report-library has been built. Paste the block, or run new-agent-tab on this file.

```text
Build the spec at docs/spec/2-active/2026-12-15c-judging-a-branch-against-the-skill: --base <revision> on code-health-report, narrowing the report to a branch's change set, and a judge step that runs an isolated claude -p against the code-generation skill.

First check the prerequisite in the repo: scripts/code-health-report exists with runner/report-doctor.mjs, runner/step-outcomes.mjs and report-page/finding-weights.mjs, and scripts/report.mjs is gone. If the library is not built, stop and say so.

Read up front: index.md, 2-design/02-design.md, 2-design/11-tasks.md, 2-design/09-interfaces.md, 2-design/10-changed-signatures.md, 2-design/decisions/1-index.md and the files it links. Then, before each commit:
- 1: 2-design/03-change-set.md, and unit-tests 2, 7 and 8
- 2: 2-design/06-conformance.md, and unit-tests 7 and 8
- 3: 2-design/04-judge.md, 05-judge-prompt-and-log.md, 06-conformance.md, and unit-tests 3 to 6
- 4: 2-design/07-ci-and-config.md and 08-docs.md

Follow CLAUDE.md, the code-generation and code-unit-tests skills, and docs/developer/architecture/1-overview.md.

Verify before trusting:
- The library as built against the 2026-12-15b design files 11-tasks.md cites: the bin's argument check, runInProcess, StepOutcomes.ofSwitchedOff, ReportDoctor.examine and ScopeFiles.list. Where the build differs from its design, follow the code and fix this spec.
- claude --help on the installed version still lists --safe-mode, --setting-sources, --strict-mcp-config, --tools and --json-schema, and claude -p still accepts --system-prompt-file. Run the invocation in 04-judge.md once from an empty folder.
- npm's @anthropic-ai/claude-code still publishes the version 07-ci-and-config.md pins.

No unit test runs claude, and never run the eval suite. Do not run bun run verify unless you will commit its reformatting separately.

End to end, after commit 3: run bun run report --base origin/main on a branch with a planted naming breach, read logs/judge.log and judge/findings.json, and check the finding names the rule and line. The acceptance criteria hold the rest.

Where the spec is wrong, fix the spec and say so; do not build around it.

Once the last commit is green, run the code-review skill's Self-Review and report its findings before stopping.
```
