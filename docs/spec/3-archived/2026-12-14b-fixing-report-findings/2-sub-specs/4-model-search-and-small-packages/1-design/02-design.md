---
created: 2026-12-14
updated: 2026-12-14
---

# Design: Model, Search And The Small Packages

Clears the findings in 33 source and 13 test files under model, search, settings, skills, shared, recorder, commands and agents, without changing what a user, the model or a test observes. Each fix names the genuine gain the parent's In Scope requires; a finding with no such fix is a proposed suppression in [12-decisions.md](12-decisions.md).

Every fix is a refactor, so design-format.md's Behaviour change, Behaviour sequence and Logging sections are dropped. Each reshaped file gets a Today | New table instead.

- [03-prompt.md](03-prompt.md) - search-section.ts split by the prompt's headings, the fixture that guards it, and the system-prompt test split
- [04-model.md](04-model.md) - the provider, the stream reader, the date values and the small model sweeps
- [05-search.md](05-search.md) - the grep sub-folder, GrepNarrowing, MatchTally, the Result renames and the search tests
- [06-small-packages.md](06-small-packages.md) - settings, skills, agents, commands, recorder and shared
- [07-handoffs.md](07-handoffs.md) - edits in other sub-specs' files, choiceOffered's deletion, and the fallow comments this build lands
- [08-suppressions.md](08-suppressions.md) - the ESLint suppressions sub-spec 6 adds when it promotes the rules: file, line, rule, reason
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan
- [11-tasks.md](11-tasks.md) - the build order
- [09-model-request.md](09-model-request.md) - D4.1: ModelRequest as capabilities, AGENTS.md chain, step and history; the tools built from the capabilities
- [10-grep-hits.md](10-grep-hits.md) - GrepHits keeps only what a grep found; the report reads how it was asked off the request

## Genuine Gains

Each table row cites one of the parent's three tests by letter.

| Key | Test                                                                                        |
| --- | ------------------------------------------------------------------------------------------- |
| R   | A reader finds a behaviour faster: a name says what a block does, or a concept gets a class |
| C   | A likely change touches fewer places                                                        |
| T   | A test can reach a branch it could not before                                               |
| S   | No genuine fix: suppressed, per the decision named                                          |
| M   | Mechanical sweep the parent's D1 names: unused export or member, Fn suffix, Result suffix   |

## The Verified Claims

Read on 2026-12-14, before this design.

- search-section.ts holds one private static method, rules, of 193 lines returning prompt text.
- The release-3 fixture test passes. It is the prompt with no commands, no skills and no search, so it never contains search-section's text, nor skill-section's, and holds ModelsRole only with the single-note reach line. It cannot guard this split alone; [03-prompt.md](03-prompt.md) adds the fixture that can.
- mistral-provider.ts line 105 fetches `${API_BASE}${path}`; its two callers pass '/audio/transcriptions' and '/chat/completions'.

## What Does Not Change

- Wiring: no class this sub-spec reshapes is constructed in src/wiring. GrepRequest and SearchHit are built in engine, listed in [07-handoffs.md](07-handoffs.md).
- The architecture docs: none names a file this design moves. 1-overview.md changes for D4.2's shared helper and its shared node, per 06-small-packages.md; 2-vocabulary.md and 5-asking-the-model.md for D4.1, per 09-model-request.md.

## Out Of Scope

- recorder.test.ts's onstop and ondataavailable fake members: D13 suppresses them in sub-spec 6.
- The test files whose only finding is max-lines under 240 lines: D11's limit clears them with no edit.
- version-bump.mjs and scripts: D17 leaves them to a follow-up spec.
