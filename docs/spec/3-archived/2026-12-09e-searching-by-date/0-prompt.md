---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Implementation Prompt

Handover to the session that builds it.

```text
Build docs/spec/2-active/2026-12-09e-searching-by-date: the harness dates daily notes from the vault's settings, grep_notes takes from and to, and resolve_date reads rolling spans and names a day's notes.

Read up front: 1-index.md, 2-requirements.md, 3-decisions.md (D1 to D10 are settled; build on them), design/1-index.md, design/2-searching-by-date.md, 7-tasks.md. Then, before the commit that needs it:
- Commits 1 to 3: design/3-dating-a-note.md, design/5-interfaces-dating.md, design/7-interfaces-test-doubles.md, unit-tests/2-dating.md.
- Commits 3 to 5: design/6-interfaces-changes.md, unit-tests/3-span.md, unit-tests/4-grep.md, and unit-tests/5-turn-format-and-resolve-date.md for the turn's format.
- Commits 6 to 8: design/4-resolver-and-prompt.md, the rest of unit-tests/5-turn-format-and-resolve-date.md, unit-tests/6-prompt-and-eval-vault.md.
- Commits 9 and 10: design/3-dating-a-note.md's eval vault section, design/8-docs.md.

Conventions: CLAUDE.md and docs/developer/architecture/1-overview.md. Load the code-generation and code-unit-tests skills before writing code or tests. Run bun run test and bun run typecheck per commit; bun run verify once at the end, committing its reformatting separately.

Verify before trusting:
- Moment 2.31.0 checks a weekday only when the input carries a year, and fills a missing year from the system clock. design/3-dating-a-note.md rests on this; confirm it in the first daily-note-format test before building the year rules on it.
- TurnRunnerFactory's constructor ends with readMaxIterationsFn and nowMsFn, and EngineFactory.buildTurnFactory stops before nowMsFn. Appending the reader means passing undefined for nowMsFn there; builders.ts anEngine already passes it.
- harness-tools-resolve-date.test.ts:126 calls resolve synchronously with one argument; it breaks when resolve becomes async.
- The release-3 prompt fixture must stay byte for byte. If it changes, the prompt work leaked past the search gate.

End to end, once the last commit is green: run the challenges-last-month eval case and the checks in 4-acceptance-criteria.md against a real key. The unit suite cannot judge whether the model reaches for from and to.

If the spec is wrong about the code, fix the spec and say so rather than building around it.

When the last commit is green, run the code-review skill's Self-Review and report its findings before stopping.
```
