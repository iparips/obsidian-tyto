---
created: 2026-12-16
updated: 2026-12-16
---

# Review: Design

## Design Review

2026-12-16. The reviewer said not ready. Seven findings are fixed and one is parked as D4, so the stage waits on Ilya.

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
