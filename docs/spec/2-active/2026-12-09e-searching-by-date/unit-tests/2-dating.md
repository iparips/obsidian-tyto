---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: Dating A Note And Reading The Settings

## DailyNoteFormat

### dateOf

In src/search/daily-notes/tests/daily-note-format.test.ts. NoteYearRule.findCandidates is reached only through it.

```text
tail = last N segments of path, .md stripped, N from the format's slashes
if format has a year token
  m = moment(tail, format, strict); valid and round-trips -> NoteDate(path, iso, false)
else
  for year in NoteYearRule.findCandidates(path, format, today).years
    m = moment(tail + " " + year, format + " YYYY", strict)
    valid, not after latest, and m.format(format) == tail -> NoteDate(path, iso, assumed)
isoInName = YYYY-MM-DD in the filename, strictly parsed
return isoInName valid ? NoteDate(path, isoInName, false) : null
```

```text
format [Week-]WW/MM-DD-ddd
  dates 1 - Journal/Weekly/Week-47/11-19-Thu.md as 2026-11-19
  dates 5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-44/10-27-Tue.md as 2026-10-27
  takes the year folder over the weekday rule: .../2025/.../Week-49/12-04-Thu.md is 2025-12-04
  takes the year nearest today, ahead: Week-47/11-20-Fri.md on 2026-11-19 is 2026-11-20
  takes the year nearest today, behind: Week-49/12-04-Thu.md on 2026-11-19 is 2025-12-04
  leaves undated a weekday its year folder disagrees with: .../2026/.../Week-47/11-19-Fri.md
  leaves undated a week number that disagrees with the date: Week-01/11-19-Thu.md
  marks none of these as a year assumed
  dates Week-09/02-29-Thu.md on 2026-11-19 as 2024-02-29, whatever the system year
  dates .../2024/.../Week-09/02-29-Thu.md as 2024-02-29
  leaves Plan.md under Week-47 undated
  leaves a path with fewer segments than the format undated
format MM-DD, no year and no weekday
  dates 11-20.md on 2026-11-19 as 2026-11-20, tomorrow
  dates 11-27.md on 2026-11-19 as 2025-11-27, past the seven days ahead
  dates 12-04.md on 2027-01-10 as 2026-12-04, last December
  dates 01-02.md on 2027-02-10 as 2027-01-02, this January
  dates 02-29.md on 2026-11-19 as 2024-02-29
  marks the year as assumed
format YYYY-MM-DD
  dates 2025-03-04.md under any folder as 2025-03-04, year not assumed
  leaves 2025-02-30.md undated
format changed, note in the old one
  dates 2025-03-04.md by the ISO date in its name under [Week-]WW/MM-DD-ddd
  dates 2025-03-04 Meeting.md by the ISO date its name holds
```

## DailyNoteFormatReader

### read

In src/search/daily-notes/tests/daily-note-format-reader.test.ts, over FakeVault.withConfigFile.

```text
plugins = read configDir/core-plugins.json; missing or not JSON: null
daily notes off in object or list form: null
settings = read configDir/daily-notes.json; missing: DEFAULT
not JSON: null; format missing or empty: DEFAULT
```

```text
core-plugins.json missing: answers null
core-plugins.json has daily-notes false: answers null
core-plugins.json lists daily-notes, the older list form: answers the format
daily-notes.json missing: answers YYYY-MM-DD
daily-notes.json without a format key, or an empty one: answers YYYY-MM-DD
daily-notes.json not JSON: answers null
reads under vault.configDir: a FakeVault given withConfigDir(".config") is read there
```

## DailyNoteFinder

### findNotesDated

In src/search/daily-notes/tests/daily-note-finder.test.ts.

```text
two notes dated 2026-11-18, one in the journal and one archived
  answers both, in path order
no note dated that day
  answers an empty list
an undated note in the day's week folder
  is left out
```
