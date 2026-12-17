---
created: 2026-12-16
updated: 2026-12-16
---

# Decisions: Stopping A Search Pattern That Would Freeze Obsidian

## Decisions

### D1: Refuse risky-looking patterns up front, or let any pattern run under a time limit? [resolved 2026-12-16]

A shape check before compiling, keeping RegExp (JavaScript), as [ADR 2](../../../../developer/architecture/ADRs/2026-12-16b-guarding-search-patterns.md) records. Refuse a pattern with a quantified group, or whose repeats' choices multiply past 50 (D6 in the design). Ilya, at D5 and D6 in the design, replacing earlier answers of option 3 and then of re2js, which proved slower than RegExp on plain words and on counted repeats.

Today grep_notes passes the model's pattern straight to a RegExp (JavaScript) with the flags gi, and runs it over each note's text on the UI thread. Asked to find a line ending in a word, the model sends `(\w+\s?)+$`. A note holding the line "word word word word word word word word word word !" keeps that one match busy for 35 seconds, and Obsidian is frozen throughout. The tag lines then run the same pattern over every tag name.

Nested quantifiers are not the only cause. `.*.*.*z` has none, and against a 1,000-character line with no "z" it also ran for 35 seconds.

Scenario: the model sends `.*\s.*\s.*dentist` over a vault holding a pasted transcript on one 1,080-character line with no "dentist". That note alone held the UI thread for 1.4 seconds in Node, and the time grows with the cube of the line's length.

- Refuse up front: the pattern has no nested quantifier, so it passes the shape check unless the check also refuses several unbounded wildcards in a row. Obsidian freezes as today.
- Literal by default: the model must ask for a regex to get one. It sends `regex: true` because its pattern needs one, and Obsidian freezes as today.
- Time limit: the scan runs off the UI thread. After the limit the model is told its pattern took too long and to simplify it, and Obsidian stays responsive throughout.

| Option                                                                    | Cost                                                                                                                                                                                                             |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Refuse long patterns and nested quantifiers before compiling           | A few dozen lines and no new runtime piece. A heuristic: it misses the .\*.\*.\*z shape and overlapping alternations such as (a\|ab)\*, and may refuse a harmless pattern.                                       |
| 2. Match literally unless the tool call sets a regex flag                 | A schema and prompt change, so every search case's behaviour may move and the eval suite must judge it. A pattern sent with the flag is as dangerous as today.                                                   |
| 3. Run the grep and tag match in a Web Worker, stopped after a time limit | Closes every shape. The plugin's first worker: bundled inline from the single main.js, an async message path, and note text copied into the worker on each call. Slower to build and to unit-test than option 1. |
| 4. Option 1 for a fast, specific refusal, with option 3 behind it         | Both costs. The model hears why at once for the common mistake, rather than after the limit.                                                                                                                     |

Blocks the whole build: each option is a different change.

Recommend option 3. The timings show option 1 leaves ordinary-looking patterns able to freeze Obsidian, and the issue's aim is that none can.

### D2: How long may a search run before it is stopped? [resolved 2026-12-16]

No limit. Nothing runs off the UI thread, so there is nothing to stop, and the question falls away with the answer to D1. Ilya.

Only asked if D1 takes option 3 or 4. A vault-wide grep over thousands of notes legitimately takes a while on a phone, so the limit must not catch a slow vault.

Scenario: on a phone, the model greps a 4,000-note vault for "dentist", and separately sends `(a+)+b`.

- A limit on the whole search, say 3 seconds: the dentist search may be stopped on a slow phone, and the model is told to simplify a pattern that was already plain.
- A limit on each note, say 1 second without a note finishing: the dentist search runs as long as it needs. `(a+)+b` is stopped one second into the note it stalls on.

| Option                                       | Cost                                                                    |
| -------------------------------------------- | ----------------------------------------------------------------------- |
| One limit for the whole search               | Simplest to state; can stop a legitimate search on a large vault        |
| A limit per note, reset as each one finishes | A progress message per note from the worker; never stops a plain search |

Recommend a limit per note, of 1 second: no plain pattern spends that long on one note.

### D3: Add an eval case for a request that tempts a complex pattern? [resolved 2026-12-16]

No case. Unit tests that the refused shapes never run are enough. Ilya, adding that a refusal must tell the model plainly why its pattern was refused.

The issue asks for one: a request that tempts the model into a complex pattern still finishes within the turn budget. The model rarely writes such a pattern, so the case mostly passes whether or not the guard ever fires. It still catches a guard that refuses ordinary patterns, which would leave the model unable to answer.

Scenario: the case asks "Which notes mention a word repeated twice in a row", which invites a backreference or nested group.

- With the case: a guard that refuses too much fails it, and the run log shows what the model sent and what came back.
- Without it: a guard that refuses too much shows first in daily use.

| Option       | Cost                                                                                  |
| ------------ | ------------------------------------------------------------------------------------- |
| Add one case | One case file and one eval run, which only you can dispatch, before it is trusted     |
| No case      | Unit tests alone cover the guard, and none judges the model's recovery from a refusal |

Recommend adding one case, asserting only that the turn answers and edits nothing.

## Assumptions

- The model rewrites a refused pattern when the refusal names the rule and what to send instead, as it fixes an invalid pattern today. If it repeats the pattern, each attempt spends a Turn step, and the step budget still ends the turn.
- Few patterns the model writes repeat a group or multiply past 50, so refusals are rare. ADR 2's follow-up applies if they prove frequent and the retries fail: route a refused shape to a linear engine rather than refuse it.
- Some fast patterns are refused, accepted in ADR 2. The product overstates repeats that cannot take the same characters: `meeting.*john.*friday` and `.{0,20}\s.{0,20}\sdentist` run fast but are refused, and the model retries with a simpler one.
- One unbounded repeat still costs time in proportion to the line's length squared, so a single line of tens of thousands of characters can take seconds, accepted in ADR 2.
- Time also grows with the vault's size, so a pattern at the cap takes about a second on a 10 MB vault, accepted in ADR 2.
