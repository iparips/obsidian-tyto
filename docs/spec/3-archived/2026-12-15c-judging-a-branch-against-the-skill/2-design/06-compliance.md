---
created: 2026-12-15
updated: 2026-12-16
---

# Settings, Category And Priorities

## Settings

Three rows join the library's settings table in 04-config.md, and one switch joins the step switches, with claude as its tool.

| Setting        | Type               | Default           | Read by                               |
| -------------- | ------------------ | ----------------- | ------------------------------------- |
| judgeModel     | non-empty string   | 'claude-opus-5-5' | each claude call's --model            |
| judgeMaxFiles  | integer, 1 or more | 30                | the cap                               |
| judgeSkipRules | array of strings   | []                | the system prompt's Checked elsewhere |

| Switch | Steps it covers |
| ------ | --------------- |
| judge  | judge           |

ReportConfig.findProblems (Report) gains a line per wrong value, in the library's wording: `judgeModel must be a non-empty string`, `judgeMaxFiles must be a whole number, 1 or more`, `judgeSkipRules must be an array of strings`. A missing CODE_HEALTH_RUBRIC_DIR is not a config problem: a run without --base never reads it.

The rubric folder is an environment variable, not a setting, because its value is a path on one machine (D4). Its name is fixed in the package: CODE_HEALTH_RUBRIC_DIR.

## Setup Check

The library's doctor makes one check per step switch, failing when the switch's tool did not resolve, and every step names in missing the first tool it lacks. The judge joins both through claude as its tool.

- ToolPaths.resolve (Report) gains claude, found by ToolPaths.findOnPath (Report, new): the first executable named claude in the PATH's folders, or null. claude is installed globally, not as a package, so the package.json lookup cannot find it.
- The switch-to-tool map gains judge: claude. ReportDoctor.examine takes baseRevision and treats the judge switch as off without it, so a whole-repo run shows the judge off rather than failing for a missing claude.
- SetupFacts.read records claude's version in versions.claude from `claude --version` when it resolved, since it has no package.json, and the rubric folder from CODE_HEALTH_RUBRIC_DIR.
- SetupFacts.readClaudeHasSafeMode (Report, new) reads `claude --help` for --safe-mode, which an older claude rejects. Volta can put such a claude first on the PATH. ToolChecks.checkClaude (Report, new) fails that claude with the fix upgrade Claude Code to 2.1.347 or later when the judge runs, and reads it off otherwise.
- One row is added after page bundle:

| Check  | ok when                                             | Otherwise, and the fix offered                                                    |
| ------ | --------------------------------------------------- | --------------------------------------------------------------------------------- |
| rubric | CODE_HEALTH_RUBRIC_DIR names a folder with SKILL.md | off when the judge is off; fail: set CODE_HEALTH_RUBRIC_DIR to the skill's folder |

A fail costs the judge step, not the run. The bin builds the judge step with `missing: tools.claude ? null : 'claude'`, so runStep records StepOutcomes.toolNotFound (Report) for it as for any tool. A missing rubric has no such route: BranchJudge throws naming the variable. --doctor's Tools section lists claude with its version and path; its Environment section, the rubric folder. Without --base, its Steps section lists the judge as `off  judge: runs only with --base`.

## The Judge Step's Off Note

The step shape gains `disabledReason`, and runStep records `StepOutcomes.switchedOff(step.disabledReason)`, so a step without one keeps the config note. The bin's judge step:

```javascript
{ name: 'judge', tool: 'claude', disabledCondition: !baseRevision || !settings.steps.judge,
  disabledReason: baseRevision ? undefined : 'runs only with --base',
  missing: tools.claude ? null : 'claude', inProcess: (logFile) => judge.judge({ ... }) }
```

## The Coding Guidelines Compliance Category

CATEGORIES (Report) gains an entry after ESLint:

```javascript
{
  id: 'compliance',
  label: 'Coding Guidelines Compliance',
  input: 'judge',
  windowed: false,
  folder: 'sum',
  moderate: 1,
  high: 3,
  legend: 'Judged by a model against the code-generation skill, on changed lines only. Ochre: 1 finding. Red: 3 or more.',
}
```

- ReportInputs reads judge/findings.json when the judge ran, under the key compliance, as it reads every other input. Off, failed or missing, the input is null and the cell says the step did not run.
- FileFindings.fromJudge (Report, new) maps each finding to the page's shape: line, group the rule, title `confidence high`, message the reason.
- PageData adds compliance to its fixed categories and to collectSources, so a judged file's cell is its finding count, banded by Band.ofValue (Report), and the details panel lists each finding.
- A file in scope that findings.json does not list as judged, past the cap or with no changed lines, gets `{ state: 'notInScope', note: 'Not judged: past the 30-file cap.' }` or the no-changed-lines reason. The page already shows notInScope as a dash and leaves it out of folder sums, so the file never reads as clean (D12). DetailsPane.createCategory (Report) shows the cell's note where it has one, in place of the test-files sentence at details-pane.mjs:57-58. A folder's cell carries no note, so a folder takes its first file's note when every file has one.
- PageData.build also carries `judge: { model, rubricHash, skipped }` from findings.json, or null.
- PriorityRanking reads only the categories in WEIGHTS, which compliance is not, so the ranking does not move (D6).

Without --base, the page gains the Coding Guidelines Compliance option and nothing else. Its panel reads "Did not run. Step judge off: runs only with --base." and the status line names judge off among the steps that did not run.

## The Page's Status Line

StatusLine.create (Report) writes, after the generated date: the change set's clause from [03-change-set.md](03-change-set.md), then ` · judged by claude-opus-5-5, rubric 3fa2c1d09b7e` when data.judge is set.

## priorities.md

PrioritiesMarkdown.render (Report) appends a Coding Guidelines Compliance section after the ranking's parts, built by ComplianceMarkdown.describe (Report, new).

```markdown
## Coding Guidelines Compliance

Judged by claude-opus-5-5 against rubric 3fa2c1d09b7e, on the lines this branch changed. Unscored, so the ranking above does not count them. A model judged each one: read it against the code before acting.

### src/a.ts

- line 12: Naming: Methods. fileNames is a noun, so it reads as data. (confidence high)

Not judged: src/z.ts, past the 30-file cap.
```

| Judge outcome     | Section                                    |
| ----------------- | ------------------------------------------ |
| ran with findings | as above, files by path, findings by line  |
| ran, none found   | the opening paragraph, then `No findings.` |
| failed or skipped | `The judge did not run: <note>.`           |
| off, or missing   | no section                                 |

ComplianceMarkdown.describe reads data.inputs.judge for the outcome, data.judge for the model, hash and skipped files, and each file's findings.compliance.
