---
created: 2026-12-16
updated: 2026-12-16
---

# Review: Build

## Handoff to Review

2026-12-16. Built from ee11ce6f. `bun run verify` passed on the last commit.

- The unsupported text and grep_notes's pattern description no longer name `\e`. RE2JS.translateRegExp (re2js) turns `\e` into a plain `e`, so RE2 never refuses it; a scratch run showed it. Fixed in 3-changed-members.md and 1-requirements.md.
- Both texts say "lookaheads such as (?=x) and (?!x), lookbehinds" rather than writing a lookbehind's syntax. The obsidianmd/regex-lookbehind lint rule reads `(?<=` in any string literal as a lookbehind, and a suppression would need Ilya's decision.
- The timing tests use smaller inputs than 4-unit-tests.md named: a 1,200-character line for the dentist pattern, eight words for `(\w+\s?)+$`, and 26 a's for `(a+)+b`. On Node 24, today's RegExp code takes 6 to 10 seconds on each of these, inside vitest's 10-second timeout, and each test failed against it before the change. A 3,000-character line would have run for hours. The plan is updated to match.
- SearchPattern.compile (Search) catches through SearchPattern.compileWithRE2 and SearchPattern.asRefusal, so neither method nests a branch inside its catch.
- `bun run report:branch` ran with its judge failing: the nested Claude it calls is not logged in on the CI runner. The deterministic report lists no file.

Findings cleared:

- obsidianmd/regex-lookbehind, the unsupported text (src/search/search-pattern.ts) and the pattern description (src/engine/tools/schemas/search-tool-schemas.ts): reworded so neither writes `(?<=` or `(?<!`
- max-depth, SearchPattern.compile (src/search/search-pattern.ts): moved the catch into SearchPattern.compileWithRE2, and its type check into SearchPattern.asRefusal

## Build Review

2026-12-16. Not ready: one finding is fixed and one is parked as D5, a blocking decision. Test coverage: [3-test-coverage.md](3-test-coverage.md).

### Build-1: A counted repeat such as .{0,100} holds the UI thread for seconds [parked]

re2js is linear in the note's length but also in the pattern's size. Timed in Node over 1,000 notes of 2 KB, `.{0,100}dentist` took 3.1 s against RegExp's 0.3 s, and `[\s\S]{0,100}dentist` 8.3 s against 0.9 s. `(\w+\s?){1000}$` compiles, since 1000 is RE2's limit, and took 1.8 s on one 10 KB note. The design's goal, that no pattern can freeze Obsidian, does not hold for these, and grep_notes's description says repeat counts up to 1000 are fine.

Parked: D5 in [../2-design/6-decisions.md](../2-design/6-decisions.md), whether to refuse a pattern over a size cap, steer the model off counted repeats, or both.

### Build-2: SearchPattern.compile type-checks the RE2 exception twice [fixed]

src/search/search-pattern.ts: SearchPattern.compileWithRE2 (Search, new) caught the error, SearchPattern.asRefusal checked it was an RE2JSSyntaxException (re2js) and handed it back as a union, and SearchPattern.compile checked its type again. The split avoided max-depth but moved the branch rather than removing it, and asRefusal starts with no verb and shares its name with ToolCallOutcome.asRefusal (Engine), which means something else.

Fixed: SearchPattern.compile holds the try, and its catch calls SearchPattern.refuseOrRethrow (Search, new), which rethrows anything but an RE2JSSyntaxException and builds the failure once.

### Checks

| Check             | Result                                                                                                                                                                      |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spec delta        | Pass: SearchPattern, NoteGrep, TagReader, the description and the dependency match 3-changed-members.md; the handoff's departures (\e, lookbehind wording, test sizes) hold |
| Unrequested edits | Pass: AGENTS.md and the idea and archived design tables are whitespace from the verify run's prettier                                                                       |
| New branch tests  | Pass with gaps: every new branch is tested but the rethrow of a non-RE2 error, which the design left untested; see 3-test-coverage.md                                       |
| Leftovers         | Pass: no TODOs, logging, local paths or issue numbers in code                                                                                                               |
| Rules             | Build-2; otherwise pass against code-generation and code-unit-tests                                                                                                         |
| Repo rules        | Pass on the deterministic report, per the handoff. `bun run report:branch`'s judge cannot run in CI (no login), so it was not run in this review                            |
| Suppressions      | Pass: the diff adds none                                                                                                                                                    |
| Line moves        | Build-2. The regex-lookbehind rewording is a genuine fix: the texts name lookbehinds without writing their syntax                                                           |
| Gate              | Pass: `bun run verify` on the final tree, after the Build-2 fix                                                                                                             |

### Open questions

- A plain-word grep costs about 45 ms per MB of notes on desktop under re2js, against well under 1 ms under RegExp: a 7.7 MB vault took 0.35 s. The requirements assumed the user would not notice; the phone check in the acceptance criteria settles it.
- A pattern scanning to the note's end per match, such as `[\s\S]*z|.`, took 1.3 s on an 8,000-character note, as the requirements' assumption predicted.
- translateRegExp passes some escapes through as RE2 syntax that JavaScript reads as literal letters: `\z`, `\A`, `\Q...\E`, `\p{L}` and `[[:alpha:]]` now mean what RE2 says. `[\b]`, a backspace in JavaScript, is refused with text naming the wrong shapes. Each is rare in a model's pattern.

### Pre-existing

- None found on the lines the diff touched.
