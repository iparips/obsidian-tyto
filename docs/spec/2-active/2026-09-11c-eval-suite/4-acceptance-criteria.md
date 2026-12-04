---
created: 2026-12-04
updated: 2026-12-04
---

# Acceptance Criteria

## Setup

- A Mistral API key in the environment the eval command reads
- The sample vault checked in, holding only invented content

### A prompt regression turns a case red

```gherkin
Given a case asserting resolve_date precedes the first glob
When  the resolve_date rule is deleted from the tool description and the suite runs
Then  that case reports a pass rate below its threshold
And   its failure names the utterance, the calls in order and the vault diff
```

### The unit suite is untouched

```gherkin
Given no API key in the environment
When  bun run verify runs
Then  it runs no eval case and takes as long as it did before
```

### A fork's pull request skips

```gherkin
Given a pull request from a fork that changes the system prompt
When  the eval workflow runs without the key
Then  the job is reported as skipped, not failed
```

### Results are kept

```gherkin
Given a scheduled run has finished
When  its results file is opened
Then  it names the model id, the commit and each case's tally
And   it holds no API key
```
