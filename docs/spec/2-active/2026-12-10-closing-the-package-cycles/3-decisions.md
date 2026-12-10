---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Model-Engine Cycle: Decisions

## Requirements

### Decisions

### D1: Where do NoteDetails and TurnEndingKind move to? [open, blocking]

Two values live in engine but are read by model, which sits below engine. NoteDetails is the note as one model call sees it; TurnEndingKind names how a turn ended. They have to move somewhere both packages may import.

Scenario: a contributor adding a prompt section needs the note's details, and opens the package that holds them.

- Into model: they import NoteDetails from model, the package that builds the prompt from it. Engine already depends on model, so engine imports it from there too.
- Into a new value package below both: they import it from a package of values with no behaviour, which model and engine each depend on.
- Into shared: they import it beside Outcome, from the package everything already depends on.

| Option                     | Cost                                                                                   |
| -------------------------- | -------------------------------------------------------------------------------------- |
| Into model                 | No new package; TurnEndingKind, engine's own decision vocabulary, is then owned by model |
| A new value package        | One more package and folder for two small values                                       |
| Into shared                | shared stops meaning "Outcome, the result type every package returns"                  |

Blocks the build: every importer's path depends on it.

Recommend moving both into model: NoteDetails beside the prompt that reads it, TurnEndingKind into src/model/history beside the history that records it. It closes the cycle by using the arrow that already exists.
