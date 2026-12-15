---
created: 2026-12-14
updated: 2026-12-15
---

# Decisions: Sub-spec 4, Model, Search And The Small Packages

The parent's [1-requirements/4-decisions.md](../../../1-requirements/4-decisions.md) holds D1 to D17, all resolved. These are this sub-spec's design decisions, numbered D4.1 onwards so none clashes with the parent's.

Every decision below is non-blocking: the build order puts each affected commit after the ones that do not depend on it, and an unanswered decision takes its recommendation.

## Decisions

### D4.1: Does ChatProvider.complete take its tools as one value? [resolved 2026-12-14]

complete had five parameters, and ModelRequest nine, with the system prompt and the tool list read from the same settings by two routes that never met.

The user chose one value for the tools, and went further: ModelRequest carries four parts, ModelCapabilities, the AGENTS.md chain, StepContext and the chat history, and the tool list is built from the capabilities the prompt reads. [1-design/09-model-request.md](09-model-request.md) has the shapes and the sites. Built last.

### D4.2: Is the cached-read clone in skills and agents shared or suppressed? [resolved 2026-12-14: shared]

SkillRepository and AgentsMdRepository each hold the same eight-line readFile: find the file, cachedRead it, null on failure. Both packages depend on nothing. The only package both may reach is shared, which today holds only models and has no index.

Scenario: a later change wants a vault file read through read rather than cachedRead.

- Shared helper: shared gains an index and a `VaultFiles.readCached` static, and the change is made once.
- Suppress: each repository keeps its copy with a fallow-ignore comment, and the change is made twice.

| Option        | Cost                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Shared helper | shared stops being models-only and gains an index; 1-overview.md's package table, diagram and Entering A Package rule change |
| Suppress      | Two copies of eight lines that a reader must keep in step                                                                    |

Recommended suppressing. The user chose the shared helper: skills and agents both depend on shared, through VaultFiles.readCached, per [1-design/06-small-packages.md](06-small-packages.md).

### D4.3: Are union files split one class per file? [resolved 2026-12-14: keep whole]

outcome.ts holds Success, Failure, Cancelled and Outcomes; stream-timing.ts holds NoChunkArrived, NoAnswerArrived and AnswerArrived. Each file is one union and its states, 71 and 21 lines. src/engine/note-binding/target-resolution.ts has the same shape in sub-spec 2.

Scenario: a reader wants to know what a cancelled outcome carries.

- Split: they open cancelled.ts, then outcome.ts for the union, then the others to see what the siblings carry.
- Keep whole: they open outcome.ts and read all three states and the union in one screen.

| Option     | Cost                                                                       |
| ---------- | -------------------------------------------------------------------------- |
| Split      | Seven files where two were; every import of the states changes             |
| Keep whole | A max-classes-per-file suppression per file, which sub-spec 2 should match |

Recommend keeping both whole with a suppression: the states are read against each other, and no split meets a genuine-improvement test. Say so to sub-spec 2 so target-resolution.ts is judged the same way. The user took the recommendation.

### D4.4: Are value objects past max-params suppressed? [resolved 2026-12-14]

Three values take more than four constructor parameters: GrepHits (today GrepResult) 7, ChatMessage 5 and CalendarSpan 5. NoteGrep's searched (5 params, 22 lines, two of them the call to capped) and capped (6) pass GrepHits' fields through. ModelRequest is no longer here: D4.1 gives it four. ChatMessage and CalendarSpan are built only through named static factories.

Scenario: a later grep gains a fifth fact the report must state, such as a skipped folder.

- Suppress: GrepHits gains an eighth field and NoteGrep.capped a seventh parameter.
- Bundle: the facts go in a GrepCoverage value of readNothing, notesSearched, yearAssumed and dateOrderUnavailable, which share no concept beyond being reported.

| Option   | Cost                                                                                 |
| -------- | ------------------------------------------------------------------------------------ |
| Suppress | Five suppressions, each saying the value is the bundle or is built through factories |
| Bundle   | Options objects over fields that do not travel together, which the parent rules out  |

Recommend suppressing all five. SearchHit and GrepRequest are not here: each has a genuine split, in [1-design/05-search.md](05-search.md).

The user went further for GrepHits: it drops pathsOnly and readNothing, which the report reads off the request, renames notesSearched to notesAdmitted and returns the applied order in place of dateOrderUnavailable, per [1-design/10-grep-hits.md](10-grep-hits.md). CalendarSpan stores phrase, unit, first and last and writes its text in describe, per [1-design/04-model.md](04-model.md), so it needs no suppression. GrepHits' remaining five parameters, ChatMessage, searched and capped are suppressed.

### D4.5: Are models-role.ts and skill-section.ts split like search-section.ts? [resolved 2026-12-14]

ModelsRole.build is 58 lines and SkillSection.rules 34, each mostly an array of prompt lines. D6 split search-section.ts by its headings. These two have no headings: their text is one paragraph of rules each.

Scenario: someone edits the rule about adding versus replacing text.

- Split into named constants: they find ADDING_NOT_REPLACING above the class, and build joins six constants in order.
- Suppress: they read down one array to the sentence.

| Option   | Cost                                                                                                 |
| -------- | ---------------------------------------------------------------------------------------------------- |
| Split    | Constants named by this design rather than by the prompt, each joined once, in order, from one place |
| Suppress | Two max-lines-per-function suppressions on methods whose length is their text                        |

Recommend suppressing: the split is the "parts called once, in order, from one place" shape the parent rules out, and the prompt gives no headings to name the parts by.

On reading the text, ModelsRole's rules fall into runs on one subject each: editing scope, clarifying, writing, reporting and tool calls. The user chose to split ModelsRole into those five constants, in today's order, and to suppress SkillSection, whose paragraphs build on each other. [1-design/03-prompt.md](03-prompt.md) has the split.

### D4.6: Are the loops over a stream suppressed? [resolved 2026-12-14]

Three loops read a stream: ServerSentEvents.readData and readEvents, and MistralProvider.readStream. An async stream has no map or forEach. Array.fromAsync with a map function would replace two of them, but needs lib ES2024 in tsconfig.json, which no sub-spec owns. readEvents loops over reader.read(), which nothing replaces without recursion. The ifs inside readData's loop carry two max-depth findings.

| Option          | Cost                                                                        |
| --------------- | --------------------------------------------------------------------------- |
| Suppress        | Five suppressions, three loops and two depths, each naming the stream       |
| Array.fromAsync | A tsconfig change for two of the three; readEvents is suppressed regardless |

Recommend suppressing all five: for await is the one way to read a stream in order, and a reader knows it. The user took the recommendation.

### D4.7: Is the password field's no-param-reassign suppressed? [resolved 2026-12-14: setAttribute]

settings-tab.tsx sets `text.inputEl.type = 'password'` inside Obsidian's addText callback. Obsidian hands the component over to be configured; setAttribute('type', 'password') would clear the rule while saying the same thing.

Recommended suppressing. The user chose setAttribute: it masks the field the same way and passes the linter.

### D4.8: choiceOffered is deleted as unused [resolved 2026-12-14]

HarnessToolsService and ToolCatalogue take a choiceOffered flag that withholds choose_note. It dates from when auto open mode removed the tool; the mode now acts in TurnAskersService, choose_note is always offered, and no production caller passes the flag. One test sets it false. The user chose to delete it, with its parameter in ToolCatalogue, its builder field and the test that sets it. [1-design/07-handoffs.md](07-handoffs.md) lists the sites.
