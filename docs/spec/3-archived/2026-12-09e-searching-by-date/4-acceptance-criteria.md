---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Acceptance Criteria

## Setup

- The eval suite, with a Mistral API key
- The per-case spend from 2026-12-09d-counting-what-a-case-costs, recorded on the default model before this change
- A personal vault with daily notes, on desktop and on a phone

### The challenges question costs less

```gherkin
Given the questions-about-my-notes group on the default model
When  the eval suite runs it, five runs per case
Then  every case passes
And   challenges-last-month's median calls and prompt tokens are below the baseline
```

If calls do not fall and the transcripts show greps with path patterns rather than from and to, the prompt is not steering the model to the span, not the tool.

### A span reaches archived notes on a real vault

```gherkin
Given a personal vault whose older daily notes have been moved to another folder
When  the user asks what they wrote about a word during a month that crosses the move
Then  the answer cites notes from both folders
```

### Dates work on a phone

```gherkin
Given the same vault on a phone, search on
When  the user asks "what did I do yesterday"
Then  the copied transcript shows resolve_date's answer naming yesterday's note by path
```

A desktop pass with a phone failure points at moment's format parsing on mobile, the first assumption in [3-decisions.md](3-decisions.md).
