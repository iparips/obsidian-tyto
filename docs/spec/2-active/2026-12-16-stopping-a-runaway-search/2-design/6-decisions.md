---
created: 2026-12-16
updated: 2026-12-16
---

# Decisions: Design

D1 to D3, in [../1-requirements/3-decisions.md](../1-requirements/3-decisions.md), settled the approach. The design raised D4 for the worker it no longer has, and raises none for re2js. The build review raised D5, on what a large counted repeat costs.

## Decisions

### D5: Should search refuse, or steer the model away from, a pattern with a large counted repeat such as .{0,100}? [open, blocking]

Raised by the build review. re2js matches in time linear in the note's length, but also in the pattern's size, and a counted repeat such as `{0,100}` copies its body a hundred times. Timed in Node on this branch, over a vault of 1,000 notes of 2 KB each:

| Pattern                        | re2js                | RegExp (JavaScript), today |
| ------------------------------ | -------------------- | -------------------------- |
| `dentist`                      | 0.1 s                | 0.001 s                    |
| `.{0,100}dentist`              | 3.1 s                | 0.3 s                      |
| `[\s\S]{0,100}dentist`         | 8.3 s                | 0.9 s                      |
| `(\w+\s?){1000}$`, on one note | 1.8 s per 10 KB note | hangs                      |

So a shape RegExp ran in a third of a second now holds the UI thread for seconds on desktop, and longer on a phone. `(\w+\s?){1000}$` compiles, since 1000 is RE2's limit, and costs minutes over a vault. grep_notes's description tells the model that repeat counts up to 1000 are fine and that nested quantifiers run quickly.

Scenario: the user asks "which notes mention the dentist near an appointment", and the model sends `.{0,100}dentist` over a 2 MB vault on a phone.

- Accept: Obsidian freezes for around ten seconds, then the answer arrives.
- Refuse a large pattern: re2js reports a compiled pattern's size as RE2JS.programSize (re2js), 209 for `.{0,100}dentist` and 6,003 for the {1000} pattern. Search refuses one over a cap with the reason, and the model retries with `dentist` or `.*dentist`, which run in a tenth of a second.
- Steer only: grep_notes's description adds "a counted repeat such as .{0,100} is slow: prefer .* or plain words". The model usually follows it; a pattern that ignores it still freezes.

| Option                                                         | Cost                                                                                                                                                              |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Accept, as the build stands                                 | No change. A rare pattern can still freeze Obsidian for seconds to minutes, which is the thing the issue set out to stop                                          |
| 2. Refuse a pattern over a size cap                            | About ten lines and a test. Size is a loose proxy: `(meeting\|call).{0,40}(dentist\|doctor)` sizes at 123 yet runs fast, so a low cap refuses some quick patterns |
| 3. Option 2 with a cap of about 500, and the description steer | Both costs. The cap stops the minutes-long shapes, the steer keeps the model off the seconds-long ones. A description change wants an eval run                    |

Blocks the merge: option 2 or 3 changes the refusal text and what the model is told.

Recommend option 3: a cap alone either refuses quick patterns or lets the seconds-long ones through.

### D4: May one test helper import Node's worker threads, or should no unit test run a real worker? [resolved 2026-12-16]

Falls away. The answer to D1 replaced the worker with re2js, so no test starts a thread and no lint rule needs an exemption. Ilya.

## Assumptions

- RE2JS.matchAll (re2js) reports index in UTF-16 code units on a string input, as String.matchAll (JavaScript) does. Checked in the build: an emoji before the match moves the index by two. The emoji test in NoteGrep.find (Search) holds it.
- RE2JS.translateRegExp (re2js) given a RegExp keeps every ordinary pattern's matches: its README lists `.`, `\s`, named groups and `\u` escapes as translated to their JavaScript meaning. Today's grep and tag tests run unchanged as the check. A test that fails names a construct to add to the refused list in the description.
- re2js's case folding, which follows Unicode as a RegExp with the u flag does, changes no result a user would notice. The difference is letters such as ſ matching s.
- bun build bundles re2js's CommonJS or ES module entry into main.js without a dependency the plugin cannot ship. Checked in the build: the minified main.js holds re2js inline and requires nothing but obsidian.
