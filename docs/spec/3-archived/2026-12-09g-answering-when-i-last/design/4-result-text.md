---
created: 2026-12-09
updated: 2026-12-09
---

# Result Text, Schema And Prompt

Every string the model reads that this change adds or alters. Prompt and schema wording is a behaviour change, judged in [../4-acceptance-criteria.md](../4-acceptance-criteria.md), not by the unit suite.

## A Grep Result

A note_name_date grep of the sample vault for mornington, excluding 0 - Meta/**, excerpts shortened:

```text
1 - Journal/Weekly/Week-46/11-14-Sat.md (2026-11-14, 1 match): ...Walked the Saltmarsh Point loop in Mornington with Jess...
5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-44/10-31-Sat.md (2026-10-31, 1 match): ...Walked the Kestrel Ridge trail in Mornington...
1 - Journal/Weekly/Week-46/Plan.md (2 matches): ...plan the Mornington walk...
5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-44/Plan.md (1 match): ...walk in Mornington with Jess...
matching tags: none
```

The two plans record no day, so they sort after both entries, in path order.

The order of the lines SearchReport (Search) writes, each only where it applies:

1. The span line, for a span grep, as today.
2. NO_DATE_ORDER (new), where dateOrderUnavailable is set.
3. ASSUMED_YEAR, now written by ofGrep rather than ofSpanGrep, so a span grep's output is unchanged byte for byte.
4. The rows, then the trimmed line, as today.

SearchToolsService (Engine) then appends the tag block, after the rows, the no-match line or the read-nothing line alike.

NO_DATE_ORDER reads: "This vault dates no notes, because the Daily notes core plugin is off, so these are in path order, not by the day each records."

The paths_only row of a dated hit is `1 - Journal/Weekly/Week-46/11-14-Sat.md (2026-11-14)`.

## The Tag Block

```text
matching tags:
#hikes/otway/cape-loop - 1 note
#hikes/otway - 4 notes
and 3 more matching tags
```

- Rows use TagReport.buildRow (Search), so a row reads exactly as list_tags writes it.
- Most-used first, then by name, the tally's existing order.
- None matching is the single line `matching tags: none`.

## The Step Line

`Grepped mornington in the whole vault excluding 0 - Meta/** — 4 notes`. ProgressLine.grepped (Engine) is unchanged; the scope string carries the exclusion.

## The grep_notes Schema

The description gains a final sentence: "Every result ends with the vault tags whose names the pattern matches."

New and changed properties:

- exclude_path_pattern: "Leave out notes whose path matches this glob, in path_pattern's syntax. To leave out a folder, end it with /**, such as Meta/**."
- sort: enum path, modified, matches, note_name_date, with a description: "modified, newest first, when omitted. note_name_date orders by the day each daily note records, newest first, with notes that record no day after every one that does."

## The Search Section

Under Grepping, the list_tags-first bullet is replaced by:

```text
- A grep result ends with the vault's tags its pattern matched, under matching
  tags:. Where the grep missed entries a tag there names, grep again with the
  tags added, each without its #, so a tag in a note's properties matches too.
  For a branch of a hierarchy add its prefix, such as health/, rather than each
  tag under it. matching tags: none means the vault has no tag for those words.
```

New bullets, after the alternation bullet:

```text
- A question about the last, latest or most recent time the user did something
  is one grep with sort note_name_date and the exclusion below. Each dated row
  names its day, newest first: read down from the top and answer from the first
  that records it happening. Nothing newer mentions it, so never search the
  days after it.
- Every grep for a question about the user's own life, the first included, sends
  exclude_path_pattern. Before that first grep, find the folders the vault
  instructions or a loaded skill describe as about the vault itself, such as
  specs, skills, scripts, templates or automation, and exclude each as
  folder/**, several as one brace list: {0 - Meta,Templates}/**. A dated note
  in such a folder is a spec, not an entry, and leads a date-sorted grep that
  keeps it. Only a question about how the vault or a skill works leaves them in.
- Where a grep with an exclusion finds nothing, grep once more without it before
  saying the vault has nothing on the topic.
```

Edits to existing lines:

- The alternation bullet's "and the tags you added" becomes "and any tag a grep's matching tags showed you".
- The reflection bullet opens "Where list_tags shows a tag the vault puts on its reflections", and gains "List the tags once for such a question, since no word of it would match the tag" (D6).
- Tagging's first bullet allows "only tags that call or a grep's matching tags returned this turn".
- Tagging's second bullet ends "Name no tag you have not seen a listing or a grep's matching tags return this turn."

The release-3 fixture is untouched: the section and the grep_notes schema are absent where search is off.
