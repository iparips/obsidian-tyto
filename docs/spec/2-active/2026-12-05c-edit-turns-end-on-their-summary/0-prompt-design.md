---
created: 2026-12-05
updated: 2026-12-05
---

# Edit Turns End On Their Summary: Design Prompt

Paste into a fresh session in the obsidian-tyto checkout.

```text
Design the spec in docs/spec/2-active/2026-12-05c-edit-turns-end-on-their-summary. This is design only: write no production code and change nothing under src/.

Read in order: 2-requirements.md, 3-decisions.md, 4-acceptance-criteria.md. D1 and D2 are open and yours to close. The requirements lean one way on each; take that unless the code argues otherwise, and record the answer in 3-decisions.md.

The change: a turn that applied an edit ends on its plain text reply, with only the spoken-call check still run. A glob or grep hit under the skills folder setting stops counting as a search result for the turn, though it stays openable.

Load the sdd skill and follow references/design-conventions.md. Load code-generation and its TypeScript reference before naming anything. Repo rules are in CLAUDE.md and docs/developer/architecture/1-overview.md. Only src/wiring may construct a class from another package. This change has no panel or prompt work, so drop any section on views or prompt text rather than filling it.

Verify before trusting, read 2026-12-05:
- endTextReply() in src/engine/turn/conversation-turn-runner.ts is the only caller of SearchAnswerVerdict.onReply().
- TurnRepository.notesWritten() is filled for every applied edit, including write_note.
- SearchToolsService is constructed in src/wiring/engine-factory.ts with no settings, and skillsPath is read live through PluginScope.

The decision with teeth is where the edit check sits. In SearchAnswerVerdict it stays one place that knows every ending rule, but it needs the written-notes state passed in. In endTextReply it keeps the verdict about replies alone. Choose one and say why the spoken-call check still runs on edit turns either way.

Secondary: how SearchToolsService learns the skills folder without snapshotting a setting the user edits live.

Plan unit tests against src/engine/turn/ending/tests/search-answer-verdict.test.ts and the existing tests for SearchToolsService and ConversationTurnRunner. Amend the closing paragraphs of docs/developer/architecture/4-the-turn.md in the design, as the text to change.

Check your work with bun run test and bun run typecheck, not bun run verify, which reformats the repo.

If the spec is wrong about the code, fix the spec and say so rather than designing around it.
```
