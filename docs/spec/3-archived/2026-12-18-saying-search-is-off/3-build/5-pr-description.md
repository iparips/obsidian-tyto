---
created: 2026-12-18
updated: 2026-12-18
---

# Say when vault search is off, with a link to turn it on

Spec: [docs/spec/3-archived/2026-12-18-saying-search-is-off](../index.md)

## Motivation

Vault search ships off, and a new user who asks a question about their notes gets a vague reply with no pointer to the setting. With commands allowed, the prompt even told the model to search and offer choose_note, neither of which it could call.

## Outline

- With search off, no prompt section or tool description mentions searching. The model is told search is off, and a request that needs it gets a fixed reply naming the setting, with a link to obsidian://tyto-settings.
- Dictation, edits to the open note, notes an allowed command opens, and questions about the open note all still work with search off.
- The plugin handles obsidian://tyto-settings by opening Obsidian's settings on Tyto's tab. It uses app.setting (Obsidian), which the public typings omit.
- The search setting is read on every step, so turning it on takes effect from the next turn with no Reset. With search on, the prompt says so, so an earlier search-off reply does not hold the model back.
- release-3-prompt.txt and every-section-prompt.txt are re-recorded on purpose (D2).
- The README, user guide and troubleshooting page say search starts off, what it unlocks, and what Tyto replies while it is off.

## Test plan

- Unit tests cover the search-off prompt sections, the tool descriptions, the live read, the link handler and the eval harness's search-off setting; `bun run verify` passes.
- Evals not run. Three new cases want a run through the Evals workflow: search-off-walk-question, search-off-heading-edit and search-off-list-question.
- Not yet run by hand: the acceptance checks in a dev vault, including the settings link on a phone.
