---
created: 2026-12-13
updated: 2026-12-13
---

# Reviews: Design

## Design Review

2026-12-13. The reviewer said not ready, on one failing check. After the fixes below and the user's answer on Des-1, ready to build.

### Des-1: 3-decisions.md is over the 120-line limit [rejected]

wc -l gives 140 lines; every other file is within 120. It was already over before the design added D7's answer.

Rejected: the user chose to keep the file as it is for now. Splitting it was offered as moving the resolved Requirements decisions to a file of their own, or trimming each to its answer and table.

### Des-2: fallow and ccsh behaviour not independently verified [rejected]

The reviewer's npx fallow call was denied by the session's permission check, and ccsh is not installed globally, so it could not rerun the tools.

Rejected: the design session ran every command it cites on a scratch copy of the checkout with fallow 3.57.0 and codecharta-analysis 2.4.0, and design/5-tool-runs.md records the exit codes, counts and timings. The reviewer's own rerun of the ESLint report config matched those counts exactly. The build reruns every tool in commits 4 and 5.

### Des-3: Step table's Needs column incomplete for two city steps [fixed]

city-coverage named only coverage, though the preflight skips every city step; city-churn named gitlog but also reads the city-files list.

Fixed: city-coverage needs city and coverage; city-churn needs files and gitlog.
