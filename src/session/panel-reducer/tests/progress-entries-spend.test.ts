import { beforeEach, describe, expect, it } from 'vitest'
import { INITIAL_PANEL_STATE, PanelState } from '../../models/panel-state'
import { PanelReducer } from '../panel-reducer'
import { aProgressLine } from '../../../testUtils/panel-entries'

const TARGET = 'Lists/todo.md'

describe('PanelReducer, progress actions, spend and wait', () => {
  let thinking: PanelState

  beforeEach(() => {
    thinking = PanelReducer.reduce(INITIAL_PANEL_STATE, {
      type: 'transcript',
      text: 'do it',
      target: TARGET,
    })
  })

  // Published each time the counter is charged, so the summary shows the total
  // climbing while the turn can still be stopped (D7).
  describe('when the turn is charged', () => {
    const aSpend = (used: number, budget = 20) => ({ type: 'turnSpent', used, budget }) as const

    it('names the spend on the open turns progress entry', () => {
      const lined = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk'),
      })

      const state = PanelReducer.reduce(lined, aSpend(1))

      expect(state.flattened().at(-1)).toMatchObject({ spend: { used: 1, budget: 20 } })
    })

    it('replaces the spend as the turn climbs, rather than appending one', () => {
      const lined = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk'),
      })
      const once = PanelReducer.reduce(lined, aSpend(1))

      const state = PanelReducer.reduce(once, aSpend(3))

      expect(state.flattened().filter((entry) => entry.kind === 'progress')).toEqual([
        expect.objectContaining({ spend: { used: 3, budget: 20 } }),
      ])
    })

    // A turn charged before it published a line did its work in one model call
    // and listed nothing, so the spend still has somewhere to show.
    it('opens a progress entry when the turn published no line', () => {
      const state = PanelReducer.reduce(thinking, aSpend(1))

      expect(state.flattened().at(-1)).toEqual({
        kind: 'progress',
        lines: [],
        spend: { used: 1, budget: 20 },
      })
    })

    it('keeps the lines the turn had already published', () => {
      const lined = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk'),
      })

      const state = PanelReducer.reduce(lined, aSpend(1))

      expect(state.flattened().at(-1)).toMatchObject({ lines: [{ label: 'Searched' }] })
    })
  })

  describe('when a provider call ends', () => {
    const aCallEnded = (durationMs: number) => ({ type: 'modelCallEnded', durationMs }) as const

    it('opens the progress entry with one call and its duration when the first call ends', () => {
      const state = PanelReducer.reduce(thinking, aCallEnded(4000))

      expect(state.flattened().at(-1)).toEqual({
        kind: 'progress',
        lines: [],
        wait: { calls: 1, waitedMs: 4000 },
      })
    })

    it('adds one call and its duration to the entry when a later call ends', () => {
      const once = PanelReducer.reduce(thinking, aCallEnded(4000))

      const state = PanelReducer.reduce(once, aCallEnded(2500))

      expect(state.flattened().at(-1)).toEqual({
        kind: 'progress',
        lines: [],
        wait: { calls: 2, waitedMs: 6500 },
      })
    })

    it('keeps the lines and the spend when a call ends after them', () => {
      const lined = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk'),
      })
      const spent = PanelReducer.reduce(lined, { type: 'turnSpent', used: 1, budget: 20 })

      const state = PanelReducer.reduce(spent, aCallEnded(4000))

      expect(state.flattened().at(-1)).toEqual({
        kind: 'progress',
        lines: [
          { label: 'Searched', detail: 'milk', refused: false, note: null, wroteDirect: false },
        ],
        spend: { used: 1, budget: 20 },
        wait: { calls: 1, waitedMs: 4000 },
      })
    })

    // A call's tools publish their lines after it ends, so a line must not
    // rebuild the entry without the wait it already holds.
    it('keeps the wait when a line is published after the call ends', () => {
      const waited = PanelReducer.reduce(thinking, aCallEnded(4000))

      const state = PanelReducer.reduce(waited, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk'),
      })

      expect(state.flattened().at(-1)).toEqual({
        kind: 'progress',
        lines: [
          { label: 'Searched', detail: 'milk', refused: false, note: null, wroteDirect: false },
        ],
        wait: { calls: 1, waitedMs: 4000 },
      })
    })
  })
})
