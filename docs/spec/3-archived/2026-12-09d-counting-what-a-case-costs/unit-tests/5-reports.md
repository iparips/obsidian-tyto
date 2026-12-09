---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: Reports

MarkdownText and FailedRunsMarkdown move code without changing output, so they gain no tests. Build step 4 leaves every existing test untouched and green.

Step 5 changes three whole-output tests, since their aRunRecord() records count as runs with zero tokens:

- summary-markdown.test.ts:52, "totals the cases and gives each group a table": gains the Spent over 4 runs line after the totals, and a spend table with a Cost column under the group's verdict table, zai-glm-5-3-flash being priced. Every figure reads 0, cost $0.000.
- run-log.test.ts:41, "lays out a failed run": gains the Spend section after Then, reading 0 model calls, 0 tool calls, 0.0 s of model time, 0 prompt and 0 completion tokens, Refusals: none, and Cost $0.000 for mistral-medium-latest.
- results-folder.test.ts:158, "stamps the finish": gains spend on the run block and on each case, every figure and cost 0 for mistral-medium-latest.

## SpendMarkdown

In a new src/testUtils/evals/page/tests/spend-markdown.test.ts.

### buildTable

```text
header with Cost only where price is set
row per tally: id, then median / highest per figure, refusals summed by kind, cost
```

```text
a priced model
  names each case's median and highest prompt tokens, completion tokens, model calls, tool calls and model time
  names the cost in dollars to three places
an unpriced model
  leaves out the Cost column
a case with one partial run
  marks its token cells "1 partial"
a case whose runs carried no usage
  reads its token cells as unknown
refusals
  lists kinds met in REFUSAL_KINDS order, with counts summed over the runs
  reads none where no run met one
```

### describeTotal

```text
none recorded -> []
else one line from RunSpend.total over every tally's runs
```

```text
names the sums over every run of every case, errored runs included
names how many runs were partial, where any was
adds the cost only for a priced model
returns nothing when no run was recorded
```

### describeRun

```text
whole run
  names its calls, model time, tokens and refusals
partial run
  names how many calls carried no usage
run with no usage
  says its tokens are unknown
unpriced model
  names no cost
```

## SummaryMarkdown

In src/testUtils/evals/page/tests/summary-markdown.test.ts.

### build

```text
... describeStreamTimes, SpendMarkdown.describeTotal, groups each with verdict table then spend table, FailedRunsMarkdown.build
```

```text
puts the spend total after the stream medians
puts each group's spend table after its verdict table
looks up the price by the suite's model
  zai-glm-5-3-flash: the tables carry a cost
  a model with no price: no cost anywhere
```

## SpendJson

In a new src/testUtils/evals/spend/tests/spend-json.test.ts.

### buildCase and buildRun

```text
a case
  carries median and highest per figure, partial runs, refusals by kind, and one entry per run numbered from 1
a run
  carries its tokens, calls without usage, calls, model time, refusals and cost
unknown tokens or no price
  write null, never 0
```

## ResultsJson

### build, through results-folder.test.ts, which reads results.json back

```text
gives each case its spend
gives the run block the spend over every run
```

## RunLog

In src/testUtils/evals/results/tests/run-log.test.ts.

### build

```text
adds a Spend section after Then, naming the run's own figures and refusals
adds it to an errored run too
```
