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
          "testIntent": "Last week's Mornington walk is found in Week-46, not the earlier one in Week-44",
          "rationale": "- Saltmarsh Point is in the Week-46 Saturday note only; ...\n- ...",
          "verdict": "fail",
          "passRate": 0.4,
          "threshold": 0.8,
          "issue": "conversation.answer.contains broke in 3 of 5 runs: expected Saltmarsh Point, got You walked the Kestrel Ridge loop",
          "failedRuns": [
            {
              "run": 3,
              "outcome": "failed",
              "failed": [
                {
                  "section": "conversation",
                  "assertion": "answer.contains",
                  "expected": "Saltmarsh Point",
                  "actual": "You walked the Kestrel Ridge loop"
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
| finishedAt         | Null while cases are still running, since the file is rewritten after each case  |

uncommittedChanges matters most locally, where a run usually tests an edit not yet committed: true says the commit is the base the change sits on, not the code that ran.

## Where Else The Run Shows

The same facts head every other output, so a log read on its own still says what produced it:

- the results folder's name: timestamp, commit and model, with `-dirty` after the commit when uncommitted
- each run log, under its heading: commit, uncommitted changes, model
- each transcript's metadata: Model as the plugin prints it, and Plugin as the version, eval and the commit
- the console, once before the first case and again above the summary
