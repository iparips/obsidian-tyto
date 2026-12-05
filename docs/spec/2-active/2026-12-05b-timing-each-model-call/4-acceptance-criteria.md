---
created: 2026-12-05
updated: 2026-12-05
---

# Timing Each Model Call: Acceptance Criteria

## Setup

- The plugin installed from a development build in a test vault
- A configured Mistral API key
- A note open, and a stopwatch

### A step's duration matches the wait

```gherkin
Given a turn that edits the open note in one step
When  the user speaks an instruction and copies the transcript once the edit lands
Then  the step's duration is within a second of the wait the stopwatch measured
```

A duration far below the wait points at time spent outside the provider call: transcription, or the panel.

### A dropped connection is timed

```gherkin
Given a turn whose provider call is in flight
When  the user turns off the network and waits for the panel to report the failure
Then  the transcript's last step says the provider call did not return
And   names how long it waited
```

### The summary answers "is Mistral slow?"

```gherkin
Given a session of at least five turns
When  the user copies the transcript
Then  the metadata row names the call count, total, median and slowest duration
And   the slowest matches the slowest step in the body
```

### Tokens grow through a long turn

```gherkin
Given a turn that searches the vault over several steps
When  the user copies the transcript
Then  each step names its prompt and completion tokens
And   the prompt tokens rise from step to step
```

Flat prompt tokens across steps mean the usage is read from the wrong response, not that the history stopped growing.

### The transcription is timed

```gherkin
Given a spoken utterance
When  the user copies the transcript after the turn
Then  the utterance entry names how long transcription took
```
