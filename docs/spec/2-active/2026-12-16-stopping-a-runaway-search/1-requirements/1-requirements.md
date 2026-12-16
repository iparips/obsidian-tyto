---
created: 2026-12-16
updated: 2026-12-16
---

# Stopping A Search Pattern That Would Freeze Obsidian

## Motivation

grep_notes compiles the model's pattern into a RegExp (JavaScript) and runs it over every note it admits. The tag lines at the end of a grep result run the same pattern over every tag name in the vault. Neither can be interrupted once it starts: a match runs on the UI thread, and Obsidian stays frozen until it ends.

Some patterns take exponential or high-polynomial time on ordinary text under a backtracking engine. Timed in Node on this branch:

- `(\w+\s?)+$` against a 50-character line of ten words ending in "!" ran for 35 seconds.
- `.*.*.*z` against a 1,000-character line with no "z" ran for 35 seconds, and passed a minute on 3,000 characters. It has no nested quantifier.

A pasted paragraph is often a single line of 1,000 characters or more. The pattern comes from the model, so a bad one can arrive by mistake, or through prompt injection from a note the model has read. On mobile the CPU is slower, and the OS may kill a frozen app.

Today the only guard is NoteGrep.compiled (Search), which catches a pattern that will not compile and turns it into a refusal the model can retry from. Decisions are in [3-decisions.md](3-decisions.md).

## Steps To Replicate

1. Hold a note whose body is one line of 3,000 characters with no "dentist" in it.
2. Ask a question that leads the model to grep for `.*\s.*\s.*dentist`.
3. Obsidian freezes for tens of seconds while the one note is matched, and longer on a phone. The time grows with the cube of the line's length: 1,080 characters took 1.4 seconds in Node.

## In Scope

- The grep and the tag match run the pattern through re2js, a JavaScript port of RE2, in place of RegExp (JavaScript) (D1). Each search for the next match runs in time linear in the text's length, so no pattern can backtrack into seconds on a note or a tag.
- Both still run on the UI thread, with no worker and no time limit (D2).
- A pattern RE2 cannot compile is refused as an invalid pattern is today, and the turn carries on. RE2 refuses backreferences such as `\1`, lookarounds such as `(?=x)`, repeat counts above 1000, and an escaped letter that JavaScript reads as the letter itself, such as `\e`.
- The refusal names the reason in words the model can act on. re2js's own messages, such as "invalid escape sequence", do not say "backreference", so the plugin supplies that wording.
- A pattern that is not a valid JavaScript regular expression is refused with today's message, unchanged.
- grep_notes's pattern description tells the model which regex syntax works and which is refused, before it writes a pattern.
- Ordinary patterns behave as today: plain text, alternations such as `Jon|John`, character classes, `\s` and `.` as JavaScript reads them, anchors, and a `.*` between two words. Their results, counts, excerpts and ordering do not change. Two edge cases do: RE2 folds case by Unicode's rules, so `s` also matches "ſ", and `.` matches an emoji as one character rather than two halves.
- A unit test runs `.*\s.*\s.*dentist` over a note holding one long line with no "dentist", and the grep finishes in well under a second (D3).

## Out Of Scope

- An eval case for a request that tempts a complex pattern (D3).

## References

### Task

- [Issue #12](https://github.com/iparips/obsidian-tyto/issues/12) - open first: the problem, the suggested fixes and the tests asked for.
- src/search/grep/note-grep.ts - open when changing how a grep compiles and runs its pattern; NoteGrep.compiled and NoteGrep.invalid (Search) hold today's guard.
- src/search/tag-reader.ts - open when changing the tag half; TagReader.findTagsMatching and TagReader.compiled (Search).
- src/engine/tools/schemas/search-tool-schemas.ts - open when changing what grep_notes's pattern description tells the model.
- src/engine/tools/outcomes/harness-tool-outcomes.ts - open when checking how a refusal reaches the panel; TextReturned.refusing (Engine) turns a Refusal (Engine) into a Refused step carrying its reason.

### Library

- [re2js on npm](https://www.npmjs.com/package/re2js) - open when choosing how a pattern is translated and compiled. Its README section "Translating Regular Expressions" lists what RE2 refuses and what it reads differently.
