---
created: 2026-12-16
updated: 2026-12-16
---

# Review: Requirements

## Requirements Review

2026-12-16. The reviewer said not ready; with the six fixes below the stage is ready.

### Req-1: A check expected a console line nothing produces [fixed]

The check on the model hearing why read the refusal from the developer console, and `grep -rn "console\." src` finds no tool logging. A refusal reaches the panel as a Refused step, through TextReturned.refusing (src/engine/tools/outcomes/harness-tool-outcomes.ts:30).

Fixed: the check now reads the Refused grep_notes step in the panel, and Setup no longer opens the console.

### Req-2: The unit test could not finish in under a second against a 1-second limit [fixed]

In Scope asked for a catastrophic pattern to finish in well under a second, while D2 stops it only after 1 second. The suite runs under happy-dom, which has no Worker.

Fixed: the test runs in a real worker thread with the limit shortened, and vite.config.mts joins References.

### Req-3: The tag lines' protection left its limit and outcome open [fixed]

SearchToolsService.grep records the grep's paths before running the tag search (src/engine/tools/search-tools-service.ts:56-60), so a stalled tag match had no stated result.

Fixed: In Scope gives the tag match the same 1-second limit per tag name, and a stopped tag match fails the whole call with no paths recorded.

### Req-4: References missed the build script, the test environment and the refusal path [fixed]

Fixed: package.json, vite.config.mts and src/engine/tools/outcomes/harness-tool-outcomes.ts join Task.

### Req-5: Two acceptance checks had compound Thens [fixed]

Fixed: each is split into two checks, one behaviour each.

### Req-6: Code mentions lacked their system, and a table cell held backticks [fixed]

Fixed: References name each class with its system, and the D1 table cell is plain text.

## Requirements Review (round 2)

2026-12-16, after D1 changed to re2js and the requirements were rewritten. The reviewer said not ready; with the fixes below the stage is ready. The reviewer could not run node or bun here, so it read re2js 2.11.0's built source instead.

### Req-7: The list of what RE2 refuses was incomplete [fixed]

re2js also refuses repeat counts over 1000 (build/index.cjs:4721, :5037) and a letter escape such as `\e` (:4829). Its messages say "invalid escape sequence", never "backreference".

Fixed: In Scope lists all four shapes, and says the plugin supplies the wording the model reads.

### Req-8: The speed assumption leaned on a prefilter every grep skips [fixed]

re2js skips its literal prefilter for a case-folded pattern (build/index.cjs:3575), and every grep is case-insensitive.

Fixed: the assumption now rests on the lazy DFA, and the hand-run ordinary search on a phone is its check.

### Req-9: "No pattern can hang" overstated a per-match guarantee [fixed]

matchAll runs one linear search per match, so a pattern that scans ahead before a short match can cost time quadratic in the note's length.

Fixed: In Scope claims linear time per search, and a new assumption names the quadratic shape and its follow-up.

### Req-10: Ordinary results do change in two edge cases [fixed]

RE2 folds case by Unicode's rules and matches whole code points, so `s` matches "ſ" and `.` takes an emoji whole.

Fixed: In Scope names both.

### Req-11: Code mentions lacked their system, and a paragraph backticked two kinds of thing [fixed]

Fixed: RegExp (JavaScript) and Refusal (Engine) carry their systems, and D1's body names the RegExp in plain words.

### Req-12: Out Of Scope listed readings nobody proposed [fixed]

The path globs and the plugin's own RegExps were never proposed as in scope.

Fixed: Out Of Scope keeps only the eval case D3 declined.

### Req-13: A defect with no Steps To Replicate [fixed]

Fixed: the section is added, from the long-line case in D1.

### Req-14: The Motivation timings could not be re-run [rejected]

They were measured in Node in the first run on this branch. A reviewer without node cannot repeat them, which leaves them unverified, not wrong.

## Requirements Review (round 3)

2026-12-16, of the requirements rewritten for ADR 2's shape check. The reviewer said not ready. Ilya accepted every finding, and all are fixed.

### Req-15: Today's code and the dependency's removal were misstated [fixed]

NoteGrep.compiled and TagReader.compiled (Search) exist on origin/main, not on this branch's re2js build, and nothing said re2js comes out.

Fixed: Motivation says "on origin/main", and In Scope has a line removing re2js.

### Req-16: Out Of Scope held a reading nobody proposed, and missed one the issue did [fixed]

Fixed: "Every other RegExp in src" is gone again, and the issue's length cap on patterns is out of scope, since ADR 2 drops it.

### Req-17: Sections out of order, and one not allowed [fixed]

Fixed: In Scope comes before Steps To Replicate, and the Known Limits bullets moved into the decisions file's Assumptions.

### Req-18: The first acceptance check used the wrong terms [fixed]

Fixed: it says "quantified group" and "progress line".

### Req-19: D1's table lost its stars to prettier [fixed]

Fixed: the cell escapes them, so it shows .\*.\*.\*z and (a|ab)\*.

### Req-20: Smaller wording breaches [fixed]

Fixed with the rewrite for D6.

## Requirements Review (round 4)

2026-12-16, after D6. The reviewer said not ready; with the four fixes below the stage is ready. It checked all twelve example patterns against the rule, and each lands where In Scope puts it.

### Req-21: The product cap had no hand check [fixed]

Fixed: an acceptance check greps a 3,000-character line with `.*\s.*\s.*dentist` and expects a refusal naming the repeats.

### Req-22: No hand check ran a pattern at the cap [fixed]

Fixed: a phone check greps `.*dentist`, product 50, and expects no visible freeze.

### Req-23: "Before compiling" contradicted the invalid message coming first [fixed]

Fixed: In Scope says "before matching", and an invalid pattern that also breaks a shape rule gets today's message.

### Req-24: Lazy repeats and literal braces were open to reading [fixed]

Fixed: In Scope says a lazy `?` adds nothing and a brace that opens no count is a literal.
