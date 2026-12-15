import { SessionRepository } from '../engine'
import { TranscriptRepository } from '../session'
import { PanelItem } from '../session/models/panel-state'
import { RestoredText } from '../session/models/restored-text'
import { StoredMessages, SessionSnapshot } from '../session/models/session-snapshot'
import { RestoredCounts } from '../session/transcript/models/restored-counts'
import { TranscriptTurn } from '../session/transcript/models/transcript-turn'
import { SessionRepositories } from './engine-factory'

// What a session starts from: the panel's entries and the repositories its
// engine records into. Fresh starts empty; restored starts from the record.
export class SessionStartingPoint {
  private constructor(
    readonly entries: PanelItem[],
    readonly repositories: SessionRepositories,
  ) {}

  // Nothing preceded the first step of a session built from scratch, so the
  // transcript starts at zero.
  static fresh(): SessionStartingPoint {
    return new SessionStartingPoint([], {
      sessions: new SessionRepository(null),
      transcript: new TranscriptRepository(),
    })
  }

  // From a record rather than from nothing: what the record supplies is the
  // conversation and the entries. No target from the record: the builder reads
  // the workspace for it, since the record names the note a session was on, not
  // the note it comes back on.
  static restoredFrom(stored: SessionSnapshot): SessionStartingPoint {
    return new SessionStartingPoint(SessionStartingPoint.entriesIn(stored), {
      sessions: SessionRepository.restored(null, StoredMessages.toHistory(stored.messages)),
      transcript: new TranscriptRepository(
        SessionStartingPoint.countsIn(stored, stored.messages.length),
      ),
    })
  }

  // The line goes last, so it marks where the restored turns stop and the
  // transcript starts explaining itself again. A record holding nothing gets
  // none: it comes back indistinguishable from a fresh session, so saying it was
  // restored describes a difference the user cannot see.
  private static entriesIn(stored: SessionSnapshot): PanelItem[] {
    if (stored.entries.length === 0) return []
    return [
      ...stored.entries,
      { kind: 'restored', text: RestoredText.of(SessionStartingPoint.writtenAt(stored)) },
    ]
  }

  // The restored entries carry the previous session's progress lines and turns, so
  // a step recorded now has to index past them. The record holds no count of
  // either, so both are read back off the entries it does hold.
  private static countsIn(stored: SessionSnapshot, messages: number): RestoredCounts {
    return RestoredCounts.of(
      messages,
      TranscriptTurn.allProgressLines(stored.entries).length,
      TranscriptTurn.split(stored.entries).length,
    )
  }

  // Absent on a record written before the field existed, and unusable on one
  // whose JSON held something other than a number. Both read as no stamp, since
  // an Invalid Date on screen is worse than a line without a time.
  private static writtenAt(stored: SessionSnapshot): Date | null {
    if (typeof stored.writtenAt !== 'number') return null
    const at = new Date(stored.writtenAt)
    return Number.isNaN(at.getTime()) ? null : at
  }
}
