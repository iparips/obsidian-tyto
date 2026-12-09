---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Acceptance Criteria

## Setup

- A vault with at least one markdown note
- A configured Mistral API key
- The model set to deepseek-v4-1-flash-1017 at low effort, unless a check says otherwise

### A spoken turn still edits the note

```gherkin
Given a note open on desktop
When  the user asks for an edit by voice
Then  the edit lands as it did before streaming
And   the turn's summary reads in full
```

If the summary is cut short, the assembler dropped a chunk.

### The real stream carries the usage

```gherkin
Given a finished turn of at least two calls
When  the user copies the transcript
Then  each Call line names a first answer, an output rate, and its prompt and completion tokens
```

A Call line with a first answer but no tokens and no rate means the stream carried no usage on any chunk. The line formats are unit-tested; this check is that Mistral's real stream feeds them.

### A reasoning model answers later than it starts

```gherkin
Given the reasoning effort set to high
When  the user runs a turn and copies the transcript
Then  a Call line's first answer is several seconds after the call began
```

A first answer under a second at high effort means thinking chunks were counted as the answer.

### Cancelling mid-reply stops the call

```gherkin
Given a turn whose call is still replying
When  the user cancels the turn
Then  the panel shows the turn cancelled within a second
```

Runs on desktop, iOS and Android. A cancel that waits for the reply to finish means the stream's reader ignores the abort.

### Mobile streams rather than buffers

```gherkin
Given a note open on iOS or Android
When  the user runs a turn and copies the transcript
Then  each Call line's first answer is clearly shorter than its duration
```

A first answer equal to the duration means the WebView buffered the whole body.

### An eval run summarises the low model

```gherkin
Given the eval suite pinned to deepseek-v4-1-flash-1017 at low
When  the suite finishes
Then  summary.md names the median first answer and median output rate
```
