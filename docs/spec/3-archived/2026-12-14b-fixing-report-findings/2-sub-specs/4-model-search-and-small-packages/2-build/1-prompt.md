---
created: 2026-12-14
updated: 2026-12-14
---

# Prompt: Build Sub-spec 4, Model, Search And The Small Packages

Hands this sub-spec's build to a fresh session, on main in the main checkout: the user has said nothing else runs until it is done. Paste the block, or start it with new-agent-tab.

```text
Build sub-spec 4 of docs/spec/2-active/2026-12-14b-fixing-report-findings: the refactor of model, search, settings, skills, shared, recorder, commands and agents specified in its 4-model-search-and-small-packages folder.

Read up front: the parent's 1-requirements/2-requirements.md In Scope, then this sub-spec's index.md, 1-design/12-decisions.md, 1-design/02-design.md and 1-design/11-tasks.md. 1-design/12-decisions.md records which decisions the user answered: take the user's answer where the file records one, else the recommendation. Read each design file before the commits that cite it: 06-small-packages.md before commit 1, 03-prompt.md before 2, 04-model.md before 5, 05-search.md before 8, 10-grep-hits.md before 13, 07-handoffs.md before 17, 09-model-request.md before 18, and 08-suppressions.md before the report. Read 1-design/unit-tests/1-index.md and the file it names for each package before writing any new test.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the code-generation and code-unit-tests skills. Load both skills before editing code.

Verify before trusting:
- Sub-spec 1 has landed: eslint.report.config.mjs's test block sets max-lines to 240, and the fallow config runs type-aware. If not, stop and say so.
- reports/priorities.md still lists the findings the design names. Run bun run report first; a finding the design misses, or one already gone, is a spec defect to fix in this folder.
- engine/tools/search-tools-service.ts still builds GrepRequest in requestOf, and engine's tests still build SearchHit at the three sites 07-handoffs.md lists. Sub-spec 2 has merged, so check them against main.

The check the suite cannot make: once commit 3 is in, read the every-section fixture against today's search-section.ts on main and confirm each heading's block sits where the prompt had it. The fixture proves the bytes; this proves the fixture recorded the prompt you meant.

If the spec is wrong, fix it in this sub-spec's files and say so in your report, rather than building around it. Do not edit the parent's root files: report what they need instead.

Commits follow CLAUDE.md's Branching section; each numbered step is one green unit of work. Never push. Once the last commit is green, run the code-review skill's Self-Review and report its findings before stopping.
```
