---
created: 2026-12-15
updated: 2026-12-15
---

# The Judge's Prompt And Log

## The System Prompt

BranchJudge writes `<outDir>/judge/system-prompt.md` once per run, and every call passes it. JudgePrompt.buildSystemPrompt (Report, new) joins three parts:

1. The instructions, below, which are the package's own.
2. `## Checked elsewhere`, then one bullet per judgeSkipRules entry. Omitted when the list is empty.
3. `## Rubric`, then the rubric: SKILL.md, then every other file under the skill folder by path, dot files left out, each opened by a line `=== <path in the skill folder>`.

```text
You judge one file of a code change against the rubric below, the code-generation skill.

- Report a breach only on a line the change added or changed, as the prompt lists them. In an added file, every line counts.
- Leave out the rules under Checked elsewhere: a linter checks them. Leave out rules about how many files a folder holds: you see one file.
- Each rubric file opens with === and its path in the skill folder. A link in the rubric to that path refers to that file.
- Name each finding's rule by one of the rubric's headings, exactly as the schema lists them.
- Give the line, a one-sentence reason a reader can check against the code, and your confidence.
- Judge a test file at the rubric's limits for tests.
- Report a breach, not a preference. An empty list is the right answer for a file that keeps the rules.
```

Rubric.read (Report, new) reads the folder CODE_HEALTH_RUBRIC_DIR names. Rubric.listRules gives the schema's rule enum: every `##` and `###` heading in each file, prefixed with that file's `#` title, such as `Code Generation: Naming` and `Naming: Methods`. Headings inside code fences are not headings.

## The Rubric Hash

The first 12 hex characters of the SHA-256 of system-prompt.md. The hash covers the instructions and the rules to skip as well as the skill, since a change to any of them changes the judging. findings.json, the page and priorities.md name it.

## A File's Prompt

JudgePrompt.buildFilePrompt (Report, new) writes what goes on stdin:

```text
Path: src/engine/turn/turn-steps.ts
Kind: source file, modified
Changed lines: 12-18, 40

The file, each line numbered:
   1  import { TurnStep } from './turn-step'
  ...

The change against the merge base:
diff --git a/src/engine/turn/turn-steps.ts b/src/engine/turn/turn-steps.ts
...
```

- Kind reads `test file` where ScopeFiles.isTest holds, and `added` for a new or untracked file.
- An added file's changed lines read `every line`, and it has no change section.
- Line numbers pad to the widest, so the model reads them off the left edge.
- Consecutive changed lines collapse into ranges.

## What The Judge Keeps

JudgeFindings.screen (Report, new) takes the answer's findings and drops, each with its reason:

- a finding on a line the change did not touch, in a modified file
- a finding past the file's last line
- a rule the rubric does not have, should the schema not hold it

The rest go into findings.json under the file's path. The prompt asks for changed lines only; the screen is what guarantees it.

## judge/findings.json

```json
{
  "baseRevision": "origin/main",
  "mergeBase": "1a2b3c4d...",
  "requestedModel": "claude-opus-5-5",
  "model": "claude-opus-5-5",
  "rubricHash": "3fa2c1d09b7e",
  "judged": [
    {
      "path": "src/a.ts",
      "findings": [
        {
          "line": 12,
          "rule": "Naming: Methods",
          "reason": "fileNames is a noun, so it reads as data.",
          "confidence": "high"
        }
      ]
    }
  ],
  "skipped": [{ "path": "src/z.ts", "reason": "past the 30-file cap" }]
}
```

model is the key of the first answer's modelUsage: the model the CLI says answered, which an alias would otherwise hide.

## logs/judge.log

The report has no runtime logger; each step's log is its record. runInProcess passes the judge its log's path and appends a stack if the step throws. BranchJudge writes, in order:

| Section         | What it holds                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------ |
| Run             | base revision, merge base, change-set size, the cap, each file judged, each skipped with its reason    |
| Rubric          | CODE_HEALTH_RUBRIC_DIR, each file read with its size, the rubric hash, system-prompt.md's path         |
| Command         | the argv, with the schema shown as its rule count, and the working directory                           |
| Claude          | from the first init line: claude_code_version, tools, mcp_servers, plugin names, apiKeySource          |
| One per attempt | path, attempt, exit, seconds, context tokens, answering model, findings kept, each drop and its reason |
| Failed attempt  | also the result text and stderr's last 20 lines                                                        |
| Prompts         | each file's prompt as sent, after its attempts                                                         |

- Context tokens are the result's input, cache-write and cache-read tokens together: the figure the agreement check compares.
- The system prompt is not repeated: system-prompt.md beside findings.json holds what was sent.
- The log goes into the CI artefact with the rest of reports/. It holds source code and the skill, both public.
