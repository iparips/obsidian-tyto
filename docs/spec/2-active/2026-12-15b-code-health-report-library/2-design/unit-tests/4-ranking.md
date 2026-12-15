---
created: 2026-12-15
updated: 2026-12-15
---

# Ranking

Test files in scripts/code-health-report/report-page/tests: finding-weights.test.mjs is new; priority-ranking.test.mjs and priorities-markdown.test.mjs move from scripts/report-page/tests and change in place.

## FindingWeights

### getWeight

```text
eslint finding whose group the config weighs: that weight
else a LIGHT_FINDINGS match: its weight
else WEIGHTS[category]
```

```text
an ESLint rule the config weighs
  weighs what the config gives, lighter or heavier than 10
an ESLint rule the config does not name
  weighs 10
an untested function
  weighs 5
a security finding whose group shares a configured rule id
  weighs 100, since only ESLint findings read the config
```

priority-ranking.test.mjs's "weighs a naming or loop rule below a shape rule" moves here as the first case, and its "weighs an untested function below low line coverage" stays where it is, through score.

### describe

```text
category weights, then LIGHT_FINDINGS labels, then each configured rule as ESLint rule <id> <weight>
```

```text
no rules configured
  lists the six categories and untested function 5
two rules configured
  appends each, in the config's order
```

## PriorityRanking.rank and score

```text
score sums weights.getWeight over the file's findings; rank passes weights to score
```

```text
a file whose only finding is an ESLint rule weighted 3
  ranks below a file with one unweighted ESLint finding
```

Existing cases call rank and score without weights and keep passing.

## PrioritiesMarkdown.render and describeUsage

```text
Generated line names code-health-report; usage names index.html beside the file; score line is weights.describe()
```

```text
renders the generated line naming code-health-report
renders no line about describe callbacks
renders the score line with each configured rule weight
```
