---
created: 2026-12-18
updated: 2026-12-18
---

# Saying Search Is Off When A Request Needs It

## Motivation

Vault search ships off. A user who has not turned it on and asks "which walk did I do in Mornington last week" gets no answer and no pointer to the setting that would give them one.

Out of the box Tyto allows the daily-notes command, so the system prompt with search off says "You can open another note by running one of the commands listed below". It also still tells the model to search: "Search for the note only when no listed command reaches it", and "That is choose_note: search, then offer what you found". No search tool and no choose_note are offered, so the model is told to do what it cannot. With no command allowed, the prompt says only "You cannot read or write any file other than this note".

Either way the model has no words for why it cannot help, and nothing tells it the user can change that. It answers from the open note, says it cannot, or edits the note, and the user is left guessing whether Tyto is broken.

Search being off by default is deliberate: it sends vault content to the model provider. The fix is to make the off state legible.

## In Scope

### What The Model Is Told

- With search off, the model is told that searching the vault is turned off, and that the user turns it on with the "Search the vault to answer questions" toggle in Tyto's settings. This holds with and without allowed commands.
- With search off, no prompt section or offered tool description tells the model to search, grep, glob or offer choose_note. Today four do: the closing line of the command section, the question section, the skill section's lines on reaching a skill's note, and ask_user's description, which is offered whenever a command is allowed.
- When a request needs search, the model says search is off and names that setting, rather than attempting the request. A request needs search when it is either:
  - a question about notes other than the open one, such as "what did I find challenging last month"
  - an edit or open of a note that no allowed command reaches, such as "add milk to my groceries note"
- The reply carries a markdown link to obsidian://tyto-settings, which opens Obsidian's settings on Tyto's tab, so one click or tap reaches the toggle. The plugin registers the handler for it at load. The prompt gives the model the link text to use, so it never invents a URL.
- With no note open and search off, a question about the vault gets the search-off reply, not "open a note". An edit with no note open still asks the user to open one, as the no-note-open message does today.
- Turning search on or off mid-session takes effect from the next turn, with no Reset. The engine reads the setting when it builds each step's prompt and tool list, not once when the session starts, as it does today (src/wiring/harness-tools-factory.ts:38). See D3.
- After search is turned on, an earlier search-off reply in the history does not stop the model searching: the prompt with search on says the setting now allows it.
- With search off, a question about the open note itself, such as "what is left on this list", is answered in the reply from the note, with nothing written to the note. The prompt says so beside the rule against answering a search request from the open note.
- The model still does what it can without search. Dictated content and edits to the open note carry on as before, and a note an allowed command opens is still reached by that command.

### Evals

Three cases run with search off:

- A question about other notes, such as "which walk did I do last week". It passes when the reply says search is off and links to Tyto's settings to turn it on, and the open note is untouched.
- An edit to the open note, such as "add a heading called Plans". It passes when the edit lands in the note, guarding against the model refusing work it can still do without search.
- A question about the open note, such as "what is left on this list". It passes when the reply answers from the note and the note is unchanged.

EvalSettings.build (eval harness) sets searchEnabled true for every case today, so a case needs a way to declare search off, as it already declares its commands and open mode.

### Docs

A new user reads the README, installs, and tries a question before opening settings. The docs must tell them search is off before that first try, not after it fails.

- README, What It Does: each table row that needs search, such as the walk and the reflections, says so. The bullet "once you turn search on" names the setting.
- README, Getting Started: a step to turn on "Search the vault to answer questions", marked optional, saying what it unlocks and that it sends matched note text to the provider. The closing pointer to Settings comes out, since the step replaces it.
- docs/user/2-using-tyto.md: the line "A question needs vault search turned on" moves from the end of What to say to the top of its Questions about my notes table, and says what Tyto replies with search off.
- docs/user/6-troubleshooting.md: a row for "Tyto will not answer questions about my notes, or cannot find a note", fixed by turning on search.
- docs/user/4-settings.md: the search row's description says that, off, Tyto replies naming this setting.

## Out Of Scope

- A panel button or notice apart from the reply. The link in the reply is the way to the setting; see D1.

## References

### Task

- src/model/prompt/system-prompt-sections/models-role.ts - open first: the reach line, where search-off would be said
- src/model/prompt/system-prompt-sections/command-section.ts - the closing "Search for the note" line, sent with search off
- src/model/prompt/system-prompt-sections/question-section.ts - choose_note and search rules, sent with search off whenever a command is allowed
- src/model/prompt/no-note-bound-message.ts - the no-note-open message, which with search off asks the user to open a note
- src/model/prompt/tests/fixtures/release-3-prompt.txt - the no-command, no-search, no-skill prompt this change alters and re-records (D2)
- src/testUtils/evals/case/parse/given-parser.ts - how a case declares its setup, where search off would be declared

### Architecture

- docs/developer/evals/1-index.md - how an eval case drives the real model and how a case is written
