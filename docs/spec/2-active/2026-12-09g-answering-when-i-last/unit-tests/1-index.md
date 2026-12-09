---
created: 2026-12-09
updated: 2026-12-09
---

# Answering When I Last Did Something: Unit Tests

The unit-test plan for [../design/1-index.md](../design/1-index.md), one heading per production method the design changes. Use FakeVault and the builders in src/testUtils.

- [2-dating.md](2-dating.md) - DailyNoteDating and AdmittedPaths
- [3-grep-request.md](3-grep-request.md) - GrepRequest: the exclusion, the scope line and dating the admitted paths
- [4-result-order.md](4-result-order.md) - ResultOrder: the date sort, undated last, and the default when no sort is sent
- [5-grep-and-report.md](5-grep-and-report.md) - SearchHit, NoteGrep and SearchReport
- [6-tags-and-tools.md](6-tags-and-tools.md) - TagReader, TagReport, SearchToolsService, ToolCatalogue and the search section

## A New Builder

aDailyNoteDating (testUtils, new) in src/testUtils/builders.ts, beside aDailyNoteSpan and with its defaults: the sample vault's format, read on 2026-11-19. It throws where DailyNoteDating.of returns null, as aDailyNoteSpan throws on a refusal. DailyNoteSpan keeps its format and today private, so the builder takes the same two values rather than reading them off a span.

GrepResult (Search) gains a field and no method, so it has no heading of its own. NoteGrep.find sets dateOrderUnavailable and SearchReport.ofGrep reads it, and both plans cover it.

## Tests That Change Without New Behaviour

- src/engine/tests/harness-tools-grep.test.ts, harness-tools-grep-span.test.ts and edit-engine-harness.test.ts:861 assert whole grep result strings. Each successful grep's expected text gains a final `matching tags: none` line, or the tag rows its FakeVault carries.
- Tests there that send no sort and assert path order now get modified order. Where order is not the point, send sort path rather than reorder the expectation.
- src/model/prompt/tests/system-prompt.test.ts, where the list_tags-first bullet is replaced:
  - :618-622 asserts the old opening line. It changes to assert the matching-tags bullet.
  - :624-627, each without its # and health/, rather than each tag under it, still hold: the new bullet keeps both phrases.
  - :629-631 asserts the date, path or heading exemption, which no longer exists. The test is removed, since there is no listing left to exempt a grep from.
  - :652-654 asserts only tags that call returned. It changes to assert the new wording, only tags that call or a grep's matching tags returned this turn.
  - :613-615, the Tagging rule's opening, still holds.
- The release-3 prompt fixture does not change.
