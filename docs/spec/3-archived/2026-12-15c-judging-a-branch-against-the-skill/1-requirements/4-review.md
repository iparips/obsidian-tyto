---
created: 2026-12-15
updated: 2026-12-15
---

# Review: Judging A Branch Against The Skill

## Requirements Review

2026-12-15. The reviewer said not ready, on nine findings. All nine are fixed, and the requirements are ready for design.

### Req-1: Folder size is named as checked by ESLint, and is not [fixed]

In Scope said the judge leaves out folder size since eslint.report.config.mjs checks it. Its rules hold no files-per-folder limit, and nothing else in the report checks one.

Fixed: folder size is dropped from the judge's exclusions, and Out of Scope says no tool checks it and why the judge cannot.

### Req-2: claude -p loads context the rubric excludes [fixed]

Run from the repo, claude -p loads CLAUDE.md, settings, hooks and skills locally that CI lacks. claude --help shows --bare shuts them out, but accepts only an API key, never the setup-token login D1 picks.

Fixed: In Scope requires the judge to see only the rubric, the file and its diff. An assumption names the flags to try and the API-key fallback.

### Req-3: The unchanged-report check contradicts the new category [fixed]

The check said a run with no base matches the page from before. The page now holds a Coding Guidelines Compliance category, shown as off.

Fixed: the check compares every category but Coding Guidelines Compliance, and expects Coding Guidelines Compliance to show as off.

### Req-4: Untracked files fall out of the change set [fixed]

A scratch repo showed git diff against the merge base omits a file never git-added, and git status lists it.

Fixed: untracked files that git does not ignore count as new files, and the narrowing check adds one.

### Req-5: The prerequisite's state is stale [fixed]

The library spec's decisions are all resolved, and its requirements and design are committed (6390446, 4e012b5).

Fixed: Prerequisites states that.

### Req-6: Task references name paths the library moves, and the wrong ranking file [fixed]

scripts/report.mjs parses no arguments, and the library design moves it and the step list. D6 keeps judged findings out of the ranking, so priority-ranking.mjs is the wrong target.

Fixed: References lead with the library's package and config design, and name priorities-markdown.mjs.

### Req-7: D4 cites a rule the reviewer could not find [fixed]

The rule is the code-generation skill's: string literals reference nothing a contributor cloning the repo could not open.

Fixed: D4 names it.

### Req-8: The CI check's Then has no tolerance [fixed]

"Give or take the model's variance" gave a tester nothing to check.

Fixed: four in five judged findings match by file and rule, with a note on checking the local run's isolation first.

### Req-9: Posting findings to the pull request is not ruled out [fixed]

A designer wiring the judge into the pull-request job could add review comments.

Fixed: Out of Scope leaves posting to a later GitHub agent.
