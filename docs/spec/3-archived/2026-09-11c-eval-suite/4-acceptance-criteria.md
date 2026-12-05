---
created: 2026-12-04
updated: 2026-12-05
---

# Acceptance Criteria

## Setup

- A Mistral API key in the environment the eval command reads
- The sample vault checked in, holding only invented content
- Obsidian desktop, for the two fidelity checks

### A prompt regression turns a case red

```gherkin
Given mornington-walk, asserting resolve_date precedes the first search
When  the resolve_date rule is deleted from the tool description and the suite runs
Then  that case reports a pass rate below its threshold
And   its issue line names the broken before assertion, expected against actual
And   the failed run's session transcript shows glob_notes called before resolve_date
```

### The unit suite is untouched

```gherkin
Given no API key in the environment
When  bun run verify runs
Then  it runs no eval case and makes no network call
And   its duration grows only by the new offline tests
```

### A run without a key skips

```gherkin
Given no MISTRAL_API_KEY in the environment
When  bun run evals runs
Then  every case is reported as skipped, not failed
And   the output says the key is missing
```

### A judge question agrees with a person

Run when a case first gains a judge question.

```gherkin
Given a case with a judge question, run ten times
When  a person reads each run's transcript and answers the question themselves
Then  the judge's verdict matches theirs on every run
And   a question they disagree on is rewritten before the case's threshold is set
```

### Results are kept

```gherkin
Given a run with a failing case has finished
When  its results folder is opened
Then  results.json opens with the commit and model the run used, and whether the tree had uncommitted changes
And   it names each case's tally and the failing case's issue
And   each failed run's log and transcript open from the paths it gives
And   no file in the folder holds the API key
```

### Obsidian's tags are recorded

Run once when the vault is first written, and again whenever a note's tags change.

```gherkin
Given evals/vault opened as a vault in Obsidian, with indexing finished
When  the developer console runs the snippet below and its output is saved as evals/obsidian-tags.json
Then  bun run test passes the sample vault tag test
And   a failure there names the note whose tags the fake parses differently
```

```javascript
const { getAllTags } = require('obsidian')
copy(
  JSON.stringify(
    Object.fromEntries(
      app.vault
        .getMarkdownFiles()
        .map((f) => [f.path, getAllTags(app.metadataCache.getFileCache(f)) ?? []]),
    ),
    null,
    2,
  ),
)
```

### Obsidian's daily note lands where the fake puts it

```gherkin
Given evals/vault opened in Obsidian with the Daily notes core plugin on
When  Open today's daily note runs
Then  it opens or creates Week-WW/MM-DD-ddd for today under 1 - Journal/Weekly, from the template
And   that path matches DailyNotesSettings.getNotePathFor for today
```

### Obsidian's editors behave as the fakes do

```gherkin
Given a note open in Obsidian with no unsaved edits
When  its file is changed through the vault, and then the editor is typed into without saving
Then  the editor showed the vault's change, and the file on disk lacks the typed text until the view saves
And   each editor test in src/testUtils/tests names the Obsidian version this was seen on
```
