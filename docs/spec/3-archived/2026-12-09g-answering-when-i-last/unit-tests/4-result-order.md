---
created: 2026-12-09
updated: 2026-12-09
---

# Result Order

## ResultOrder

result-order.test.ts. ROWS gains a date per row, one of them null.

### of

```text
field = sort === undefined ? fieldWhenUnsent : fieldOf(sort)
fieldOf accepts note_name_date
```

```text
no sort sent and no fallback given
  orders by path ascending, as today
no sort sent and modified given as the fallback
  orders by modified, newest first
an unrecognised sort with modified given as the fallback
  orders by path
note_name_date sent with no order
  orders newest first
```

### sorted

```text
field is note_name_date and a noteNameDate key was supplied:
  dated items by date in the asked direction, ties by path ascending
  then undated items by path ascending
otherwise as today
```

```text
note_name_date asked for
  descending
    puts the newest dated item first
    puts undated items after every dated one, in path order
  ascending
    puts the oldest dated item first
    still puts undated items last, in path order
  two items dated the same day
    orders them by path
  every item undated
    returns path order
  no noteNameDate key supplied, as from a glob
    orders by path
```

### ordersByNoteNameDate

```text
note_name_date asked for
  returns true
any other field, or none
  returns false
```
