import { beforeEach, describe, expect, it } from 'vitest'
import { INITIAL_PANEL_STATE, PanelState } from '../../models/panel-state'
import { PanelReducer } from '../panel-reducer'

const TARGET = 'Lists/todo.md'

describe('PanelReducer, control actions', () => {
  let thinking: PanelState

  beforeEach(() => {
    thinking = PanelReducer.reduce(INITIAL_PANEL_STATE, {
      type: 'transcript',
      text: 'do it',
      target: TARGET,
    })
  })

  describe('when a cancel is requested', () => {
    it('moves to the cancelling phase', () => {
      const state = PanelReducer.reduce(thinking, { type: 'cancelRequested' })

      expect(state.phase).toBe('cancelling')
    })

    it('leaves the entries alone until the turn stops', () => {
      const state = PanelReducer.reduce(thinking, { type: 'cancelRequested' })

      expect(state.flattened()).toEqual(thinking.flattened())
    })
  })

  describe('when a recording is cancelled', () => {
    it('returns to idle without an entry, as it does today', () => {
      const recording = PanelReducer.reduce(INITIAL_PANEL_STATE, { type: 'recordingStarted' })

      const state = PanelReducer.reduce(recording, { type: 'cancelled' })

      expect(state).toEqual(new PanelState('idle', []))
    })
  })

  describe('when a transcription fails with the audio still held', () => {
    const failed = (retryable?: boolean): PanelState =>
      PanelReducer.reduce(INITIAL_PANEL_STATE, {
        type: 'failed',
        step: 'transcription',
        message: 'it broke',
        retryable,
      })

    it('marks the error retryable when the panel is holding audio', () => {
      expect(failed(true).entries.at(-1)).toEqual({
        kind: 'error',
        step: 'transcription',
        text: 'it broke',
        retryable: true,
      })
    })

    it('leaves the error alone when nothing is held', () => {
      expect(failed().flattened().at(-1)).toEqual({
        kind: 'error',
        step: 'transcription',
        text: 'it broke',
        retryable: undefined,
      })
    })

    it('clears the flag on an earlier error when a new recording starts', () => {
      const state = PanelReducer.reduce(failed(true), { type: 'recordingStarted' })

      expect(state.flattened().at(-1)).toMatchObject({ retryable: false })
    })

    it('moves to the recording phase when a new recording starts', () => {
      const state = PanelReducer.reduce(failed(true), { type: 'recordingStarted' })

      expect(state.phase).toBe('recording')
    })

    it('clears the flag when a transcript comes back, since the audio is released', () => {
      const state = PanelReducer.reduce(failed(true), {
        type: 'transcript',
        text: 'do it',
        target: TARGET,
      })

      expect(state.flattened().at(-2)).toMatchObject({ retryable: false })
    })
  })

  // D6: a turn holds its own entries, so nothing scans back to a user entry to
  // work out what belongs where.
  describe('when a turn opens', () => {
    it('holds the utterance that opened it', () => {
      expect(thinking.entries).toEqual([
        { kind: 'turn', target: TARGET, entries: [{ kind: 'user', text: 'do it' }] },
      ])
    })

    it('takes the session note as its target, which is what an utterance naming none lands on', () => {
      const state = PanelReducer.reduce(INITIAL_PANEL_STATE, {
        type: 'transcript',
        text: 'add bananas',
        target: 'Lists/shopping.md',
      })

      expect(state.entries.at(-1)).toMatchObject({ target: 'Lists/shopping.md' })
    })

    it('carries no target when the session is on no note', () => {
      const state = PanelReducer.reduce(INITIAL_PANEL_STATE, {
        type: 'transcript',
        text: 'what did I write',
        target: null,
      })

      expect(state.entries.at(-1)).toMatchObject({ target: null })
    })
  })

  describe('when a spoken utterance opens a turn', () => {
    it('puts the transcription time on the user entry', () => {
      const state = PanelReducer.reduce(INITIAL_PANEL_STATE, {
        type: 'transcript',
        text: 'add bananas',
        target: TARGET,
        transcriptionMs: 1800,
      })

      expect(state.entries).toEqual([
        {
          kind: 'turn',
          target: TARGET,
          entries: [{ kind: 'user', text: 'add bananas', transcriptionMs: 1800 }],
        },
      ])
    })
  })

  describe('when a typed utterance opens a turn', () => {
    it('leaves the user entry without a transcription time', () => {
      expect(thinking.entries).toEqual([
        { kind: 'turn', target: TARGET, entries: [{ kind: 'user', text: 'do it' }] },
      ])
    })
  })
})
