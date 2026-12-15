---
created: 2026-12-15
updated: 2026-12-15
---

# Config, Step Outcomes And Setup

Cases added to runner/tests' report-config, step-outcomes and report-doctor tests.

## ReportConfig.findProblems

```text
judgeModel non-empty string; judgeMaxFiles whole number from 1; judgeSkipRules array of strings; judge a known switch
```

```text
judgeMaxFiles 0, or 2.5
  returns the whole-number problem
judgeSkipRules holding a number
  returns the array-of-strings problem
steps: { judge: false }
  returns no problem
```

applyDefaults' existing case gains the three defaults and the judge switch.

## StepOutcomes.switchedOff

```text
outcome off, ran false, fatal false, note as given or the config note
```

```text
no note given
  notes the config, as before
a note given
  carries it
```

## ToolPaths.findOnPath and resolve

```text
findOnPath: each folder of pathVariable in order; the first holding an executable file named name, else null
resolve: claude from findOnPath('claude', process.env.PATH)
```

```text
two folders on the path, the second holding an executable claude
  returns the second's path
a claude file without the executable bit
  returns null
an empty path
  returns null
```

Each case writes its folders under a temporary root and passes the path string.

## SetupFacts.read

```text
versions.claude: tools.claude ? first line of claude --version : null
rubric: env.CODE_HEALTH_RUBRIC_DIR ? { dir, hasSkill: SKILL.md exists } : null
```

```text
env naming a folder with SKILL.md
  returns the rubric with hasSkill true
env naming a folder without it
  returns hasSkill false
no variable
  returns rubric null
tools.claude null
  returns versions.claude null, spawning nothing
a claude script printing a version
  returns that version
```

## ReportDoctor.examine

```text
the judge switch: off without baseRevision or with steps.judge false; else claude null fails, else ok
rubric row: off when the judge is off; ok with SKILL.md; else fail naming CODE_HEALTH_RUBRIC_DIR
```

```text
no base revision
  the judge switch and the rubric are off, whatever claude and the rubric are
a base revision, claude and a rubric with SKILL.md
  both ok
a base revision, claude null
  the judge switch fails with the install fix
a base revision, rubric null or without SKILL.md
  the rubric fails naming CODE_HEALTH_RUBRIC_DIR
a base revision, judge switched off
  both off
```

The library's every-check-ok case gains claude in its tools and a rubric in its facts.

## ReportDoctor.renderDiagnosis

```text
Tools lists claude with its version and path; Environment, the rubric folder
```

```text
claude resolved
  lists claude, its version and its path under Tools
the rubric folder set
  names it under Environment
```
