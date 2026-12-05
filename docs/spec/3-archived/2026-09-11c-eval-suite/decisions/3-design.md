---
created: 2026-12-04
updated: 2026-12-05
---

# Decisions: Design

## D5: Which wiring does the runner build? [resolved 2026-12-05]

EngineFactory, over a FakeApp and a PluginScope. Design session, from the first requirements assumption, which the code proved false. Building from anEngine would test a turn the plugin never runs: no NoteOpener, no step budget from settings, search off.

## D6: Where does the date seam go? [resolved 2026-12-05]

In the clock DateToolService already holds: EngineFactory passes it, HarnessToolsService exposes today(), and ModelService puts it on ModelRequest. Design session. Rejected: vi.setSystemTime, which one process shares across concurrent cases, and a second nowFn threaded through TurnRunnerFactory and ModelService. Detail in [3-date-seam.md](../design/3-date-seam.md).

## D7: What records the tool calls? [resolved 2026-12-05]

The session history, read after the turn, replacing D1's RecordingProvider. Design session. The history pairs every call with the result the model read, refusals and a turn-ending answer included, where a provider wrapper sees a result only in the next request and never sees the last one.

## D8: Does every case get the daily-notes command? [resolved 2026-12-05]

Yes, configured as a real vault configures it. Ilya. The sample vault carries Obsidian's own .obsidian/daily-notes.json, and every case gets the daily-notes command the settings already allow, so every prompt carries the command section a user sees. Its effect comes from that file and the pinned date rather than from the case: the one command every vault has, so D2's per-case declaration covers the rest.

## D9: May the suite add yaml and diff as devDependencies? [resolved 2026-12-05]

Yes, both. Ilya.

yaml parses frontmatter the way a real YAML parser does, which a hand-rolled subset would not, and it reads the case files. diff builds the patch a failing case prints. Neither reaches the bundle. The daily note's date format needs neither moment nor any other addition: date-fns, already a dependency, renders it (D8).

## D10: Does the suite judge written text with a model? [resolved 2026-12-05]

Yes, with yes-or-no questions a case writes on a note or an answer, judged by a second Mistral model. Ilya. The judge goes through MistralProvider with the same key, so the suite gains no client or dependency; mistral-large-latest, larger than the model under test, since a model grading its own output goes easy on it. Deterministic checks stay the base, and a judge failure errors the run rather than failing it.

## D11: Is search on for every case? [resolved 2026-12-05]

On for every case. Ilya.

With search off the model reaches only the bound note and what an allowed command opens: no glob_notes, grep_notes, read_note, open_note, choose_note, answer_from_search, resolve_date or list_tags (ToolCatalogue.isOffered). Six of the eight seed cases could not pass. The cost is that the suite's prompt carries the search section a new user's does not. A search-off case, if one is ever wanted, adds a given.search field then.

## Assumptions

- `require('obsidian')` works from Obsidian's developer console, which the fixture snippet uses to call getAllTags. If not, the snippet records cache.tags and cache.frontmatter instead, and the fixture test compares those halves separately.
- A failed run's transcript is close enough to the panel's copy to investigate from. Its steps, history and prompt parts are the shipped records; its panel entries are rebuilt by PanelRecorder from the same callbacks, so a warning or retarget line may read differently from the panel. If one misleads, PanelRecorder takes the panel's reducer instead.
- Obsidian splits a frontmatter tag string on whitespace as well as commas. The recorded fixture settles it: if it splits on commas only, one parser rule and its test change.
- Obsidian merges a vault write into an editor holding unsaved edits, and the fake leaves such an editor unchanged. No seed case gives editor text, so none reaches that state; a case that does, and writes through the vault, checks the merge first.
- MistralProvider's failure message carries the status as `API responded <status>`, which RetryingChatProvider matches. If the wording changes, rate limits stop being retried and show as errors rather than as model failures.
- OpenedNoteWait is the only class a run reaches that uses window. If another appears, the node-environment shim grows or the suite moves to happy-dom, whose fetch has to be checked against api.mistral.ai first.
