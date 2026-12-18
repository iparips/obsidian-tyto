---
created: 2026-12-18
updated: 2026-12-18
---

# Decisions: Saying Search Is Off

## D3: Does turning search on mid-session take effect at once, or only after Reset? [resolved 2026-12-18]

### Decision

Option 1. The user: read the setting live.

### Problem

The search setting is read once, when a session's engine is built (src/wiring/harness-tools-factory.ts:38), at panel open or Reset. Toggling it mid-session changes neither the prompt nor the tools.

Scenario: the user asks "which walk did I do last week", gets the search-off reply with its link, turns search on, and asks again in the same session.

### Option 1: Read The Setting Live

The engine reads the setting for each step's prompt and tool list. The second ask searches and answers. The earlier search-off reply stays in the history, so the search-on prompt says the setting now allows search.

Pros

- The reply's "turn it on, then ask again" works as written.
- The conversation survives the toggle.

Cons

- A wiring change outside the prompt, and the model may still lean on its earlier reply.

### Option 2: Tell The User To Press Reset

The reply and the docs say "turn on search, then press Reset". The second ask, without Reset, gets the search-off reply again.

Pros

- No code change beyond the prompt.

Cons

- Reset wipes the conversation, and a user who misses the step thinks the toggle is broken.

### Recommendation

Option 1: the fix should work the way the reply tells the user it does.

## D2: Re-record the base prompt fixture, or keep it and say search-off elsewhere? [resolved 2026-12-18]

### Decision

Option 1. The user: re-record the fixture. The search-off statement joins the system prompt beside the reach line, and release-3-prompt.txt is re-recorded in the same change.

### Problem

src/model/prompt/tests/fixtures/release-3-prompt.txt holds the prompt for a vault with no commands, no search and no skills, and a test requires it byte for byte. Search off is that exact vault, so any search-off line in the system prompt changes the fixture.

Scenario: the builder adds the search-off line to the reach line in ModelsRole (Model), and the fixture test fails.

### Option 1: Re-record The Fixture

The search-off statement joins the system prompt beside "You cannot read or write any file other than this note". The fixture is re-recorded on purpose, as it was for the earlier-turns statement.

Pros

- The model reads its reach and the reason for its limit in one place.
- The repo's own rule: a change to what the model is told re-records the fixture rather than working around it.

Cons

- Every eval case with search off runs on a changed base prompt.

### Option 2: A Separate System Message

The base prompt stays byte for byte. A second system message, sent only with search off, carries the statement, as the no-note-open message does.

Pros

- The fixture test stays green untouched.

Cons

- A workaround of the rule the fixture exists for, and one more message kind to place in the turn.

### Recommendation

Option 1: this is a deliberate change to what the model is told, which is what re-recording is for.

## D1: Does the model say search is off, or does the panel show a notice too? [resolved 2026-12-18]

### Decision

Option 3. The user: the reply should take them straight to the toggle. The plugin registers an obsidian://tyto-settings handler, which is public API, and the panel already renders replies as markdown, so the link is clickable with no new panel UI or model tool.

### Problem

With search off, a user asks "what did I find challenging last month". Today the model has no search tool and no words for why, so the user gets a vague reply or none.

Scenario: a new user, search never turned on, asks that question by voice and reads the panel.

### Option 1: The Model Says It

The prompt tells the model search is off and names the setting. The panel shows the model's reply: "Searching your vault is turned off. Turn on Search the vault to answer questions in Tyto's settings, then ask again."

Pros

- A prompt change in one package; no new UI.
- The model already classifies each utterance, so it judges which requests need search.

Cons

- It rests on the model's judgement, which can miss a request or flag one that needed no search.

### Option 2: The Model Says It, And The Panel Adds A Settings Link

As option 1, plus a model tool or result flag that makes the panel show a "Turn on search" link to Tyto's settings.

Pros

- One tap to the setting, which matters on a phone.

Cons

- A new tool or outcome, panel UI and its tests: several packages instead of one.

### Option 3: The Model Says It, With A Settings Link In The Reply

As option 1, and the reply carries a markdown link to obsidian://tyto-settings. The plugin registers a handler for that URL, which opens Obsidian's settings on Tyto's tab. The panel already renders replies as markdown, so the link is clickable.

Pros

- One click or tap to the setting, with no new tool and no panel UI.

Cons

- Opening a plugin's settings tab rests on calls outside Obsidian's public typings.

### Recommendation

Option 1: the reply names the setting, and a link can follow if users still miss it. Option 3 surfaced after this was written, once the link turned out to need no panel work.

## Assumptions

- The failure the user sees today is the model answering vaguely, saying it cannot, or editing the open note, never naming the setting. No search tool is offered with search off, so no refusal reaches the model. If the user instead sees refused search calls, a model is calling tools it was not offered, and the refusal text should name the setting too.
- Obsidian has no public call to open a plugin's settings tab. The handler uses app.setting.open and app.setting.openTabById (Obsidian), which many plugins use but Obsidian's typings omit. If an Obsidian update removes them, the link opens nothing and the reply's words still name the setting.
- A markdown link to an obsidian:// URL, rendered in the panel by MarkdownRenderer (Obsidian), opens on click on desktop and on tap on a phone. If a phone does not follow it, the phone check in the acceptance criteria shows it, and the panel would need its own click handler.
