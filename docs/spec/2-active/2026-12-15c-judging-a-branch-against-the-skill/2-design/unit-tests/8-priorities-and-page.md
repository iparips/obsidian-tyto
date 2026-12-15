---
created: 2026-12-15
updated: 2026-12-16
---

# Priorities And Page

Cases added to priorities-markdown.test.mjs in report-page/tests, and to toolbar.test.mjs and details-pane.test.mjs in report-page/page/tests.

## PrioritiesMarkdown.render

```text
describeChangeSet after the generated line; ComplianceMarkdown.describe after the parts, by the judge's outcome
```

```text
a change set
  writes the line naming the base revision, short merge base and file count
no change set
  writes no change-set line
the judge ran with findings
  writes the Coding Guidelines Compliance heading, the model and hash, each file and its findings by line
  lists the skipped files with their reason
the judge ran and found nothing
  writes No findings.
the judge failed
  writes that it did not run, with its note
the judge was off, or its status is missing
  writes no Coding Guidelines Compliance heading
```

## StatusLine.create

```text
generated date, then the change-set clause when data.changeSet, then the judge clause when data.judge, then what did not run
```

```text
a change set and a judge
  reads Against origin/main at 1a2b3c4, 4 files, then judged by the model, rubric hash
neither
  reads as the library leaves it
```

In toolbar.test.mjs, which the library's build adds.

## DetailsPane.createCategory

```text
notInScope: the cell's note when set, else the test-files sentence
```

```text
a notInScope cell with a note
  shows the note
a notInScope cell without one
  shows the test-files sentence, as before
```

In details-pane.test.mjs.
