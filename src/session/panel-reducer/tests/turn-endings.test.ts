import { beforeEach, describe, expect, it } from 'vitest'
import { INITIAL_PANEL_STATE, PanelState } from '../../models/panel-state'
import { PanelReducer } from '../panel-reducer'

const TARGET = 'Lists/todo.md'

describe('PanelReducer, turn endings', () => {
  let thinking: PanelState

  beforeEach(() => {
    thinking = PanelReducer.reduce(INITIAL_PANEL_STATE, {
      type: 'transcript',
      text: 'do it',
      target: TARGET,
    })
  })

  describe('when the cancellation lands', () => {
    let cancelling: PanelState

    beforeEach(() => {
      cancelling = PanelReducer.reduce(thinking, { type: 'cancelRequested' })
    })

    it('returns to idle', () => {
      const state = PanelReducer.reduce(cancelling, { type: 'turnCancelled', notesWritten: [] })

      expect(state.phase).toBe('idle')
    })

    it('appends an entry saying nothing changed when no note was written', () => {
      const state = PanelReducer.reduce(cancelling, { type: 'turnCancelled', notesWritten: [] })

      expect(state.flattened().at(-1)).toEqual({
        kind: 'cancelled',
        text: 'Stopped. Nothing was changed.',
      })
    })

    it('appends an entry naming the note when one was written', () => {
      const state = PanelReducer.reduce(cancelling, {
        type: 'turnCancelled',
        notesWritten: ['note.md'],
      })

      expect(state.flattened().at(-1)).toEqual({
        kind: 'cancelled',
        text: 'Stopped. Already changed: note.md',
      })
    })

    it('names every note when the turn wrote to more than one', () => {
      const state = PanelReducer.reduce(cancelling, {
        type: 'turnCancelled',
        notesWritten: ['note.md', 'Journal/day.md'],
      })

      expect(state.flattened().at(-1)).toEqual({
        kind: 'cancelled',
        text: 'Stopped. Already changed: note.md, Journal/day.md',
      })
    })
  })

  describe('when the turn runs out of steps', () => {
    const RAN_OUT = 'Tyto ran out of steps for this turn after 20.'

    describe('with a summary', () => {
      let state: PanelState

      beforeEach(() => {
        state = PanelReducer.reduce(thinking, {
          type: 'turnExhausted',
          summary: 'Changed three notes.',
          message: RAN_OUT,
        })
      })

      it('adds an assistant entry with the summary, then an error entry with the message', () => {
        expect(state.flattened().slice(-2)).toEqual([
          { kind: 'assistant', text: 'Changed three notes.' },
          { kind: 'error', step: 'chat', text: RAN_OUT },
        ])
      })

      it('leaves the panel idle', () => {
        expect(state.phase).toBe('idle')
      })
    })

    it('adds the error entry alone without a summary', () => {
      const state = PanelReducer.reduce(thinking, {
        type: 'turnExhausted',
        summary: null,
        message: RAN_OUT,
      })

      expect(state.flattened().slice(1)).toEqual([{ kind: 'error', step: 'chat', text: RAN_OUT }])
    })
  })

  // The answer block is already on the panel by the time this arrives, so the
  // ending settles the turn and writes nothing of its own.
  describe('when the turn ends on its answer', () => {
    const answered = () => {
      const withAnswer = PanelReducer.reduce(thinking, {
        type: 'answer',
        text: 'It was 12k.',
        sources: ['Quotes/roofing.md'],
      })
      return PanelReducer.reduce(withAnswer, { type: 'turnAnswered' })
    }

    it('moves to idle, which publishing the answer had left alone', () => {
      expect(answered().phase).toBe('idle')
    })

    it('appends no entry of its own, so the answer is not shown twice', () => {
      expect(answered().flattened().at(-1)).toMatchObject({ kind: 'answer' })
    })
  })

  describe('when a transcription fails', () => {
    const failed = () =>
      PanelReducer.reduce(INITIAL_PANEL_STATE, {
        type: 'failed',
        step: 'transcription',
        message: 'API responded 503: upstream timeout',
        retryable: true,
        transcriptionMs: 12000,
      })

    it('puts the transcription time on the error entry, and keeps it retryable', () => {
      expect(failed().entries).toEqual([
        {
          kind: 'error',
          step: 'transcription',
          text: 'API responded 503: upstream timeout',
          retryable: true,
          transcriptionMs: 12000,
        },
      ])
    })
  })
})
