import { OpenNote } from '../../note-editing/open-note'
import { PathsReturnedByVaultRepository } from '../../turn/repositories/paths-returned-by-vault-repository'
import { NotesOpenedCounter } from '../../turn/repositories/notes-opened-counter'
import { NotesReadRepository } from '../../turn/repositories/notes-read-repository'
import { DailyNoteFormat } from '../../../search'
import {
  ChoiceOffered,
  ObsidianCommandRan,
  NoteOpenRequested,
  TextReturned,
} from './harness-tool-outcomes'

// What the harness tools return. The kind each class carries says what the
// dispatcher must do next, because a tool can run a command or filter a
// shortlist but cannot move the session or park a turn on a person.
export type HarnessToolOutcome =
  TextReturned | ChoiceOffered | NoteOpenRequested | ObsidianCommandRan

// What a tool reads off the turn it runs in. Narrower than
// CurrentTurnRepository, so the tools see the counters they spend and the reads
// they record, and nothing else.
export interface TurnState {
  readonly notesOpenedCounter: NotesOpenedCounter
  readonly pathsReturnedByVault: PathsReturnedByVaultRepository
  readonly notesRead: NotesReadRepository
  readonly pathsFoundBySearch: PathsReturnedByVaultRepository
  // Read once as the turn opened, so every call in it dates notes alike. Null dates no note.
  readonly dailyNoteFormat: DailyNoteFormat | null
  // Null while the session is unbound. A read of this note comes from the
  // editor it holds, which is where the turn's writes go.
  targetNote(): OpenNote | null
  // Whether this turn already wrote to the path through its editor, which is
  // what says the view may be flushed before a read compares it to the file.
  wasWrittenThroughEditor(path: string): boolean
}

// Shared by every tool that can refuse, so a cap message and a bad argument
// reach the model in one shape rather than two.
export class Refusal {
  static of(reason: string): HarnessToolOutcome {
    return TextReturned.refusing(reason)
  }
}
