# Test Coverage: Answering When I Last Did Something

Every new branch is covered directly; the gaps are two promised scenarios reached only indirectly.

- [2-tests.md](2-tests.md) - each changed method's branches against the tests that reach them

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Tools["SearchToolsService [Engine]<br/>grep, grepOrderOf new, requestOf"]
    Grep["NoteGrep [Search]<br/>find, scan, capped"]
    Request["GrepRequest [Search]<br/>admits, narrows, scopeDescription, selectAdmitted, datesNotes new"]
    Dating["DailyNoteDating [Search, new]<br/>of, findDatesIn"]
    Admitted["AdmittedPaths [Search]<br/>getDateOf new"]
    Order["ResultOrder [Search]<br/>of, sorted, ordersByNoteNameDate new"]
    Hit["SearchHit [Search]<br/>describe, describePath new"]
    Report["SearchReport [Search]<br/>ofGrep, ofSpanGrep"]
    Tags["TagReader [Search]<br/>findTagsMatching new"]
    TagText["TagReport [Search]<br/>buildMatchingBlock new"]

    Tools --> Grep
    Tools --> Dating
    Tools --> Tags
    Tools --> Report
    Tools --> TagText
    Grep --> Request
    Grep --> Order
    Grep --> Hit
    Request --> Dating
    Request --> Admitted
    Report --> Hit
```

Arrows: uses-relationship (client to supplier).

## Gaps

- A refused span, such as from later than to, carrying no block is covered only by its existing whole-string assertion.
- The search section's judgement is not unit-testable; the eval run in 5-self-review.md stands in for it.
