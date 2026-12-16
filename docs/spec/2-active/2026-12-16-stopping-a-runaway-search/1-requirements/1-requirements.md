---
created: 2026-12-16
updated: 2026-12-16
---

# Stopping A Search Pattern That Would Freeze Obsidian

## Motivation

grep_notes compiles the model's pattern into a JavaScript regular expression and runs it over every note it admits. The tag lines at the end of a grep result run the same pattern over every tag name in the vault. Neither can be interrupted once it starts: a match runs on the UI thread, and Obsidian stays frozen until it ends.

Some patterns take exponential or high-polynomial time on ordinary text. Timed in Node on this branch:

- `(\w+\s?)+$` against a 50-character line of ten words ending in "!" ran for 35 seconds.
- `.*.*.*z` against a 1,000-character line with no "z" ran for 35 seconds, and passed a minute on 3,000 characters. It has no nested quantifier.

A pasted paragraph is often a single line of 1,000 characters or more. The pattern comes from the model, so a bad one can arrive by mistake, or through prompt injection from a note the model has read. On mobile the CPU is slower, and the OS may kill a frozen app.

Today the only guard is NoteGrep.compiled (Search), which catches a pattern that will not compile and turns it into a refusal the model can retry from. Decisions are in [3-decisions.md](3-decisions.md).

## In Scope

- grep_notes runs its pattern over the notes it admits in a Web Worker, off Obsidian's UI thread. A note the pattern spends more than 1 second on stops the search, and the next note resets that limit (D1, D2).
- The tag lines a grep ends with get the same protection: TagReader.findTagsMatching (Search) runs the grep's pattern over every tag name in the worker, under the same 1-second limit per tag name. A 30-character tag is long enough for `(a+)+b` to run for seconds. A tag match stopped after the grep succeeded fails the whole call, as a stalled grep does, and records none of its paths as found.
- A stopped search fails the tool call the way an invalid pattern does today, and the turn carries on. The refusal tells the model plainly why: its pattern ran past the time limit on one note, the regex shapes that do that, and that plain words or a simple alternation will work (D3).
- grep_notes's description tells the model, before it writes a pattern, that a time limit applies, which regex shapes to avoid, and what to write instead (D1).
- Ordinary patterns behave as today: plain text, alternations such as `Jon|John`, character classes, and a single `.*` between two words. Their results, counts, excerpts and ordering do not change.
- A unit test runs a known catastrophic pattern through grep_notes and through the tag search in a real worker thread, with the limit shortened for the test, and each is stopped and refused in well under a second.

## Out Of Scope

- The path globs, path_pattern, exclude_path_pattern and glob_notes's pattern. They compile through minimatch against paths rather than note bodies, and the issue names only the grep and the tag search. A follow-up issue can cover them if they prove a risk.

## References

### Task

- [Issue #12](https://github.com/iparips/obsidian-tyto/issues/12) - open first: the problem, the three suggested fixes and the tests asked for.
- src/search/grep/note-grep.ts - open when changing how a grep compiles and runs its pattern; NoteGrep.compiled and NoteGrep.invalid (Search) hold today's guard.
- src/search/tag-reader.ts - open when changing the tag half; TagReader.findTagsMatching and TagReader.compiled (Search).
- src/engine/tools/search-tools-service.ts - open when changing how a refusal reaches the model; SearchToolsService.grep (Engine) runs the grep, then the tag search, on the same pattern.
- src/engine/tools/schemas/search-tool-schemas.ts - open when changing what grep_notes's description and its pattern's description tell the model.
- src/engine/tools/outcomes/harness-tool-outcomes.ts - open when checking how a refusal reaches the panel; TextReturned.refusing (Engine) turns a Refusal into a Refused step carrying its reason.
- package.json - open when shipping the worker; the build script bundles src/main.ts into the single main.js, so the worker's code must travel inside it.
- vite.config.mts - open when planning the unit tests; the suite runs under happy-dom, which has no Worker, so the tests need a stand-in for one.
