---
created: 2026-12-09
updated: 2026-12-09
---

# Tags And Tools

## TagReader

tag-reader.test.ts.

### findTagsMatching

```text
expression = new RegExp(pattern, 'i'), or an empty result where it will not compile
rows = sorted tally, kept where expression.test(tag without #)
TagListResult(rows.slice(0, MAX_GREP_TAGS), rows.length)
```

```text
tags the pattern matches
  returns each with its whole-vault note count
  matches case-insensitively
  matches an alternation against either branch, so hiking|otway finds #hikes/otway/cape-loop
  matches against the name without its #, so ^walk finds #walk
  matches every tag in a row, not every other one
more than ten tags match
  returns the ten most-used
  reports the full count as the total
no tag matches
  returns an empty result
an expression that will not compile
  returns an empty result
```

The every-other-one case guards the lastIndex trap: it fails if the expression is compiled with g.

## TagReport

tag-report.test.ts.

### buildMatchingBlock

```text
total 0 -> 'matching tags: none'
else ['matching tags:', ...rows as buildRow, trimmed ? `and ${total - shown} more matching tags` : nothing]
```

```text
tags matched
  opens with the header, then one list_tags row per tag
  trimmed
    ends with how many more matched
no tag matched
  writes the header with none
```

## SearchToolsService

src/engine/tests/harness-tools-grep.test.ts, through the harness as the existing grep tests go.

### grep

```text
today = nowFn()
span = DailyNoteSpan.of(from, to, format, today)
request = requestOf(call, span, DailyNoteDating.of(format, today))
order = ResultOrder.of(sort, order, 'modified')
tags = tagReader.findTagsMatching(request.pattern)
text = report + '\n' + TagReport.buildMatchingBlock(tags)
```

```text
no sort sent
  orders hits by modified, newest first
exclude_path_pattern sent
  leaves the excluded notes out of the result
  names the exclusion in the step line
a successful grep
  ends with the matching tags block
  a grep that matched nothing
    still ends with the block
  a narrowing that read nothing
    still ends with the block
a refused grep
  carries no tag block
sort note_name_date in a vault with the daily-notes format
  names each dated hit's date in its row
```

src/engine/tests/harness-tools-glob.test.ts gains one case beside these:

```text
a glob with no sort sent
  still orders by path
```

## ToolCatalogue

src/engine/tools/tests/tool-catalogue.test.ts.

```text
search on
  grep_notes offers note_name_date among its sort fields
  grep_notes offers exclude_path_pattern
  glob_notes offers neither
```

## SearchSection

src/model/prompt/tests/system-prompt.test.ts.

```text
search on
  asks for sort note_name_date on a question about the last time
  names exclude_path_pattern for a question about the user
  tells the model to read a grep's matching tags
  no longer asks for list_tags before the first topic grep
search off
  contains none of these, and matches the release-3 fixture
```
