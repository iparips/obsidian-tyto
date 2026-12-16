---
created: 2026-12-16
updated: 2026-12-16
---

# Decisions: Stopping A Search Pattern That Would Freeze Obsidian

## Decisions

### D1: Refuse risky-looking patterns up front, or let any pattern run under a time limit? [resolved 2026-12-16]

None of the four: swap RegExp for re2js, a JavaScript port of RE2, in NoteGrep and TagReader (Search), so matching is linear and no pattern can hang. A pattern RE2 cannot compile fails as an invalid pattern does today, and grep_notes's description tells the model which patterns are supported and which are not. Ilya, replacing an earlier answer of option 3.

Today grep_notes passes the model's pattern straight to a RegExp (JavaScript) with the flags gi, and runs it over each note's text on the UI thread. Asked to find a line ending in a word, the model sends `(\w+\s?)+$`. A note holding the line "word word word word word word word word word word !" keeps that one match busy for 35 seconds, and Obsidian is frozen throughout. The tag lines then run the same pattern over every tag name.

Nested quantifiers are not the only cause. `.*.*.*z` has none, and against a 1,000-character line with no "z" it also ran for 35 seconds.

Scenario: the model sends `.*\s.*\s.*dentist` over a vault holding a pasted transcript on one 1,080-character line with no "dentist". That note alone held the UI thread for 1.4 seconds in Node, and the time grows with the cube of the line's length.

- Refuse up front: the pattern has no nested quantifier, so it passes the shape check unless the check also refuses several unbounded wildcards in a row. Obsidian freezes as today.
- Literal by default: the model must ask for a regex to get one. It sends `regex: true` because its pattern needs one, and Obsidian freezes as today.
- Time limit: the scan runs off the UI thread. After the limit the model is told its pattern took too long and to simplify it, and Obsidian stays responsive throughout.

| Option                                                                    | Cost                                                                                                                                                                                                             |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Refuse long patterns and nested quantifiers before compiling           | A few dozen lines and no new runtime piece. A heuristic: it misses the ._._._z shape and overlapping alternations such as (a\|ab)_, and may refuse a harmless pattern.                                           |
| 2. Match literally unless the tool call sets a regex flag                 | A schema and prompt change, so every search case's behaviour may move and the eval suite must judge it. A pattern sent with the flag is as dangerous as today.                                                   |
| 3. Run the grep and tag match in a Web Worker, stopped after a time limit | Closes every shape. The plugin's first worker: bundled inline from the single main.js, an async message path, and note text copied into the worker on each call. Slower to build and to unit-test than option 1. |
| 4. Option 1 for a fast, specific refusal, with option 3 behind it         | Both costs. The model hears why at once for the common mistake, rather than after the limit.                                                                                                                     |

Blocks the whole build: each option is a different change.

Recommend option 3. The timings show option 1 leaves ordinary-looking patterns able to freeze Obsidian, and the issue's aim is that none can.

### D2: How long may a search run before it is stopped? [resolved 2026-12-16]

No limit. A linear match cannot hang, so nothing needs stopping, and the question falls away with the answer to D1. Ilya.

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

No case. A unit test that `.*\s.*\s.*dentist` on a long line finishes fast is enough. Ilya, adding that a refusal must tell the model plainly why its pattern was refused.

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

- The model drops a backreference or lookaround when the refusal names it, as it fixes an invalid pattern today. If it repeats the pattern, each attempt spends a Turn step, and the step budget still ends the turn.
- re2js runs a plain search over a large vault fast enough that the user does not notice the change. Its indexOf prefilter does not help: re2js skips it for a case-insensitive pattern, and every grep is case-insensitive. The plain word runs on its lazy DFA instead, a pure-JavaScript automaton slower than V8's native RegExp (JavaScript). The hand-run check on an ordinary search, on a phone, is the test. If a large vault's grep is noticeably slower, measuring it is the follow-up.
- A note with many matches costs one linear search per match, not one search in all. A pattern such as `[\s\S]*z|.`, that scans ahead to the note's end before settling on a short match, could repeat that scan per character, quadratic in the note's length. A 10,000-character note could then cost around a second, far below today's exponential cases but not nothing. No pattern the model has sent has that shape. If one does stall in use, capping the matches counted per note is the follow-up.
- Few patterns the model writes use a backreference or lookaround, so the new refusal is rare. If the model leans on lookbehinds, re2js's linear-time lookbehind flag is a one-line follow-up.
