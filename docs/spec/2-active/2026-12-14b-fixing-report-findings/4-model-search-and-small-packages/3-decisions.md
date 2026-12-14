---
created: 2026-12-14
updated: 2026-12-14
---

# Decisions: Sub-spec 4, Model, Search And The Small Packages

The parent's [3-decisions.md](../3-decisions.md) holds D1 to D17, all resolved. These are this sub-spec's design decisions, numbered D4.1 onwards so none clashes with the parent's.

Every decision below is non-blocking: the build order puts each affected commit after the ones that do not depend on it, and an unanswered decision takes its recommendation.

## Design

### Decisions

### D4.1: Does ChatProvider.complete take its tools as one value? [open]

complete has five parameters: the messages, the tool schemas, an abort signal, a stream listener and a tool choice. The tool choice says what the model may do with the tools it lists, so the two travel together. ChatProvider is model's interface, but its implementers and callers sit in engine (sub-spec 2), the eval harness (sub-spec 5) and 25 test files, 20 of them engine tests sub-spec 2 is splitting at the same time.

Scenario: a turn runs out of steps and asks the model for a summary with the tools listed but none callable.

- OfferedTools: model-service.ts sends `OfferedTools.of(schemas, 'none')`, and a test reads `offered.choice`. A forced tool choice later changes one class.
- Suppress: the call stays `complete(messages, schemas, signal, listener, 'none')`, and the three implementers each carry a max-params suppression.

| Option       | Cost                                                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OfferedTools | Edits model-service.ts, two eval providers and about 15 test lines in sub-specs 2 and 5's files; six expected values change their expression, not their claim |
| Suppress     | Three suppressions; the pairing of tools and choice stays implicit in a fifth positional argument                                                             |

Recommend OfferedTools, built as this sub-spec's last commit after sub-specs 2 and 5 are on main, so its edits land on their final test files. Genuine because a concept the code already has, the ToolChoice comment's "what a request lets the model do with the tools it lists", gets a class.

### D4.2: Is the cached-read clone in skills and agents shared or suppressed? [open]

SkillRepository and AgentsMdRepository each hold the same eight-line readFile: find the file, cachedRead it, null on failure. Both packages depend on nothing. The only package both may reach is shared, which today holds only models and has no index.

Scenario: a later change wants a vault file read through read rather than cachedRead.

- Shared helper: shared gains an index and a `VaultFiles.readCached` static, and the change is made once.
- Suppress: each repository keeps its copy with a fallow-ignore comment, and the change is made twice.

| Option        | Cost                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Shared helper | shared stops being models-only and gains an index; 1-overview.md's package table, diagram and Entering A Package rule change |
| Suppress      | Two copies of eight lines that a reader must keep in step                                                                    |

Recommend suppressing: two packages that depend on nothing by design would gain a dependency for eight lines of Obsidian API calls, and the read policy has not changed since both were written.

### D4.3: Are union files split one class per file? [open]

outcome.ts holds Success, Failure, Cancelled and Outcomes; stream-timing.ts holds NoChunkArrived, NoAnswerArrived and AnswerArrived. Each file is one union and its states, 71 and 21 lines. src/engine/note-binding/target-resolution.ts has the same shape in sub-spec 2.

Scenario: a reader wants to know what a cancelled outcome carries.

- Split: they open cancelled.ts, then outcome.ts for the union, then the others to see what the siblings carry.
- Keep whole: they open outcome.ts and read all three states and the union in one screen.

| Option     | Cost                                                                       |
| ---------- | -------------------------------------------------------------------------- |
| Split      | Seven files where two were; every import of the states changes             |
| Keep whole | A max-classes-per-file suppression per file, which sub-spec 2 should match |

Recommend keeping both whole with a suppression: the states are read against each other, and no split meets a genuine-improvement test. Say so to sub-spec 2 so target-resolution.ts is judged the same way.

### D4.4: Are value objects past max-params suppressed? [open]

Four values take more than four constructor parameters: ModelRequest 9, GrepHits (today GrepResult) 7, ChatMessage 5 and CalendarSpan 5. NoteGrep's searched (5 params, 22 lines, two of them the call to capped) and capped (6) pass GrepHits' fields through. ModelRequest's own comment says it exists so the arguments travel together; ChatMessage and CalendarSpan are built only through named static factories.

Scenario: a later grep gains a fifth fact the report must state, such as a skipped folder.

- Suppress: GrepHits gains an eighth field and NoteGrep.capped a seventh parameter.
- Bundle: the facts go in a GrepCoverage value of readNothing, notesSearched, yearAssumed and dateOrderUnavailable, which share no concept beyond being reported.

| Option   | Cost                                                                                |
| -------- | ----------------------------------------------------------------------------------- |
| Suppress | Six suppressions, each saying the value is the bundle or is built through factories |
| Bundle   | Options objects over fields that do not travel together, which the parent rules out |

Recommend suppressing all six. SearchHit and GrepRequest are not here: each has a genuine split, in [design/4-search.md](design/4-search.md).

### D4.5: Are models-role.ts and skill-section.ts split like search-section.ts? [open]

ModelsRole.build is 58 lines and SkillSection.rules 34, each mostly an array of prompt lines. D6 split search-section.ts by its headings. These two have no headings: their text is one paragraph of rules each.

Scenario: someone edits the rule about adding versus replacing text.

- Split into named constants: they find ADDING_NOT_REPLACING above the class, and build joins six constants in order.
- Suppress: they read down one array to the sentence.

| Option   | Cost                                                                                                 |
| -------- | ---------------------------------------------------------------------------------------------------- |
| Split    | Constants named by this design rather than by the prompt, each joined once, in order, from one place |
| Suppress | Two max-lines-per-function suppressions on methods whose length is their text                        |

Recommend suppressing: the split is the "parts called once, in order, from one place" shape the parent rules out, and the prompt gives no headings to name the parts by.

### D4.6: Are the loops over a stream suppressed? [open]

Three loops read a stream: ServerSentEvents.readData and readEvents, and MistralProvider.readStream. An async stream has no map or forEach. Array.fromAsync with a map function would replace two of them, but needs lib ES2024 in tsconfig.json, which no sub-spec owns. readEvents loops over reader.read(), which nothing replaces without recursion. The ifs inside readData's loop carry two max-depth findings.

| Option          | Cost                                                                        |
| --------------- | --------------------------------------------------------------------------- |
| Suppress        | Five suppressions, three loops and two depths, each naming the stream       |
| Array.fromAsync | A tsconfig change for two of the three; readEvents is suppressed regardless |

Recommend suppressing all five: for await is the one way to read a stream in order, and a reader knows it.

### D4.7: Is the password field's no-param-reassign suppressed? [open]

settings-tab.tsx sets `text.inputEl.type = 'password'` inside Obsidian's addText callback. Obsidian hands the component over to be configured; setAttribute('type', 'password') would clear the rule while saying the same thing.

Recommend suppressing with that reason: the rewrite only dodges the rule.

### Assumptions

- fallow's type-aware mode, which sub-spec 1 turns on, clears the unused union members listed in [design/6-handoffs.md](design/6-handoffs.md). Whatever it leaves is suppressed with a fallow-ignore comment naming the union, after a grep shows the production caller.
- Sub-spec 1 has set the test file limit to 240 (D11) before this build starts. Ten of the thirteen test files then carry no max-lines finding; system-prompt, mistral-provider and note-grep stay over.
- Sub-spec 2 switches note-opener.ts to MarkdownViews once this sub-spec exports it. If it does not, the clone stays and sub-spec 6's gate fails on it.
