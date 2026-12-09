---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Build Order

Each commit leaves bun run test and bun run typecheck green on its own. Run bun run verify once, at the end, and commit its reformatting separately, per CLAUDE.md.

1. Test doubles. moment as a dev dependency and exported from the obsidian mock; FakeVault's configDir, adapter, withConfigFile and withDailyNotesFormat. No production change.
2. Dating a note. search/daily-notes: NoteDate, CandidateYears, NoteYearRule, DailyNoteFormat, DailyNoteFormatReader and DailyNoteFinder, with their tests. Nothing calls them yet.
3. The format on the turn. TurnRepository's dailyNoteFormat, TurnState's field, aTurnState's optional format, and TurnRunnerFactory reading it per turn with search on. EngineFactory passes the reader to buildTurnFactory. turn-runner-factory tests per [unit-tests/5-turn-format-and-resolve-date.md](unit-tests/5-turn-format-and-resolve-date.md).
4. The span filter. DailyNoteSpan; GrepRequest's span, GrepResult's yearAssumed, NoteGrep's MAX_SPAN_HITS, SearchReport.ofSpanGrep. Unit tests per [unit-tests/4-grep.md](unit-tests/4-grep.md), less SearchToolsService.
5. grep_notes takes from and to. SearchToolsService's nowFn, reading turn.dailyNoteFormat, the grep_notes schema, EngineFactory wiring, harness-tools-grep.test.ts.
6. The resolver's spans. SpanPhraseReader, CalendarSpan.ofRolling and the new describe, the three-way DateResolution with DateToolService switching on kind, the nothingParsed text, the resolve_date schema text, relative-date-resolver.test.ts.
7. resolve_date names a day's notes. DateToolService's DailyNoteFinder and resolve taking TurnState, still synchronous since the finder reads no file, HarnessToolsService.execute, EngineFactory, harness-tools-resolve-date.test.ts, including the existing case at :126 that calls resolve synchronously.
8. The search section, per [design/4-resolver-and-prompt.md](design/4-resolver-and-prompt.md), with system-prompt.test.ts. Confirm release-3-prompt.txt is untouched.
9. The eval vault. core-plugins.json, SampleVault's config files, FakeApp.forCase and turn-driver.ts, with their tests.
10. Docs, per [design/8-docs.md](design/8-docs.md).

Commits 5, 6 and 8 change what the model is told. Before calling the build done, run the challenges-last-month case and the acceptance criteria in [4-acceptance-criteria.md](4-acceptance-criteria.md) against a real key.
