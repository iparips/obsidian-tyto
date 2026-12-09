---
created: 2026-12-09
updated: 2026-12-09
---

# Answering When I Last Did Something: Implementation Prompt

Handover to the session that builds it.

```text
Build docs/spec/2-active/2026-12-09g-answering-when-i-last: grep_notes gains a note_name_date sort, an exclude_path_pattern and a matching tags block on every result, its default sort becomes modified, and the search section changes to use them.

Read up front: 1-index.md, 2-requirements.md, 3-decisions.md (D1 to D7 are settled; build on them), design/1-index.md, 7-tasks.md, unit-tests/1-index.md. Then, before the commit that needs it:
- Commits 1 and 2: design/2-interfaces.md (DailyNoteDating, AdmittedPaths, SearchHit), unit-tests/2-dating.md, unit-tests/3-grep-request.md, unit-tests/5-grep-and-report.md.
- Commits 3 and 4: the ResultOrder part of design/2-interfaces.md, design/3-grep-interfaces.md, unit-tests/4-result-order.md.
- Commits 5 and 6: the rest of design/3-grep-interfaces.md, design/4-result-text.md's result and tag-block sections, unit-tests/6-tags-and-tools.md.
- Commits 7 and 8: design/4-result-text.md's schema and search-section text, design/5-eval-case.md.

Conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. Load the code-generation and code-unit-tests skills before writing code or tests. Run bun run test and bun run typecheck per commit; bun run verify once at the end, committing its reformatting separately.

Verify before trusting:
- search-tools-service.ts is 115 lines today. design/3-grep-interfaces.md says the changes fit under the 120-line code limit; count after commit 6, and split the grep path out if they do not.
- Moving ASSUMED_YEAR from SearchReport.ofSpanGrep into ofGrep must leave a span grep's text byte for byte. The existing ofSpanGrep tests in search-report.test.ts are the check; they should pass unedited.
- The engine tests asserting whole grep strings (unit-tests/1-index.md lists them) are the only ones the tag block breaks. A failure elsewhere means a grep result reached a path the design did not name.
- The release-3 prompt fixture must stay byte for byte. If it changes, the prompt work leaked past the search gate.

End to end, once the last commit is green: run the last-mornington-walk eval case alone with --report and read its log, then the checks in 4-acceptance-criteria.md against a real key. The unit suite cannot judge whether the model asks for the date sort or the exclusion.

If the spec is wrong about the code, fix the spec and say so rather than building around it.

When the last commit is green, run the code-review skill's Self-Review and report its findings before stopping.
```
