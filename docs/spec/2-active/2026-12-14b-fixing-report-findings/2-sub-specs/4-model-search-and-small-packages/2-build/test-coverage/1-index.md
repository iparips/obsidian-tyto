# Test Coverage: Sub-spec 4's Build

Every new or changed branch is reached by a unit test, directly or through its caller; no gap against the unit-test plan.

Markers: `[y]` a test reaches the branch directly, `[i]` reached indirectly through a caller's tests, `[n]` not reached.

- [2-model.md](2-model.md) - MistralProvider, CalendarSpan, the model request's parts and the tool offer
- [3-search.md](3-search.md) - GrepNarrowing, GrepRequest, MatchTally, SearchHit, NoteGrep, SearchReport and DailyNoteFormat
- [4-small-packages.md](4-small-packages.md) - settings, VaultFiles, AgentsMdRepository and MarkdownViews

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Service["ModelService [Engine Turn]<br/>ask: offers tools off the capabilities"]
    Factory["ModelRequestFactory [Engine Turn]<br/>build: four parts"]
    Harness["HarnessToolsService [Engine Tools]<br/>buildCapabilities, new"]
    Catalogue["ToolCatalogue [Engine Tools]<br/>offer, new"]
    Caps["ModelCapabilities [Model, new]"]
    Step["StepContext [Model, new]"]
    Offered["OfferedTools [Model, new]"]
    Mistral["MistralProvider [Model Providers]<br/>buildPayload, failureOf"]
    Tools["SearchToolsService [Engine Tools]<br/>grep passes the order"]
    Grep["NoteGrep [Search Grep]<br/>appliedOrderOf, nothingAdmitted"]
    Request["GrepRequest [Search Grep]<br/>takes a narrowing"]
    Narrowing["GrepNarrowing [Search Grep, new]"]
    Hit["SearchHit [Search Grep]<br/>takes a tally"]
    Tally["MatchTally [Search Grep, new]"]
    Report["SearchReport [Search]<br/>admittedNothing, lostDateOrder"]

    Service --> Factory
    Service --> Catalogue
    Factory --> Harness
    Factory --> Step
    Harness --> Caps
    Catalogue --> Offered
    Service --> Mistral
    Tools --> Grep
    Tools --> Report
    Tools --> Narrowing
    Grep --> Request
    Request --> Narrowing
    Grep --> Hit
    Hit --> Tally
```

Arrows: uses-relationship (client to supplier).

## Gaps

- None against the plan. GrepRequest's narrows, searchesASpan and scopeDescription only forward to GrepNarrowing, so they are `[i]`, which the plan accepts.
