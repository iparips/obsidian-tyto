---
created: 2026-12-05
updated: 2026-12-05
---

# Edit Turns End On Their Summary: Design

## Goal

SearchAnswerVerdict (engine) stands aside once a turn has written to a note. SearchToolsService (engine) stops recording skills-folder hits as the turn's search results. A turn that edits ends on the model's first summary, and a skill reading its own references no longer looks like a vault search.

## Behaviour Change

| Concern                                       | Today                                         | New                                 |
| --------------------------------------------- | --------------------------------------------- | ----------------------------------- |
| Text reply after an applied edit, search ran  | Corrected once, turn ends on the second reply | Turn ends on the reply              |
| Text reply after an applied edit, spoken call | Corrected                                     | Corrected, unchanged                |
| Text reply, no edit, vault search found notes | Corrected                                     | Corrected, unchanged                |
| Glob or grep hit under the skills folder      | Recorded in both path records                 | Recorded in the session record only |
| open_note on a skills-folder hit              | Opened                                        | Opened, unchanged                   |
| Model calls in the observed turn              | 6                                             | 5                                   |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Model as ModelService [Engine]
    participant Runner as ConversationTurnRunner [Engine]
    participant Search as SearchToolsService [Engine]
    participant Repo as TurnRepository [Engine]
    participant Verdict as SearchAnswerVerdict [Engine]

    Runner->>Model: askModel
    Model-->>Runner: glob_notes call
    Runner->>Search: glob
    alt "Today"
        Search->>Repo: pathsFoundBySearch.recordPaths
        Note over Search,Repo: every hit, skills folder included
    else "New"
        Search->>Repo: pathsFoundBySearch.recordPaths
        Note over Search,Repo: hits outside SkillsFolder only, the session record still takes all
    end
    Runner->>Model: askModel
    Model-->>Runner: text reply
    Runner->>Repo: notesWritten
    alt "Today"
        Runner->>Verdict: onReply
        Note over Verdict: paths found, so the reply is corrected
    else "New"
        Runner->>Verdict: onReply
        Note over Verdict: spoken call checked first, then a written note stands aside
    end
    Verdict-->>Runner: SearchAnswerVerdict
```

Arrows: uses-relationship (client to supplier); dashed lines are returns.

## Why The Edit Check Sits In The Verdict

The verdict is the one place that knows every ending rule and their order. Putting the edit check in endTextReply would have to run SpokenToolCall (engine) a second time to keep the spoken-call check alive on edit turns. Passing notesWritten() in keeps the verdict free of collaborators: it reads two lists its caller read off TurnRepository (engine).

TurnRepository.notesWritten() (engine) is filled for every applied edit. Every edit tool returns ToolCallOutcome.edited() (engine) with an edit end, and ToolCallExecutor (engine) records it through storeCursorPositionAndWrittenNote() (engine).

## New Interfaces

In build order. No log points: the transcript already records a correction as a turn step.

`src/skills/skills-folder.ts`, new. The skills folder setting as a test on note paths. An empty setting contains nothing, matching SkillRepository (skills) treating it as skills off.

```typescript
export class SkillsFolder {
  static at(skillsPath: string): SkillsFolder
  // Whole folder segments only, so "Skills" does not contain "Skills Old/a.md"
  contains(notePath: string): boolean
}
```

`src/engine/turn/ending/search-answer-verdict.ts`, changed signature: notesWritten is appended.

```typescript
static onReply(
  reply: string,
  pathsFound: PathsReturnedByVaultRepository,
  notesWritten: readonly string[],
): SearchAnswerVerdict
```

`src/engine/tools/search-tools-service.ts`, constructor parameter appended. Read per call, as engine-factory.ts already does for maxTurnSteps, because the user edits the setting live. It defaults to skills off, so the eighteen test construction sites stay unchanged. The static reported() takes a SkillsFolder as an appended parameter rather than becoming an instance method.

```typescript
constructor(
  noteGlob: NoteGlob,
  noteGrep: NoteGrep,
  tagReader: TagReader,
  skillsPathFn: () => string = () => '',
)
```

## Architecture Doc

Replace the paragraph at `docs/developer/architecture/4-the-turn.md:154` with:

> TurnRepository holds a second, per-turn copy that glob and grep fill with what they found outside the skills folder. The check on how a turn ends reads that one: a turn answers through answer_from_search only when its own search found notes and it wrote to none. A read of the note it edits, an earlier turn's search and a skill reading its own references all leave it alone.

## Unit Tests

See [6-unit-tests.md](6-unit-tests.md).

## Out Of Scope

- Rewording either correction message.
- The prompt. No prompt text changes, so the release 3 fixture stays green.

## References

- `src/engine/turn/conversation-turn-runner.ts:114` - the one onReply call, which gains this.repository.notesWritten()
- `src/engine/turn/ending/search-answer-verdict.ts:24` - onReply
- `src/engine/tools/search-tools-service.ts:28` and `:60` - the two pathsFoundBySearch writes
- `src/engine/turn/turn-repository.ts:152` - notesWritten()
- `src/wiring/engine-factory.ts:157` - the production construction, which passes () => this.scope.settings.skillsPath
