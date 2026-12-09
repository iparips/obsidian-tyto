---
created: 2026-12-09
updated: 2026-12-09
---

# Dating

## DailyNoteDating

New file src/search/daily-notes/tests/daily-note-dating.test.ts.

### of

```text
return format === null ? null : new DailyNoteDating(format, today)
```

```text
no format, since the plugin is off
  returns null
a format
  returns a dating that dates by it
```

### findDatesIn

```text
paths.map(path => format.dateOf(path, today)).filter(not null)
```

```text
a daily note in the sample format
  returns its NoteDate
a note whose name holds an ISO date
  returns that date
a note the format does not date
  leaves it out
a yearless format with no year folder
  marks the date's year assumed
```

## AdmittedPaths

### getDateOf

```text
return the date whose path is path, or null
```

```text
built with dates
  returns the date of a dated path
  returns null for an admitted path with no date
built without dates
  returns null
```
