---
created: 2026-12-18
updated: 2026-12-18
---

# Design Prompt: Saying Search Is Off

Starts the design session for this spec. Pass this file to new-agent-tab.

```text
Design the spec in docs/spec/2-active/2026-12-18-saying-search-is-off. This is design only: write no production code and change nothing under src/.

Read in order: index.md, 1-requirements/1-requirements.md, 1-requirements/2-decisions.md, 1-requirements/3-acceptance-criteria.md, 1-requirements/4-review.md. D1 and D2 are settled: design them, do not reopen them.

The change: with vault search off, the prompt stops telling the model to search, says search is off, and gives it a reply carrying an obsidian://tyto-settings link that a new protocol handler opens on Tyto's settings tab. The eval harness gains search-off cases and a "does not contain" reply check, and the README and user guide warn a new user before their first question.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. Repo conventions: CONTRIBUTING.md § Code Conventions, Package Layout, Tests, and CLAUDE.md § Prompt Changes Are Behaviour Changes. Drop design-format.md's Logging section: production code here logs nothing.

Verify before trusting, read 2026-12-18:
- With daily-notes allowed and search off, command-section.ts:30 and question-section.ts:17-20 still mention search and choose_note.
- EvalSettings.build sets searchEnabled true for every case (src/testUtils/evals/run/eval-settings.ts:18).
- ConversationParser.parseReply reads only `contains` (src/testUtils/evals/case/parse/conversation-parser.ts:37-40).
- The panel renders replies through MarkdownRenderer (src/session/views/obsidian/entry-markdown-render.ts:17).
- app.setting.openTabById is absent from Obsidian's typings; registerObsidianProtocolHandler is present.

The decision with teeth is D2: the search-off text goes into the system prompt, so release-3-prompt.txt is re-recorded. The design says exactly which sections change with search off, with and without commands, and shows the new fixture text in full so the review can judge the wording.

Secondary: the docs edits. Give the replacement text for each, as the requirements list them.

Plan unit tests against src/model/prompt/tests/system-prompt-no-commands.test.ts, system-prompt-commands.test.ts, system-prompt-fixtures.test.ts, and src/testUtils/evals/case/parse/tests/eval-case-parser.test.ts.

Do not run bun run verify: it reformats the whole repo. Run bun run typecheck or a single test file if you need to check something.

Where the spec is wrong about the code, fix the spec and say so in your report rather than designing around it.
```
