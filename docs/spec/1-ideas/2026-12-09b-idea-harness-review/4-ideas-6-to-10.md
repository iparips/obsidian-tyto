# Ideas 6 To 10

Continues the ranking from [3-ideas-1-to-5.md](3-ideas-1-to-5.md).

## 6. Undo a turn's vault writes

Status: deferred. Too complex for a gap no user has raised.

What and where

- Vault Operator snapshots before a task's first write and restores on undo: vault-operator/src/core/checkpoints/GitCheckpointService.ts. Cline does the same per turn with git stash: cline/sdk/packages/core/src/hooks/checkpoint-hooks.ts. Both need Node.
- Tyto today: a write that goes through the vault rather than the editor is marked "Undo not available" in the panel.

Why it fits

- Tyto writes one or two notes a turn, so keeping each note's text from before its first write is a full checkpoint. No git, no files, nothing to sync.

How it fits

- TargetNoteWriter (Engine) at src/engine/note-editing/target-note-writer.ts hands the before text of a vault-path write to a NoteSnapshotRepository (Engine, new), session-scoped and in memory.
- The panel offers undo on that entry. It restores only if the note still equals what the turn left, so a later manual edit is never overwritten.

Effort: M. Engine, session and a view all change.

## 7. Re-resolve AGENTS.md when the target note changes mid-turn

Status: not needed. Tyto already does this: a mid-turn retarget goes through TargetNoteResolver.resolveFor (Engine), which loads the new note's chain, and ModelService (Engine) reads CurrentTurnRepository.agentMdChain each request. The "Tyto today" line below was wrong.

What and where

- OpenCode discovers instruction files from every file the agent reads: opencode/packages/core/src/tool/plugin/read.ts.
- Tyto today: the chain is resolved from the target note at the turn's start and held on CurrentTurnRepository (Engine). After open_note or a command moves the target to another folder, that folder's AGENTS.md is missing until the next turn.

Why it fits

- "Add oat milk to my shopping list" from a journal note is the README's own example of a turn that changes folder. The instructions that say how the list is written are the ones not loaded.

How it fits

- Where the target is rebound mid-turn, CurrentTurnRepository refreshes the chain through AgentsMdRepository (Agents). The next request's system prompt carries it, with the existing cap and fencing.
- Scope it to the target note. Loading instructions for every note merely read would let a search pull in unrelated folders' rules.

Effort: S.

## 8. Say more when an anchor fails

Status: outstanding, waiting on evidence. The default model missed no anchor.

What and where

- Aider's failure message quotes the closest real lines, says when the replacement text is already in the file, and names which other edits applied: aider/aider/coders/editblock_coder.py, apply_edits and find_similar_lines.
- Vault Operator adds a hint to use another tool when the payload is large: vault-operator/src/core/tools/vault/EditFileTool.ts.
- Tyto today: NoteEditTool.applyOperation (Engine) at src/engine/tools/note-edit-tool.ts returns the anchor's first line and the note path.

Why it fits

- A weaker model told only "not found" lengthens the anchor and misses again. Shown the line it probably meant, it copies it.
- "The text is already there" answers the confusion Tyto's base prompt spends two paragraphs on, at the moment it occurs.

How it fits

- On noMatch, NoteEditTool asks a ClosestLines (Engine, new) helper for the one or two most similar lines of the note and appends them. A bigram overlap score is enough; no diff library.
- Before reporting noMatch for an insert or replace, check whether the content already sits in the note and say so.

Evidence so far

- Across the eval runs to 2026-12-08, 18 anchor misses: 16 had the right text in the wrong note, and 2 had the wrong text. Closest-line hints only help the second kind.
- The default model, deepseek flash at low reasoning, missed no anchor in five suite runs. The misses came from mistral-medium and glm-5-3-flash. Ranked ninth for that reason.
- A variant aimed at the commoner miss: when the anchor occurs in another note the turn has read (NotesReadRepository (Engine)), name that note and say to open it first. Revisit both if the default model changes or harder editing cases are added.

Effort: S.

## 9. Tolerate typographic drift in anchors

Status: outstanding, waiting on evidence. The smart-punctuation eval case comes first.

What and where

- Pi retries a failed match after normalising curly quotes, Unicode dashes, odd spaces and trailing whitespace: pi-mono/packages/coding-agent/src/core/tools/edit-diff.ts, normalizeForFuzzyMatch and fuzzyFindText. OpenCode and Vault Operator do the same in their edit tools.
- Tyto today: NoteEditor.findAnchor (Engine) at src/engine/note-editing/note-editor.ts is a bare indexOf.

Why it fits

- Obsidian itself does not substitute smart punctuation. Curly quotes, dashes and non-breaking spaces still reach a note three ways: iOS Smart Punctuation, on by default, while typing in Obsidian mobile; text pasted from the web, email or Word; and Tyto's own writes, where the transcription or the model emits a curly apostrophe.
- A cheaper model copying such a line as an anchor tends to straighten it, and the exact match is refused.
- Each miss costs a step from a 20-call budget and counts towards the repeated-refusal stop.

How it fits

- Add AnchorNormaliser (Engine, new) in src/engine/note-editing. Use one-for-one character swaps only (quotes, dashes, spaces), so an offset in the normalised text is the same offset in the original and no mapping is needed.
- findAnchor tries exact first, then normalised, and accepts the fallback only when it matches once. The replacement is written as the model sent it. The applied result says a near match was used.
- Skip Aider's edit-distance matching: Aider itself disabled it behind an early return in aider/aider/coders/editblock_coder.py.

Evidence so far

- None. The anchor misses in the eval run logs are all a wrong line or a wrong note, and the sample vault holds no curly punctuation at all. Ranked last for that reason.
- Before building it, add one eval case: a note typed with smart punctuation, and an edit to one of its lines. If that case passes as it stands, drop the idea.

Effort: S.

## 10. Repair or explain malformed tool arguments

Status: explaining is done: arguments that are not a JSON object are refused as unreadable, not run as empty. Repair is outstanding, waiting on evidence.

What and where

- OpenCode repairs arguments against the schema before running a tool: opencode/packages/core/src/plugin/tool-input-repair.ts. Pi does it for its edit tool: pi-mono/packages/coding-agent/src/core/tools/edit.ts, prepareEditArguments.
- Tyto today: MistralMapper.parseArgs (Model) at src/model/providers/mistral-mapper.ts turns unparseable JSON into an empty object. The model is then told "anchor_text and replacement must be strings", which hides that its output was cut off or misquoted.

Why it fits

- Cheaper models stringify arrays and truncate long arguments more often. Each one costs a step today.

How it fits

- parseArgs reports a parse failure instead of an empty object, and the refusal says the arguments were not valid JSON.
- Add ToolArgumentRepair (Engine, new) in src/engine/tools, run by ToolDispatcher (Engine) against TOOL_SCHEMAS: a stringified array where an array is declared, and a string where an enum differs only in case.

Evidence so far

- None. Across the eval runs to 2026-12-08, no call was refused for malformed arguments. Ranked last for that reason.

Effort: S.
