---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Build Prompt

Hands the build to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Build the spec in docs/spec/2-active/2026-12-10d-judging-a-span-by-its-tags: read_note takes up to 30 paths, grep rows count matches outside their excerpt, matching tags compares with and without #, and the search section gains the judgement-question rules.

Read up front: 2-requirements.md, decisions/3-design.md, design/1-index.md, then 7-tasks.md, which is the build order. Before each commit, read what it names: commits 1-2 design/4-search.md; commits 3-5 design/2-read-note.md and design/3-read-note-interfaces.md; commit 6 design/5-prompt.md; commit 7 design/6-eval-case.md. Each commit's tests are in unit-tests/, and design/7-docs.md holds the doc text each commit lands.

Load the code-generation skill with its TypeScript reference, and code-unit-tests, before writing code. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, 2-vocabulary.md and 4-the-turn.md.

Verify before trusting, read 2026-12-10:
- HarnessToolsService has 19 construction sites (grep "new HarnessToolsService(" src), and none should change.
- NoteReadToolService is assigned in HarnessToolsService's constructor body. A field initialiser reading this.noteReader is undefined in the bun build, though tsc and vitest pass.
- No existing grep test expects a row whose second match falls outside its excerpt. If one does, commit 2 changes its expectation.

End to end, after commit 3 and again after commit 5: bun run build:dev, ./install into a dev vault, and ask a question that reads notes. After commit 7, the Evals workflow in GitHub Actions is the check, never a local run. It needs a push, so ask the user before pushing; then read every questions-about-my-notes run log, not only the pass count.

Leave each commit's work in the tree and say what is ready to commit, per CLAUDE.md, unless the user asks you to commit.

Where the spec is wrong about the code, fix the spec and say so. Do not build around it.

Once the last commit is green, run the code-review skill's Self-Review, record it in 9-reviews.md, and report its findings before stopping.
```
