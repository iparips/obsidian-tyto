import { beforeEach, describe, expect, it } from 'vitest'
import { INITIAL_PANEL_STATE, PanelState } from '../../models/panel-state'
import { PanelReducer } from '../panel-reducer'

const TARGET = 'Lists/todo.md'

describe('PanelReducer, reported entries', () => {
  let thinking: PanelState

  beforeEach(() => {
    thinking = PanelReducer.reduce(INITIAL_PANEL_STATE, {
      type: 'transcript',
      text: 'do it',
      target: TARGET,
    })
  })

  describe('when the turn is running low on steps', () => {
    it('adds a warning entry when a warning is reported', () => {
      const state = PanelReducer.reduce(thinking, { type: 'warned', text: '3 steps left' })

      expect(state.flattened().at(-1)).toEqual({ kind: 'warning', text: '3 steps left' })
    })

    it('keeps the phase when a warning is reported, since the turn is still running', () => {
      const state = PanelReducer.reduce(thinking, { type: 'warned', text: '3 steps left' })

      expect(state.phase).toBe('thinking')
    })
  })

  // Only a tool's move reaches the reducer. The user's own is dropped before
  // the dispatch, since the turn's target says what the removed entry used to.
  describe('when a tool moves the turn to another note', () => {
    it('names the new note on the open turn', () => {
      const state = PanelReducer.reduce(thinking, {
        type: 'targetMoved',
        path: 'Lists/shopping.md',
      })

      expect(state.entries.at(-1)).toMatchObject({
        kind: 'turn',
        target: 'Lists/shopping.md',
      })
    })

    it('leaves the open turn holding only what it produced', () => {
      const state = PanelReducer.reduce(thinking, {
        type: 'targetMoved',
        path: 'Lists/shopping.md',
      })

      expect(state.entries.at(-1)).toMatchObject({
        kind: 'turn',
        entries: [{ kind: 'user', text: 'do it' }],
      })
    })
  })
})
