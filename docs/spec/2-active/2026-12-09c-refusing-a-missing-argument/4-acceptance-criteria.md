---
created: 2026-12-09
updated: 2026-12-09
---

# Refusing A Missing Argument: Acceptance Criteria

The unit suite covers the refusal itself. The one check left for a person is whether a real model recovers from it.

## Setup

- The eval suite, with a Mistral API key

### The questions group still passes

```gherkin
Given the questions-about-my-notes group
When  the eval suite runs it on the default model, five runs per case
Then  every case passes at the threshold it passes at today
And   no transcript shows a grep for "undefined"
```

A case that newly fails, with a refusal for a missing argument in its transcript, was passing on an incomplete call. Read the transcript before changing the case.
