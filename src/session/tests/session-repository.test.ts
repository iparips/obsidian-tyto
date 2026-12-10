import { beforeEach, describe, expect, it } from 'vitest'
import { TFile } from 'obsidian'
import { SessionRepository } from '../session-repository'
import { ChatMessage } from '../../model/providers/types'
import { HistoryTurn } from '../../model/history/history-turn'
import { SessionHistory } from '../../model/history/session-history'
import { TurnEndingKind } from '../../engine/turn/ending/turn-ending-kind'

describe('SessionRepository', () => {
  let sessions: SessionRepository

  beforeEach(() => {
    sessions = new SessionRepository({ path: 'note.md', basename: 'note' } as TFile)
  })

  describe('when the session starts', () => {
    it('targets the note it was opened on', () => {
      expect(sessions.targetNote()).toBe('note.md')
    })

    it('holds no conversation before an utterance', () => {
      expect(sessions.chatHistory()).toEqual([])
    })

    it('reports itself bound when it was opened on a note', () => {
      expect(sessions.isBound()).toBe(true)
    })
  })

  // Counted rather than held, so a restored session numbers its turns the same
  // way a live one does. The number reaches the model twice: the note context
  // names the turn it is in, and an applied edit result names the turn it was
  // made in, which is how the model tells its own current work from an edit an
  // earlier turn left behind.
  describe('when the session counts its turns', () => {
    it('is on turn one before any utterance, which is the turn about to run', () => {
      expect(sessions.currentTurnNumber()).toBe(1)
    })

    it('does not count a correction appended mid-turn as a turn', () => {
      sessions.startTurn('which walk')
      sessions.appendChatMessage(ChatMessage.model('the long one'))
      sessions.appendChatMessage(ChatMessage.user('answer through answer_from_search'))

      expect(sessions.currentTurnNumber()).toBe(1)
    })

    it('counts one turn per utterance rather than one per message', () => {
      sessions.startTurn('add a line')
      sessions.appendChatMessage(ChatMessage.model('added it'))
      sessions.startTurn('now tick it off')

      expect(sessions.currentTurnNumber()).toBe(2)
    })

    it('counts each user message of a restored unmarked prefix as a turn before its turns', () => {
      const restored = SessionRepository.restored(
        'note.md',
        SessionHistory.of(
          [
            ChatMessage.user('add a line'),
            ChatMessage.model('added it'),
            ChatMessage.user('tick it'),
          ],
          [HistoryTurn.of([ChatMessage.user('and the next')], null)],
        ),
      )

      expect(restored.currentTurnNumber()).toBe(3)
    })

    it('numbers a restored session of marked turns by its turns', () => {
      const restored = SessionRepository.restored(
        'note.md',
        SessionHistory.of(
          [],
          [
            HistoryTurn.of([ChatMessage.user('add a line')], TurnEndingKind.Replied),
            HistoryTurn.of([ChatMessage.user('tick it')], TurnEndingKind.Replied),
          ],
        ),
      )

      expect(restored.currentTurnNumber()).toBe(2)
    })
  })

  describe('when the session starts with no note open', () => {
    beforeEach(() => {
      sessions = new SessionRepository(null)
    })

    it('reports itself unbound when it was opened on no note', () => {
      expect(sessions.isBound()).toBe(false)
    })

    it('targets no note when unbound', () => {
      expect(sessions.targetNote()).toBeNull()
    })

    it('keeps its conversation when unbound', () => {
      sessions.appendChatMessage(ChatMessage.user('what is in my vault'))

      expect(sessions.chatHistory().map((message) => message.content)).toEqual([
        'what is in my vault',
      ])
    })

    it('binds to the note when the target changes', () => {
      sessions.bindTo('Journal/day.md')

      expect(sessions.isBound()).toBe(true)
    })

    it('targets the opened note when the target changes', () => {
      sessions.bindTo('Journal/day.md')

      expect(sessions.targetNote()).toBe('Journal/day.md')
    })
  })

  describe('when the target goes away', () => {
    it('reports itself unbound, so the turn is told no note is bound', () => {
      sessions.bindTo('Journal/day.md')

      sessions.bindTo(null)

      expect(sessions.isBound()).toBe(false)
    })
  })

  describe('when a command moves the target', () => {
    beforeEach(() => {
      sessions.bindTo('Journal/day.md')
    })

    it('targets the new note when the target changes', () => {
      expect(sessions.targetNote()).toBe('Journal/day.md')
    })
  })

  describe('when a session is restored from a record', () => {
    beforeEach(() => {
      sessions = SessionRepository.restored(
        'Journal/day.md',
        SessionHistory.of([ChatMessage.user('add a heading'), ChatMessage.model('added it')], []),
      )
    })

    it('targets the stored path when the record named one', () => {
      expect(sessions.targetNote()).toBe('Journal/day.md')
    })

    it('reports the restored messages in order, so the next turn sends them', () => {
      expect(sessions.chatHistory().map((message) => message.content)).toEqual([
        'add a heading',
        'added it',
      ])
    })

    it('reports itself unbound when the record named no target', () => {
      expect(SessionRepository.restored(null, SessionHistory.of([], [])).isBound()).toBe(false)
    })

    it('holds an unmarked record as the prefix, with no turns', () => {
      expect(sessions.sessionHistory()).toEqual(
        SessionHistory.of([ChatMessage.user('add a heading'), ChatMessage.model('added it')], []),
      )
    })
  })

  describe('when a session is restored with turns', () => {
    const TURN = HistoryTurn.of(
      [ChatMessage.user('add a heading'), ChatMessage.model('added it')],
      TurnEndingKind.Replied,
    )

    beforeEach(() => {
      sessions = SessionRepository.restored('Journal/day.md', SessionHistory.of([], [TURN]))
    })

    it('reports the turns with their endings', () => {
      expect(sessions.sessionHistory()).toEqual(SessionHistory.of([], [TURN]))
    })

    it('opens the next utterance as a further turn', () => {
      sessions.startTurn('now tick it')

      expect(sessions.sessionHistory().turns).toEqual([
        TURN,
        HistoryTurn.of([ChatMessage.user('now tick it')], null),
      ])
    })
  })

  describe('when the conversation grows', () => {
    it('keeps messages in the order they were appended', () => {
      sessions.startTurn('first')
      sessions.appendChatMessage(ChatMessage.model('second'))
      sessions.startTurn('third')

      expect(sessions.chatHistory().map((message) => message.content)).toEqual([
        'first',
        'second',
        'third',
      ])
    })

    it('opens a turn on an utterance, holding the messages appended after it', () => {
      sessions.startTurn('add a line')
      sessions.appendChatMessage(ChatMessage.model('added it'))

      expect(sessions.sessionHistory()).toEqual(
        SessionHistory.of(
          [],
          [HistoryTurn.of([ChatMessage.user('add a line'), ChatMessage.model('added it')], null)],
        ),
      )
    })

    it('puts messages appended before any turn in the unmarked prefix', () => {
      sessions.appendChatMessage(ChatMessage.user('restored'))

      expect(sessions.sessionHistory()).toEqual(
        SessionHistory.of([ChatMessage.user('restored')], []),
      )
    })
  })

  describe('recordTurnEnding', () => {
    it('sets the ending of the open turn', () => {
      sessions.startTurn('add a line')

      sessions.recordTurnEnding(TurnEndingKind.Exhausted)

      expect(sessions.sessionHistory().turns).toEqual([
        HistoryTurn.of([ChatMessage.user('add a line')], TurnEndingKind.Exhausted),
      ])
    })

    it('keeps the first ending of a turn that already ended', () => {
      sessions.startTurn('add a line')
      sessions.recordTurnEnding(TurnEndingKind.Replied)

      sessions.recordTurnEnding(TurnEndingKind.Failed)

      expect(sessions.sessionHistory().turns[0].ending).toBe(TurnEndingKind.Replied)
    })

    it('records nothing when no turn has opened', () => {
      sessions.recordTurnEnding(TurnEndingKind.Failed)

      expect(sessions.sessionHistory()).toEqual(SessionHistory.of([], []))
    })
  })
})
