---
created: 2026-12-17
updated: 2026-12-17
---

# Reviewing A Ready Pull Request: Decisions

## Decisions

- [2-starting-a-run.md](2-starting-a-run.md)
  - D3: Is a pull request reviewed again after later pushes? [resolved 2026-12-17]
  - D2: Does replying @claude under a review comment start the fix? [resolved 2026-12-17]
- [3-what-reviews.md](3-what-reviews.md)
  - D4: Which guidelines does the review check? [open]
  - D5: Does the report job stop running the judge on pull requests? [open]
  - D1: What reviews the pull request? [resolved 2026-12-17]

## Assumptions

- The action can be set to accept a run started by claude[bot]. It refuses bots by default and has an allowed_bots setting for exceptions. If it still refuses, the review has to start from something Ilya does, such as a label, and the pull requests the agent marks ready are no longer reviewed on their own.
- Fixes stay limited to pull requests claude[bot] opened, as the Build issue workflow requires today. Pull requests Ilya opens are reviewed, and Ilya fixes those locally. If Claude should fix those too, ADR 1's limit on whose code the agent runs has to be reopened.
