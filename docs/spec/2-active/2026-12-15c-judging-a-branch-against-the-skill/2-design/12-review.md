---
created: 2026-12-15
updated: 2026-12-15
---

# Review: Judging A Branch Against The Skill

## Design Review

2026-12-15. The reviewer said not ready, on eight findings and two more outside the checklist. All ten are fixed, and the design is ready to build once the library is built.

### Des-1: The library's doctor fails once judge joins the step switches [fixed]

The library's doctor makes one check per step switch and fails when the switch's tool is null (library unit-tests/7-doctor.md:51-52). The judge had no tool, and the design added a separate claude row beside it.

Fixed: ToolPaths finds claude on the PATH, the switch map gives judge the tool claude, examine treats the switch as off without a base revision, and the judge step's missing field routes a missing claude through ofToolNotFound. Only the rubric row is new.

### Des-2: The judge's off note had no route to ofSwitchedOff [fixed]

runStep calls ofSwitchedOff() with no argument, and the step shape had no field for a note. No commit named the bin passing the base revision to examine.

Fixed: the step shape gains disabledReason, which runStep passes on; 06-compliance.md gives the judge step's literal, and commit 3 names both bin changes.

### Des-3: A pure rename is dropped by the parse rule [fixed]

The reviewer ran the design's diff command in a scratch test: a 100% rename prints rename from and rename to, with no +++ line and no hunk.

Fixed: the path falls back to the rename to line, and the unit-test plan gains the pure-rename case.

### Des-4: The unit-test plan missed changed and new methods [fixed]

SetupFacts.read, ReportDoctor.renderDiagnosis, ClaudeCallOutcomes, ClaudeCaller.describeCommand and PageData's compliance source had no heading; ReportPageWriter was not named as untested.

Fixed: each has a heading, with ToolPaths.findOnPath and DetailsPane.createCategory, which the other fixes add; the index names ReportPageWriter as untested.

### Des-5: The docs carried descriptions, not text [fixed]

07-ci-and-docs.md listed what the README and Tyto's doc would gain, and missed three README sections the change makes stale.

Fixed: 08-docs.md gives the text for each section, Checking The Setup, Reading The Page and a Judging A Branch section among them.

### Des-6: Checked assumptions stayed in the files [fixed]

The requirements still held the isolation, JSON-output and 30-file assumptions the design settled; the design kept the library's uncommitted setup check, since committed in 3f0b7af, and prompt caching, which it had measured.

Fixed: all five removed, with a line in each file saying what settled them.

### Des-7: Line numbers into report.mjs and build.yml had drifted [fixed]

buildSteps is report.mjs:50-101, the write call 91-98, printSummary 193-216, and the report job build.yml:101-142.

Fixed: 11-tasks.md and 07-ci-and-config.md cite those lines.

### Des-8: The index did not list 3-build/prompt.md [fixed]

Fixed: the index has a Build section, and links this file.

### Des-9: A file the judge skipped showed as clean [fixed]

Outside the checklist. FileFindings.fromJudge mapped judged files only, so a skipped file's cell read 0, against D12's reason that a file shown clean must have been judged.

Fixed: PageData gives a skipped file a notInScope cell with its reason, which the page shows as a dash and leaves out of folder sums, and DetailsPane shows the reason.

### Des-10: priorities.md had no rule for a missing judge status [fixed]

Outside the checklist. After commit 2 no step writes findings.json, so the judge's status is missing.

Fixed: a missing status writes no Coding Guidelines Compliance section, as off does, with a test case.

## Acceptance Criteria

The untouched-lines check left 2-acceptance-criteria.md: JudgeFindings.screen drops any finding on an untouched line, and its unit tests assert it. A token check joined it, since every CI check rests on the token signing in.
