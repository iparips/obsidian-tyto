# Ideas 6 To 10

Continues the ranking from [3-ideas-1-to-5.md](3-ideas-1-to-5.md).

## 6. Let the model write the summary when the budget runs out

What and where
- OpenCode's last step sets tool choice to none and asks for what was done, what remains and what to do next: opencode/packages/core/src/session/runner/max-steps.ts and runner/llm.ts.
- Tyto today: TurnOutcomes.exhausted (Engine) at src/engine/turn/ending/turn-outcomes.ts returns a fixed message pointing at the steps list.

Why it fits
- A voice user wants to hear what landed and what did not. The steps list is a desktop affordance.
- Tyto already warns the model at three calls left, so this is the same idea made certain.

How it fits
- ChatProvider.complete (Model) gains a tool choice argument; MistralProvider already sends tool_choice.
- ConversationTurnRunner.run (Engine) makes one extra request on exhaustion with tools off, and the exhausted ending carries the model's words above the harness line.

Effort: M. It touches the provider interface, the runner and the ending.

## 7. Repair or explain malformed tool arguments

What and where
- OpenCode repairs arguments against the schema before running a tool: opencode/packages/core/src/plugin/tool-input-repair.ts. Pi does it for its edit tool: pi-mono/packages/coding-agent/src/core/tools/edit.ts, prepareEditArguments.
- Tyto today: MistralMapper.parseArgs (Model) at src/model/providers/mistral-mapper.ts turns unparseable JSON into an empty object. The model is then told "anchor_text and replacement must be strings", which hides that its output was cut off or misquoted.

Why it fits
- Cheaper models stringify arrays and truncate long arguments more often. Each one costs a step today.

How it fits
- parseArgs reports a parse failure instead of an empty object, and the refusal says the arguments were not valid JSON.
- Add ToolArgumentRepair (Engine, new) in src/engine/tools, run by ToolDispatcher (Engine) against TOOL_SCHEMAS: a stringified array where an array is declared, and a string where an enum differs only in case.

Effort: S.

## 8. Measure cost, refusals and reliability in the evals

What and where
- Aider records cost, seconds per case and a well-formed rate beside the pass rate: aider/benchmark/benchmark.py. Cline reports pass^k: cline/evals/analysis/src/metrics.ts. Pi pairs runs with and without a change and reports lift: pi-mono/packages/evals/README.md.
- Tyto today: summary.md has pass rate, first-answer latency and tokens per second.

Why it fits
- Tyto's model choice is a cost decision, and nothing prices a run.
- A case can pass 5 of 5 while spending half its budget on refusals. That count is the early signal when trying a cheaper model, and the measure ideas 2, 3 and 7 should move.

How it fits
- All inside src/testUtils/evals. TokenUsage (Model) is already recorded per step; a price per model in eval-config.ts gives dollars.
- The trajectory reader counts refusals, anchor misses and stuck endings per run. The tally adds pass^5.
- Paired runs come later: one suite invocation over two prompt variants, reported side by side.

Effort: S for the counters and cost, M with paired runs.

## 9. Undo a turn's vault writes

What and where
- Vault Operator snapshots before a task's first write and restores on undo: vault-operator/src/core/checkpoints/GitCheckpointService.ts. Cline does the same per turn with git stash: cline/sdk/packages/core/src/hooks/checkpoint-hooks.ts. Both need Node.
- Tyto today: a write that goes through the vault rather than the editor is marked "Undo not available" in the panel.

Why it fits
- Tyto writes one or two notes a turn, so keeping each note's text from before its first write is a full checkpoint. No git, no files, nothing to sync.

How it fits
- TargetNoteWriter (Engine) at src/engine/note-editing/target-note-writer.ts hands the before text of a vault-path write to a NoteSnapshotRepository (Engine, new), session-scoped and in memory.
- The panel offers undo on that entry. It restores only if the note still equals what the turn left, so a later manual edit is never overwritten.

Effort: M. Engine, session and a view all change.

## 10. Re-resolve AGENTS.md when the target note changes mid-turn

What and where
- OpenCode discovers instruction files from every file the agent reads: opencode/packages/core/src/tool/plugin/read.ts.
- Tyto today: the chain is resolved from the target note at the turn's start and held on TurnRepository (Engine). After open_note or a command moves the target to another folder, that folder's AGENTS.md is missing until the next turn.

Why it fits
- "Add oat milk to my shopping list" from a journal note is the README's own example of a turn that changes folder. The instructions that say how the list is written are the ones not loaded.

How it fits
- Where the target is rebound mid-turn, TurnRepository refreshes the chain through AgentsMdRepository (Agents). The next request's system prompt carries it, with the existing cap and fencing.
- Scope it to the target note. Loading instructions for every note merely read would let a search pull in unrelated folders' rules.

Effort: S.
