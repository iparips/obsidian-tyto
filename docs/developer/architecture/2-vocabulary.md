# Vocabulary

What each word means when the panel, the transcript and the engine use it. The
words are the codebase's rather than the panel's, so this file names the
package beside each class.

One concept takes one word across the codebase. Three levels nest, and the
middle one never reaches the screen.

## The three levels

| Level         | Is                                            | Count in a session | On screen        |
| ------------- | --------------------------------------------- | ------------------ | ---------------- |
| Turn          | One utterance and everything that follows it  | One per utterance  | Yes, as a block  |
| Turn step     | One model call and the tool calls it returned | Many per turn      | No               |
| Progress line | One thing the turn did, in the user's terms   | Many per turn      | Yes, in the list |

```mermaid
flowchart LR
    Turn["Turn [Session Models]<br/>Responsibility: holds one utterance and everything that followed it"]
    Step["Turn step [Engine Turn]<br/>Responsibility: holds one model call and the tool calls it returned"]
    Line["Progress line [Engine]<br/>Responsibility: says one thing the turn did, in the user's terms"]
    Screen["The panel [Session Views]<br/>Responsibility: shows the turn as a block and the lines as a list"]

    Turn --> Step
    Step --> Line
    Turn --> Line
    Turn --> Screen
    Line --> Screen
```

Arrows: uses-relationship (client to supplier).

That invisible middle is what made the outer two easy to confuse. A turn step
is not a progress line, and the two are not one-to-one.

- One model call can publish several lines. A batch of three edits refuses the
  second and third, which is two lines from one call.
- One model call can publish none. A call answering in text publishes an answer
  entry rather than a line.
- A line can precede every model call. The resolved instructions are reported
  before the first, which is why the transcript writes them under Setup rather
  than under a turn step.

So a line belongs to the turn. Most fall inside a turn step, and the transcript
nests them there; the ones that do not still belong to the turn that produced
them.

## Turn, and what a turn holds

A session is a list of turns. A turn is a container (PanelTurn [Session
Models]), holding its target and its entries, so the grouping is a fact rather
than something worked out by scanning back to the last utterance.

The target is the note the turn writes to. It is fixed for the turn: set from
the session's note when the turn opens, and moved only by the model calling a
tool that opens another. The user opening a note mid-turn sets the target for
the next turn, never for the running one.

## The entry kinds

Each kind a turn can hold is grouped by what it is worth on screen
(EntryWeights [Session Models]). Some read as replies and some as context, so
the panel reads as a conversation rather than as a row of unlike boxes.

| Weight    | Kind         | Is                                                             |
| --------- | ------------ | -------------------------------------------------------------- |
| utterance | user         | What the user said                                             |
| reply     | assistant    | The model's closing summary, on a reply or a turn that ran out |
| reply     | answer       | An answer drawn from search, with its sources                  |
| reply     | error        | The turn failed                                                |
| reply     | cancelled    | The user stopped the turn                                      |
| reply     | choice       | The notes offered, and which was picked                        |
| reply     | question     | The one question asked, and its suggestions                    |
| context   | progress     | The collapsed list of progress lines                           |
| context   | instructions | The AGENTS.md chain that applied                               |
| context   | warning      | The turn is fine, and something is worth knowing               |
| context   | restored     | Where a restored session picks up                              |

An assistant entry and an answer entry are both the model talking, and differ in
two ways. The assistant entry is the turn's ending and happens once. An answer
is a tool result, cites the notes it drew on, and can happen any number of
times. Both reach the chat history: an answer that ends its turn is appended
there as the turn's closing message.

Two of these read an answer back, which the engine's one-way publisher cannot
do, so they are held apart as the two ways a turn parks on the user.

- Choice. The model offers candidates and the user picks one. Pending while the
  rows are live.
- Question. The model asks one thing, with suggestions. Pending while it is
  answerable.

Both settle when answered or when the turn ends, and the settled text stays as
a record of what was asked.

## Retarget, which belongs to no turn

A retarget is the session moving to another note. It is a session event rather
than a turn event, so no turn owns it and nothing is appended to the chat
history to carry it.

Neither kind of move reaches the timeline. A tool's move sets the open turn's
target, which the turn names already. The user's sets where the next turn
starts, and the turn it opens names that.

## How a turn ends

Six endings (TurnEndingKind [Model History]), so the transcript reads the
ending rather than inferring it.

| Ending    | Is                                               | Panel shows                              |
| --------- | ------------------------------------------------ | ---------------------------------------- |
| Replied   | The model answered in text                       | An assistant entry                       |
| Answered  | The model answered from search                   | An answer entry                          |
| Cancelled | The user stopped it, between steps or mid-flight | A cancelled entry                        |
| Failed    | The provider failed                              | An error entry                           |
| Exhausted | The step budget ran out                          | The model's summary, then an error entry |
| Stuck     | The same refusal twice                           | An error entry                           |

Exhausted and Stuck are recorded apart. A turn that runs out asks the model once more, with tools off, for a summary of what it did, which shows as an assistant entry above the error. When that request fails, the error entry shows alone, as Stuck's does.

## Words this file settles

| Concept                                                                         | Word               | Not                                 |
| ------------------------------------------------------------------------------- | ------------------ | ----------------------------------- |
| One utterance and its consequences                                              | Turn               | Conversation turn, in prose         |
| One model call                                                                  | Turn step          | Iteration, step                     |
| One line of the panel's list                                                    | Progress line      | Turn step, panel step, step         |
| The entry collecting those lines                                                | progress           | steps                               |
| The note a turn writes to                                                       | Target             | Bound note, open note, current note |
| The session moving note                                                         | Retarget           | Rebind, note change                 |
| What this vault lets the model do this turn: allowed commands, search, skills   | Model capabilities | Tool capabilities, capabilities     |
| Where the turn stands at one turn step: target note, turn number, today, budget | Step context       | Turn context, turn metadata         |

## References

- [4-the-turn.md](4-the-turn.md) - how the utterance reaches the engine, how a turn ends, and how a parked turn settles
- [7-the-panel.md](7-the-panel.md) - the two lists a turn writes itself into
