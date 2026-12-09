---
created: 2026-12-09
updated: 2026-12-09
---

# Answering When I Last Did Something: Build Order

Each commit leaves bun run test and bun run typecheck green. Run those, not bun run verify, until the last commit.

1. Date every admitted path. DailyNoteDating (Search, new), AdmittedPaths.getDateOf, GrepRequest's dating parameter and datesNotes, and the aDailyNoteDating builder. Nothing reads the dates yet.
2. Carry the date on the hit. SearchHit's date and describePath, NoteGrep passing selection.getDateOf, SearchReport.rows using describePath, and ASSUMED_YEAR moving into ofGrep with the hit-based rule. SearchToolsService passes DailyNoteDating.of, reading nowFn once. Engine grep tests gain dates on dated rows.
3. Sort by the recorded day. SortField, SortKeys.noteNameDate, ResultOrder.of's fieldWhenUnsent, ordersByNoteNameDate and the undated-last sort, NoteGrep's key, GrepResult.dateOrderUnavailable and NO_DATE_ORDER. The grep_notes sort enum and description gain note_name_date.
4. Default a grep to modified. SearchToolsService's grepOrderOf. Engine tests that assert path order with no sort send sort path.
5. Leave folders out. GrepRequest's excludePathPattern through admits, narrows and scopeDescription; requestOf reads the argument; the schema property.
6. Name the matching tags. TagReader.findTagsMatching and MAX_GREP_TAGS, TagReport.buildMatchingBlock, SearchToolsService joining the block. Every engine grep test's expected text gains its block.
7. Change the search section and the grep_notes description per [design/4-result-text.md](design/4-result-text.md), and system-prompt.test.ts with it. The release-3 fixture must stay green.
8. Add the eval case, its decoy note, the modified.yaml line, the AGENTS.md line and the sample-vault doc row, per [design/5-eval-case.md](design/5-eval-case.md). Run the case alone once with --report and read the log.
9. Run bun run verify once. Commit its unrelated reformatting on its own, as a whitespace commit.
