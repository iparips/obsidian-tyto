---
created: 2026-12-09
updated: 2026-12-09
---

# Unit Tests: GrepRequest

## GrepRequest

grep-request.test.ts.

### admits

```text
byPattern && byList && !excluded
```

```text
an exclusion is given
  refuses a path under the excluded folder
  admits a path outside it
  with a path pattern as well
    admits only what the pattern admits and the exclusion does not
an exclusion that will not compile
  excludes nothing
```

### narrows

```text
an exclusion alone
  returns true
```

### scopeDescription

```text
an exclusion with no other narrowing
  names the whole vault excluding the glob
an exclusion with a path pattern
  names the pattern, then excluding the glob
an exclusion within a span
  names the span, then excluding the glob
no exclusion
  reads as today
```

### selectAdmitted

```text
narrowed = paths that admits
dates = span ? span.findDatedIn(narrowed) : dating?.findDatesIn(narrowed) ?? []
paths = span ? the dated paths : narrowed
yearAssumed = span !== null && dates.some(yearAssumed)
```

```text
a dating and no span
  admits undated paths as well as dated ones
  holds each dated path's date
  reports no assumed year, whatever the dates carry
a span
  holds the dates the span admitted
  reports an assumed year as today
neither a dating nor a span
  holds no dates
an exclusion and a span
  leaves an excluded daily note out of the span
```

### datesNotes

```text
a dating given
  returns true
none given
  returns false
```
