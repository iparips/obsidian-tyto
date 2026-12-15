---
created: 2026-12-15
updated: 2026-12-15
---

# Rubric And Prompt

Test files in judge/tests, both new: rubric.test.mjs and judge-prompt.test.mjs. Rubric's tests write a skill folder to a temporary folder.

## Rubric

### read

```text
dir from env.CODE_HEALTH_RUBRIC_DIR; throw when unset or SKILL.md missing; SKILL.md, then every other file by path; dot files left out
```

```text
a folder with SKILL.md and two references
  returns SKILL.md first, then every other file under the folder by path
  leaves out a dot file and anything in a dot folder
the variable unset
  throws naming CODE_HEALTH_RUBRIC_DIR
a folder with no SKILL.md
  throws naming the folder
```

### listRules

```text
per file: # title, then each ## and ### outside code fences as '<title>: <heading>'
```

```text
a file with a title, two ## and one ###
  returns three rules prefixed with the title
a heading inside a code fence
  is not a rule
```

## JudgePrompt

### buildSystemPrompt

```text
instructions, then Checked elsewhere when rules are given, then Rubric with each file under its === line
```

```text
rules to skip given
  lists each under Checked elsewhere, before the rubric
no rules to skip
  has no Checked elsewhere heading
```

### buildFilePrompt

```text
path, kind, changed lines as ranges or every line, numbered file, then the diff when there is one
```

```text
a modified source file changed on 12 to 18 and 40
  reads Changed lines: 12-18, 40, and ends with its diff
an added test file
  reads test file, added, and every line, with no change section
a file of 120 lines
  pads line 1 to the width of 120
```

### buildSchema and hashSystemPrompt

```text
the finding schema with rule as an enum of the rules; 12 hex characters of SHA-256
```

```text
two rules
  the schema's rule enum holds both
the same prompt twice
  hashes the same; one character changed hashes differently
```
