---
created: 2026-12-05
updated: 2026-12-05
---

# Totalling The Turn Wait: Decisions

## Requirements

### Decisions

### D1: Which waits count? [resolved 2026-12-05]

Every provider call, the transcription included, and the transcription counts as a call. Ilya: count every model call including transcription.

| Option                            | Cost                                                 |
| --------------------------------- | ---------------------------------------------------- |
| Model calls and the transcription | A typed turn and a spoken one count differently      |
| Model calls only                  | A long transcription goes unnamed once the turn ends |

### D2: When does the total show? [resolved 2026-12-05]

From 10 s of total wait. Ilya.

| Option    | Cost                                                       |
| --------- | ---------------------------------------------------------- |
| From 10 s | A turn of many quick calls names nothing until they add up |
| Always    | `waited 2 s across 1 call` on most turns is noise          |

### D3: Where does the total show? [resolved 2026-12-05]

On the progress block's visible header, after the spend and any refusals. Ilya.

| Option                 | Cost                                            |
| ---------------------- | ----------------------------------------------- |
| The visible header     | A longer header, which may wrap on mobile       |
| A row inside the block | Hidden until opened, so the user is never told  |
| A line under the reply | A third thing per turn competing with the reply |

## Design

### Decisions

### D4: Where does the total live? [resolved 2026-12-05]

On the turn's progress entry, summed in the reducer from the duration each call report carries. The transcription is read off the turn's user entry at render. Closed in design: both durations are already measured, the entry is what a restore brings back, and the transcription is already stored once.

| Option                              | Cost                                              |
| ----------------------------------- | ------------------------------------------------- |
| Model calls on the progress entry   | The header reads two entries, through HistoryTurn |
| Transcription copied onto the entry | The same duration stored twice, on two entries    |
| Summed in the view from the reports | Lost on a restore                                 |

### D5: Does a turn whose calls all failed show its wait? [resolved 2026-12-05]

Yes. The wait opens the progress entry where none exists, as the spend does, so the header reads `working, waited 1 m 10 s across 1 call` above the error. Closed in design: a stalled call that failed is the wait most worth naming.

| Option                      | Cost                                                |
| --------------------------- | --------------------------------------------------- |
| The wait opens the entry    | A failed turn's header says working beside its wait |
| Only onto an existing entry | A turn that failed on its first call names no wait  |

### D6: Does the call report carry the duration? [resolved 2026-12-05]

Yes, as durationMs on ModelCallReport, null while the call is in flight. Closed in design: ModelService measures it already, and a second channel would publish the same moment twice.

| Option                        | Cost                                                         |
| ----------------------------- | ------------------------------------------------------------ |
| durationMs on the call report | inFlight is then derivable from it, and stays for its reader |
| A channel of its own          | Two reports for one call ending                              |

### Assumptions

- The call's end is published before askModel returns, so it reaches the reducer before the action that ends the turn. If it arrived after, the last call's wait would land on a settled turn and still show, since withOpenTurn finds the last turn.
