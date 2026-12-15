---
created: 2026-12-15
updated: 2026-12-15
---

# Judging: Judging A Branch Against The Skill

## Decisions

### D10: How does a finding name its rule? [resolved 2026-12-15]

By one of the rubric's headings, which the schema lists as an enum. Settled by the design: a trial without the enum named rules the skill does not have.

Each finding carries the rule's heading in the skill, and the acceptance checks match local and CI findings by file and rule. A free-text rule name drifts between runs.

Scenario: a new method named fileNames. Two runs judge it.

- Free text: one run says `Naming: Start every method name with a verb`, a bullet rather than a heading; another may word it differently. The match by rule fails though both found the same breach.
- An enum of headings: both say `Code Generation: Naming` or `Naming: Methods`, and the match holds.

| Option              | Cost                                                         |
| ------------------- | ------------------------------------------------------------ |
| Free text           | Matches by rule that fail on wording; unverifiable rule names |
| Enum of headings    | A schema rebuilt from the rubric on every run                |

Recommend the enum.

### D11: Which files does the judge skip past the cap? [resolved 2026-12-15]

judgeMaxFiles, default 30. Source files before test files, then most changed lines first, then by path; the rest are named as skipped. Settled by the design on the requirements' assumption of about 30.

Scenario: a refactor touches 45 files, 20 of them tests.

- Judge all: 45 Opus calls, past the CI job's time and the subscription's patience.
- Fail the run: the branch gets no judgement at all.
- Cap and skip: 25 source files and the 5 test files with most changes are judged; 15 test files are listed as not judged.

| Option        | Cost                                                         |
| ------------- | ------------------------------------------------------------ |
| Judge all     | A run of 15 minutes or more, and rate limits                 |
| Fail          | Nothing judged on exactly the branches that most need it      |
| Cap and skip  | Some files unjudged, each named                              |

Recommend cap and skip, with source first since the skill's rules bite hardest there.

### D12: What does a file the judge cannot judge do to the run? [resolved 2026-12-15]

It is retried once; failing again, it fails the judge step and the run exits 1. findings.json still holds every file judged. Settled by the design, following the requirements' rule that a judge that cannot run fails its step.

Scenario: 12 files, and the call for one times out twice.

- Fail the step: Conformance shows as not run, the log names the file and why, and the developer runs again.
- Report the rest: Conformance shows 11 files, and the twelfth reads as clean though nobody judged it.

| Option           | Cost                                                   |
| ---------------- | ------------------------------------------------------ |
| Fail the step    | One bad call costs the category until the next run      |
| Report the rest  | An unjudged file that looks clean                       |

Recommend failing the step, since a file shown clean must have been judged.

### D13: Which model judges by default? [resolved 2026-12-15]

claude-opus-5-5, by its full id, in judgeModel. Settled by the design: D1's costing assumed Opus, and an alias would change the judge under an unchanged rubric hash.

Scenario: a new Opus ships between two runs of the same branch.

- An alias: the second run judges with the new model, and the reports look comparable.
- The full id: both runs use the same model until the setting changes, and the report names the model that answered either way.

| Option          | Cost                                            |
| --------------- | ----------------------------------------------- |
| Alias, opus     | Comparisons across a silent model change         |
| Full id         | A setting to raise by hand when a model ships    |

Recommend the full id.
