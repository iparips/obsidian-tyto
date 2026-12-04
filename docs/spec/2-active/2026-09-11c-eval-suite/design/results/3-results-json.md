---
created: 2026-12-05
updated: 2026-12-05
---

# Design: results.json And The Run It Describes

What [2-failed-runs.md](2-failed-runs.md) writes at the top of a suite run's results folder.

## The Run Block

Every result file opens with the facts that make a red run mean something: which code ran, and which model judged it.

```json
{
  "run": {
    "commit": "54280c0",
    "uncommittedChanges": true,
    "provider": "mistral",
    "model": "mistral-medium-latest",
    "judgeModel": "mistral-large-latest",
    "pluginVersion": "0.5.6",
    "startedAt": "2026-12-05T16:00:12Z",
    "finishedAt": "2026-12-05T16:14:40Z"
  },
  "groups": [
    {
      "group": "questions-about-my-notes",
      "title": "Questions about my notes",
      "passed": 3,
      "failed": 1,
      "errored": 0,
      "cases": [
        {
          "id": "mornington-walk",
          "description": "Last week's Mornington walk is found by date, not by an older walk",
          "verdict": "fail",
          "passRate": 0.4,
          "threshold": 0.8,
          "issue": "tool_calls.before broke in 3 of 5 runs: expected resolve_date before glob_notes, got glob_notes at call 1 and resolve_date at call 3",
          "failedRuns": [
            {
              "run": 3,
              "outcome": "failed",
              "failed": [
                {
                  "section": "tool_calls",
                  "assertion": "before",
                  "expected": "resolve_date before glob_notes",
                  "actual": "glob_notes at call 1, resolve_date at call 3"
                }
              ],
              "log": "questions-about-my-notes/mornington-walk/run-3.md",
              "transcript": "questions-about-my-notes/mornington-walk/run-3-transcript.md"
            }
          ]
        }
      ]
    }
  ]
}
```

| Fact               | Read from                                                                        |
| ------------------ | -------------------------------------------------------------------------------- |
| commit             | Seven characters of GITHUB_SHA in Actions, else git rev-parse --short=7 HEAD     |
| uncommittedChanges | git status --porcelain under src and evals is non-empty; always false in Actions |
| provider, model    | EVAL_MODEL and the provider the suite builds, never DEFAULT_SETTINGS (D4)        |
| judgeModel         | EVAL_JUDGE_MODEL (D10)                                                           |
| pluginVersion      | manifest.json                                                                    |

uncommittedChanges matters most locally, where a run usually tests an edit not yet committed: true says the commit is the base the change sits on, not the code that ran.

## Where Else The Run Shows

The same facts head every other output, so a log read on its own still says what produced it:

- the results folder's name: timestamp, commit and model, with `-dirty` after the commit when uncommitted
- each run log, under its heading: commit, uncommitted changes, model
- each transcript's metadata: Model as the plugin prints it, and Plugin as the version, eval and the commit
- the console, once before the first case and again above the summary
