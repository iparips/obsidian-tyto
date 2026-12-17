---
created: 2026-12-16
updated: 2026-12-16
---

# Review: Design

## Design Review

2026-12-16. The reviewer said not ready. Seven findings are fixed and one was parked as D4, which fell away when D1 moved to re2js.

### Des-1: The worker scope's onmessage property fails lint [fixed]

eslint.config.mjs:41-53 wants an Fn suffix on a function-typed property not matching on[A-Z], and :39 forbids assigning to a parameter's property, which matchInWorker setting scope.onmessage does.

Fixed: WorkerScope.addEventListener (Search, new) takes the listener as a parameter named onMessage, and matchInWorker calls it.

### Des-2: The thread double's Node import fails lint [parked]

obsidianmd/no-nodejs-modules warns on node:worker_threads, verify allows no warnings, and an exemption is a suppression only Ilya can approve.

Parked: D4 in [6-decisions.md](6-decisions.md).

### Des-3: Two assumptions were checkable but unchecked [fixed]

The minified toString text and terminate interrupting a regex can each be checked with a scratch run. No JS runtime was allowed in this run.

Fixed: task 1 in [5-tasks.md](5-tasks.md) checks both before any code is written.

### Des-4: The first note's limit also timed worker start-up and the text copy [fixed]

The timer was armed before post, so a slow phone booting the worker over a large vault could refuse a plain search, and a loaded CI runner could flake the 100 ms thread tests.

Fixed: the worker posts started once it holds the texts and the compiled pattern, and only that arms the timer.

### Des-5: The eval list missed cases that call grep_notes [fixed]

docs/developer/evals/6-investigating-a-failure.md:29 records challenges-last-month calling grep_notes.

Fixed: the tasks name every case that runs with search on.

### Des-6: Unit-test plan gaps [fixed]

HarnessToolsFactory.buildSearchTools had no heading, the tag-scan failure case ran against a vault with no tags, and the plan breached the unit-tests format.

Fixed: the plan is split into unit-tests/, with class and method headings and pseudocode for each. The case adds a tagged note, aScannerFailingFrom counts workers created, and buildSearchTools says why it needs no new test.

### Des-7: A commit's shape was left conditional [fixed]

Fixed: the scan lands in one commit with its callers, and task 2 names both index files.

### Des-8: Text-generation breaches [fixed]

Fixed: code mentions carry their system and new marker. What the model is told moved into 4-changed-members.md, which leaves 2-design.md under six sections, so it needs no table of contents. Prettier in verify pads the tables.

## Design Review (round 2)

2026-12-16, of the design rewritten for re2js. The reviewer said not ready; with the fixes below the stage is ready. No JavaScript runtime was allowed, so the reviewer checked the re2js API against its 2.11.0 types and built source.

### Des-9: A timing test that regresses could hang the suite [fixed]

A RegExp match is synchronous, so vitest's testTimeout, 10 seconds in vite.config.mts:15, cannot interrupt it. `(\w+\s?)+$` on a line past 1,000 characters would run for hours under RegExp.

Fixed: 4-unit-tests.md explains the mechanism, sizes each input so RegExp takes seconds, and has the builder run each timing test red against today's code first.

### Des-10: Three changed methods had no heading in the test plan [fixed]

NoteGrep.searched, NoteGrep.scan and TagReader.isTagMatchedBy (Search) change their parameter type.

Fixed: each has a heading saying the callers' cases run through it.

### Des-11: The compile outline missed two catch branches [fixed]

The design caught any RE2JSException and branched on a null getPattern, and neither had a case.

Fixed: SearchPattern.compile catches RE2JSSyntaxException alone and puts its whole message in the text, so neither branch exists. The plan says why no case covers an error that propagates.

### Des-12: The UTF-16 offset assumption was checkable [fixed]

Fixed: the assumption records the reviewer's read of the built source, and why it cannot run here.

### Des-13: Code mentions lacked their system, and two table cells used backticks [fixed]

Fixed: every mention the reviewer listed carries its system, each run of same-system names takes one suffix at its end, the NoteGrep stub types every parameter, and the table cells are plain.

### Des-14: The index and the decisions intro disagreed with D4 [fixed]

Fixed: both say D4 fell away with the worker.

### Des-15: The description missed nested repeats that multiply past 1000 [fixed]

re2js refuses `(x{50}){50}` (build/index.cjs:5037).

Fixed: the description and the refusal text name it, and both name escaped letters such as `\e`, which the requirements review found.

### Des-16: The reviews predated the rewrite [fixed]

Fixed: both stages have a second round on record.

## Design Review (round 3)

2026-12-16, of the design rewritten for ADR 2's shape check. The reviewer said not ready. One finding was parked as D6, now resolved; Ilya accepted the rest, and all are fixed.

### Des-17: Several short repeats in a row still freeze [parked, then fixed]

Any number of `.{0,20}` passed rule 2, and five in a row took 20 seconds on 1,000 characters.

Parked: D6 in [6-decisions.md](6-decisions.md). Fixed: rule 2 is now a product of choices with a cap of 50.

### Des-18: The eval list's rule did not match its names [fixed]

Search is on in all 14 cases, not 8. Fixed: the tasks name the cases known to call grep_notes.

### Des-19: Two checked assumptions stayed assumptions [fixed]

Fixed: how the token RegExp reads JavaScript syntax, and that `(?=a)*` is refused, are stated in 3-changed-members.md as facts.

### Des-20: Test plan gaps [fixed]

Fixed: PatternRepeat.read (Search, new) has its own heading, the lookbehind and named-group openings have cases, and NoteGrep.find has a case for an invalid pattern that also breaks a rule.

### Des-21: No file named for the limit constant [fixed]

Fixed: CHOICE_LIMIT (Search, new) lives in pattern-repeat.ts.

### Des-22: Stale index, build files and wording [fixed]

Fixed: the index records D5 and D6 resolved, the build files are rewritten by the rebuild, long sentences are split, and code mentions carry their markers.

## Design Review (round 4)

2026-12-16, after D6. The reviewer said not ready on one finding. Five are fixed and one is rejected. It ran every planned case through a scratch checker on Node 24, and each lands where the plan puts it.

### Des-23: A planned case was not valid JavaScript [fixed]

`a(?<!b)+` throws "Invalid quantifier": Annex B lets only lookaheads take one. Fixed: the case is dropped, and `(?<=x).*a` tests the lookbehind opening instead. The lint rule did not flag it in the test file, and `bun run verify` passes.

### Des-24: Inline modifier groups read as a group and a quantifier [fixed]

`(?i:jon).*` counted the `?` as 2 and was refused. Fixed: the group openings include `(?flags:` and `(?flags-flags:`, with a case.

### Des-25: The fallback token must match a line terminator [fixed]

Fixed: 3-changed-members.md says both alternatives match one, and the token RegExp uses `[\s\S]`.

### Des-26: The choices refusal invited a pattern it then refuses [fixed]

"Keep a single * or +" read as allowing `colou?r.*`. Fixed: the text gives the product and says to keep one repeat with a choice and no other.

### Des-27: The description sentence is long [rejected]

The reviewer proposed splitting it into a rule and its examples. Ilya asked for one sentence naming the refused shapes, so it stays one. The block now says it is the runtime text.

### Des-28: The modifier misread had no test [fixed]

Fixed with Des-24.
