---
created: 2026-12-10
updated: 2026-12-10
---

# The Transcript And The Prompt Statement

## The History As Sent (D5)

The transcript records, per request, the history as sent in full. It writes it once per turn rather than once per step, and that is still exact.

- The projection cuts only between turns, so every step of a turn sends the same earlier turns.
- The current turn is sent whole, and each step's slice of the stored history already shows it.
- So what a step sent is the turn's earlier turns as sent, then the stored messages its slice holds.

Each step records its earlier turns, so the record stays per request. TranscriptTurnSection writes the first step's under the utterance, before Setup.

```text
## Conversation turn 5

Utterance: which notes was that from

### Earlier turns as sent

- user: What did I find challenging in the last month
- model: Getting up for the 6am swim ...

  Sources: [[5 - Archive/.../10-27-Tue]], [[5 - Archive/.../10-29-Thu]]
- user: Add a log entry saying bike ride after work
- tool call insert_text
  (json block)
- tool result
  (text block, clipped as sent)
...
```

Where nothing was cut, the turn writes one line, "Earlier turns: sent as stored". The first turn of a fresh session writes nothing.

### New interfaces

src/session/transcript/models/transcript-record.ts, existing class: RecordedTurnStep gains a last constructor parameter, and withProgressLines, withCharge and withProviderCall carry it.

```ts
    // What this request sent before the current turn. Null where it sent them as stored.
    readonly earlierTurnsSent: readonly ChatMessage[] | null = null,
```

src/session/transcript/transcript-repository.ts, existing class: recordCall gains a last parameter, stored on the step.

```ts
  recordCall(
    parts: ReadonlyMap<PartName, string>,
    historyLength: number,
    budget: TurnBudget | null = null,
    earlierTurnsSent: readonly ChatMessage[] | null = null,
  ): void
```

src/session/transcript/transcript-earlier-turns.ts (new): the block above, one line or block per message, in the shapes TranscriptTurnStep already writes.

```ts
export class TranscriptEarlierTurns {
  // Empty for a turn with no first step, and for turn 0 when nothing was cut.
  static build(turnIndex: number, firstStep: RecordedTurnStep | undefined): string[]
}
```

TranscriptTurnSection.build calls it after the utterance lines. ModelService is the one production caller of recordCall; the test files that call it with three arguments, and every test that builds a RecordedTurnStep, are unchanged by the defaults.

## The Prompt Statement (D9)

A fixed section, in every prompt, after DictationSection and before anything the vault says. It names the levels so the model knows a missing detail was cut, not never seen.

src/model/prompt/system-prompt-sections/earlier-turns-section.ts (new)

```ts
// Always stated, so the prompt never changes as a session grows (D9).
export class EarlierTurnsSection {
  static build(): string
}
```

The text it returns, four lines joined by newlines:

```text
Earlier turns of this conversation reach you abridged. The last finished turn is sent whole, with each refusal cut to the word Refused.
The turn before it keeps its tool calls, with long results cut short and long arguments replaced by their length.
Older turns keep only what the user said and your reply, with the notes an answer drew on, or a line saying the turn was not done.
A detail you no longer see may need looking up again: its absence does not mean you never looked, or that the vault lacks it.
```

SystemPrompt.build adds EarlierTurnsSection.build() directly after DictationSection.build(). The release 3 fixture, src/model/prompt/tests/fixtures/release-3-prompt.txt, ends with the dictation section, so re-recording it appends a blank line and these four lines.

The statement lands before any level, so for a few commits it describes abridging that is not yet happening. That is D9's choice: its tokens are measured alone, by their own eval run. The wording is a behaviour change, and that run is what judges it.
