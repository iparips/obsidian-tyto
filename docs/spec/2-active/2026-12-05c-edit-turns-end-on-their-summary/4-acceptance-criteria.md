---
created: 2026-12-05
updated: 2026-12-05
---

# Edit Turns End On Their Summary: Acceptance Criteria

## Setup

- A vault with a skills folder holding a skill whose instructions glob its own references folder, such as a journal skill
- Search enabled, and a real API key
- Today's daily note open

### A dictated entry ends on the model's summary

```gherkin
Given the journal skill applies to the utterance
When  the user dictates "Add a note under a heading Jon agreement: we go outside at 2.30pm on Sunday"
Then  the panel reply summarises the edit
And   the copied transcript shows no answer_from_search correction step
```

If the correction still appears, check which glob or grep in the transcript returned paths outside the skills folder.

### A vault question still answers through the tool

```gherkin
Given a vault with notes mentioning Jon
When  the user asks "What did I agree with Jon last week?"
Then  the panel shows the answer as a copyable block with sources
```

### A summary after a search-then-edit reads naturally

```gherkin
Given notes from last week mentioning Jon
When  the user says "Find what I agreed with Jon last week and add it here"
Then  the edit lands in the open note
And   the reply says what was written rather than defending that nothing more was needed
```
