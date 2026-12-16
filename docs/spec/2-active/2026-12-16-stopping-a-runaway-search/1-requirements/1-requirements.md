---
created: 2026-12-16
updated: 2026-12-16
---

# Stopping A Search Pattern That Would Freeze Obsidian

## Motivation

grep_notes compiles the model's pattern into a RegExp (JavaScript) and runs it over every note it admits. The tag lines at the end of a grep result run the same pattern over every tag name in the vault. Neither can be interrupted once it starts: a match runs on the UI thread, and Obsidian stays frozen until it ends.

RegExp is a backtracking engine, and some patterns give it billions of ways to try the same text. Timed in Node, which runs the same engine as Obsidian:

- `(\w+\s?)+$` against a 50-character line of ten words ending in "!" ran for 35 seconds.
- `.*.*.*z` against a 1,000-character line with no "z" ran for 35 seconds, and passed a minute on 3,000 characters. It has no nested quantifier.

A pasted paragraph is often a single line of 1,000 characters or more. The pattern comes from the model, so a bad one can arrive by mistake, or through prompt injection from a note the model has read. On mobile the CPU is slower, and the OS may kill a frozen app.

On origin/main the only guard is NoteGrep.compiled (Search), which catches a pattern that will not compile and turns it into a refusal the model can retry from.

[ADR 2](../../../../developer/architecture/ADRs/2026-12-16b-guarding-search-patterns.md) explains why the slow patterns are slow, and weighs five ways to stop them. It chose a shape check in front of RegExp, which these requirements carry out. Decisions are in [3-decisions.md](3-decisions.md).

## In Scope

- Before matching, the grep and the tag match refuse a pattern that has either shape (D1, ADR 2):
  1. A quantified group: any group, capturing or not, followed by `*`, `+`, `?` or `{...}`, such as `(\w+\s?)+` or `(?:ab){2}`.
  2. Repeats whose choices multiply past 50. A repeat's choices are its range, max - min + 1, so `?` counts 2, `{0,20}` counts 21 and `\d{4}` counts 1. An unbounded repeat (`*`, `+`, `{n,}`) counts 50. The product runs over the whole pattern, alternation branches and lookarounds included. A lazy `?` after a repeat adds nothing, and a brace that opens no count is a literal.
- Lookarounds and backreferences are otherwise allowed, and every pattern that passes runs on RegExp (JavaScript) as today.
- A refused pattern fails as an invalid pattern does today, and the turn carries on. The refusal names the rule the pattern broke and what to send instead (D3).
- A pattern that is not a valid JavaScript regular expression is refused with today's message, unchanged, even when it also breaks a shape rule.
- grep_notes's pattern description says, in one sentence, which shapes are refused.
- re2js comes out of package.json and bun.lock, and NoteGrep and TagReader (Search) go back to RegExp.
- Unit tests show the guard's reach. Allowed: a plain word, `meeting.*john`, `.{0,20}dentist`, `\d{4}-\d{2}-\d{2}` and `(?=.*a)b`. Refused before they run: `(\w+\s?)+$`, `(\w+\s?){1000}$`, `.*.*.*z`, `.*\s.*\s.*dentist`, `.{0,100}.{0,100}z`, `.{0,20}.{0,20}z` and `.{0,100}dentist`.

## Steps To Replicate

1. Hold a note whose body is one line of 3,000 characters with no "dentist" in it.
2. Ask a question that leads the model to grep for `.*\s.*\s.*dentist`.
3. Obsidian freezes for tens of seconds while the one note is matched, and longer on a phone. The time grows with the cube of the line's length: 1,080 characters took 1.4 seconds in Node.

## Out Of Scope

- An eval case for a request that tempts a complex pattern (D3). The eval run the description change asks for covers the search cases that exist.
- A cap on the pattern's length, which issue #12 suggested. ADR 2 drops it: a short pattern such as `.*.*.*z` freezes, and a long plain one does not.

## References

### Task

- [Issue #12](https://github.com/iparips/obsidian-tyto/issues/12) - open first: the problem, the suggested fixes and the tests asked for.
- [ADR 2](../../../../developer/architecture/ADRs/2026-12-16b-guarding-search-patterns.md) - open when a rule's reason is unclear: the timings, the options weighed and the known limits.
- src/search/grep/note-grep.ts - open when changing how a grep compiles its pattern; NoteGrep.compiled and NoteGrep.invalid (Search) hold today's guard.
- src/search/tag-reader.ts - open when changing the tag half; TagReader.findTagsMatching and TagReader.compiled (Search).
- src/engine/tools/schemas/search-tool-schemas.ts - open when changing what grep_notes's pattern description tells the model.
- src/engine/tools/outcomes/harness-tool-outcomes.ts - open when checking how a refusal reaches the panel; TextReturned.refusing (Engine) turns a Refusal (Engine) into a Refused step carrying its reason.
