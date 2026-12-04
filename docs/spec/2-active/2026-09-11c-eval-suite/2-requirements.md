---
created: 2026-09-11
updated: 2026-12-05
---

# Requirements: Eval Suite

## Table of Contents

1. [Motivation](#motivation)
2. [In Scope](#in-scope)
3. [What a Case Asserts](#what-a-case-asserts)
4. [Out of Scope](#out-of-scope)
5. [References](#references)

## Motivation

A prompt change is a behaviour change, and the unit tests cannot catch a regression in judgement. AGENTS.md answers that with a hand test against a real vault and a real key, which runs when someone remembers, on whatever vault is open, and records nothing.

What regresses is mostly routing, not editing. Sixteen tools reach the model and four of them write. The rest search, read, resolve a date, offer a shortlist, load a skill or ask the user, and the tool descriptions spend most of their words on ordering rules that never show in a note's final content.

Every defect fixed since 0.5.0 needed a vault with size and shape to show itself: a search that found nothing, a judgement question over a week of journal notes, a lookup repeated in a loop, a batch read across notes, a misheard name. A vault of two notes written into the case cannot put the model in front of those choices, so the suite runs against one sample vault shaped like a real one.

## In Scope

### The sample vault

- FR1. One sample vault, checked into the repo as a folder of Markdown files: journal folders by week, projects, a skills folder, tags inline and in frontmatter, enough notes that a search has to choose among them.
- FR2. Every name, fact and note body in it is invented. No content from a real vault, per the never-commit-a-transcript rule in AGENTS.md.
- FR3. A case may add or replace a few notes on top of the shared vault, declared inline in the case, so a case needing one particular state does not fork the vault.
- FR4. Each run works on a fresh copy, so no run sees another's edits and the clean vault is there to compare against.

### The fakes

- FR18. Where a fake of the Obsidian API has logic of its own, unit tests pin it to how Obsidian behaves, each behaviour confirmed once against the real app. Otherwise a fake that drifts lets a case pass here that fails for a user, and nothing says so.
- FR19. Tags first: frontmatter tags as a list and as a comma-separated string, a `tag` key beside `tags`, nested tags, and no tag inside code. Then the editor and tabs: an open note whose editor text differs from the file on disk, which is where the 0.5.5 stale-write defect lived.
- FR20. Vault reads and commands need no such tests: reads return files from disk unchanged, and a command's effect is declared by its case (D2).

### Running a case

- FR5. Build the engine the way the plugin wires it, with the real model provider and every tool the model can call, so a pass exercises the shipped path. No tool is stubbed: what the model reads back is what our tool code returns, since a tool returning too little is itself a defect the suite must catch. Only the Obsidian API beneath the tools is faked, and only where D1 says so.
- FR6. Pin today's date per case, through both the prompt's date message and resolve_date, so a case about last Tuesday means the same day on every run.
- FR7. Record every tool call the model makes, in order, across every model call of the turn, together with what each call returned to the model.
- FR8. Answer ask_user and choose_note from the case, so a turn that asks the user a question can run unattended. A case that gives no answer fails when the model asks.
- FR9. Run a case a stated number of times, pass it when its passes reach its stated threshold, and report the tally.
- FR10. Pin the model id in the suite's own configuration and record it with the results, so a red run tells our change apart from the model moving.

### Writing a case

- FR11. A case is one data file: the utterance, the target note, the pinned date, any overlay notes, scripted answers, the assertions, the run count and the threshold.
- FR12. Adding a case changes one data file and no source file.

### Reporting and CI

- FR13. For each failing case, show the utterance, the tool calls in order with what each returned, and the vault diff, so the failure reads without a rerun.
- FR14. Write the results to a machine-readable file as well as the console, holding the model id, the commit and each tally.
- FR15. Report a failed provider call, such as a rate limit, as an error rather than a model failure.
- FR16. Run on a schedule and on pull requests that change the prompt or the tool schemas. Never on every push, and never inside `bun run test` or `bun run verify`.
- FR17. Skip rather than fail where no API key is available, so a fork's pull request is not blocked.

### Non-functional

- NFR1. The unit suite stays offline, free and unchanged in duration.
- NFR2. No case and no result file holds an API key.
- NFR3. A full run finishes inside a nightly job's time, with cases running concurrently up to the provider's rate limit.
- NFR4. The vault is no bigger than its cases need, since every note the model reads is paid for on every run.

## What a Case Asserts

Four families, ranked by how much regression each catches.

| Family      | Reads from          | Catches                                  |
| ----------- | ------------------- | ---------------------------------------- |
| Trajectory  | Recorded tool calls | Wrong route, skipped step, loops         |
| Vault state | The copied vault    | Wrong or malformed edit                  |
| Restraint   | The vault diff      | Unasked edits, a note other than the one |
| Answer text | answer_from_search  | A wrong fact in a read-only reply        |

- Trajectory: a tool was called, one call preceded another, exactly one of a pair was called, and the model-call count stayed under a cap.
- Vault state: the target note equals, contains, or contains under a named heading.
- Restraint: nothing outside the target changed, and a question called no edit tool. With a copied vault this is a diff, not a list of regions to watch.
- Answer text: a fact appears in the answer and its sources name the right note. Never the wording: a suite that fails on phrasing stops being read.

A threshold is measured before it is written down. A new case runs about ten times first, and one sitting near 60 percent is a prompt bug, not a threshold to lower.

## Out of Scope

- An in-memory vault declared inside each case. Replaced by the sample vault, for the reason in Motivation.
- Judging prose with a model. A later option for one family, not the suite's assertion style.
- Comparing models. The suite watches one pinned model for drift in our prompt.
- Testing transcription, which is a different provider call and a different fixture.

## References

### Task

- src/testUtils/builders.ts - open first: anEngine, the wiring the runner reuses with the real provider in place of the mock
- src/engine/tools/tool-schemas.ts - the sixteen tools and the ordering rules the trajectory family guards
- src/testUtils/fake-vault.ts and `src/testUtils/__mocks__/obsidian.ts` - the fakes the sample vault loads into, and the getAllTags stand-in FR19 starts with
- src/engine/tools/date-tool-service.ts and src/model/prompt/date-message.ts - the two places today's date enters, which FR6 pins

### Project

- [3-decisions.md](3-decisions.md) - open first for the design: D1 holds the boundary diagram, faked Obsidian against the real app
- [docs/plan/4-safe-for-a-stranger.md](../../../plan/4-safe-for-a-stranger.md) - where the suite sits in the plan

### Architecture

- [docs/architecture/4-the-turn.md](../../../architecture/4-the-turn.md) - open when deciding what the runner records, since a turn is several model calls
- [docs/architecture/5-asking-the-model.md](../../../architecture/5-asking-the-model.md) - open when pinning the date, since the prompt carries it
