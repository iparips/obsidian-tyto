import { beforeEach, describe, expect, it } from 'vitest'
import { INITIAL_PANEL_STATE, PanelState } from '../../models/panel-state'
import { PanelReducer } from '../panel-reducer'
import { aProgressLine } from '../../../testUtils/panel-entries'

const TARGET = 'Lists/todo.md'

describe('PanelReducer, progress actions', () => {
  let thinking: PanelState

  beforeEach(() => {
    thinking = PanelReducer.reduce(INITIAL_PANEL_STATE, {
      type: 'transcript',
      text: 'do it',
      target: TARGET,
    })
  })

  describe('when the turn publishes progress lines', () => {
    it('adds a progress entry when the first line is published', () => {
      const state = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk — 3 matches'),
      })

      expect(state.flattened().at(-1)).toEqual({
        kind: 'progress',
        lines: [
          {
            label: 'Searched',
            detail: 'milk — 3 matches',
            refused: false,
            note: null,
            wroteDirect: false,
          },
        ],
      })
    })

    // Stored rather than compared here: the comparison against the turn's
    // target is the view's, so a restored session shows what it showed.
    it('keeps the note a line acted on', () => {
      const state = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Read', '', { note: 'Lists/todo.md' }),
      })

      expect(state.flattened().at(-1)).toEqual({
        kind: 'progress',
        lines: [
          { label: 'Read', detail: '', refused: false, note: 'Lists/todo.md', wroteDirect: false },
        ],
      })
    })

    it('appends to the open entry when a second line is published', () => {
      const first = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk — 3 matches'),
      })

      const state = PanelReducer.reduce(first, {
        type: 'progressLine',
        ...aProgressLine('Read', 'Lists/todo.md'),
      })

      expect(state.flattened().at(-1)).toMatchObject({
        lines: [{ label: 'Searched' }, { label: 'Read' }],
      })
    })

    it('gains one entry rather than one per step, so the list stays short', () => {
      const first = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk — 3 matches'),
      })

      const state = PanelReducer.reduce(first, {
        type: 'progressLine',
        ...aProgressLine('Read', 'Lists/todo.md'),
      })

      expect(state.flattened().filter((entry) => entry.kind === 'progress')).toHaveLength(1)
    })

    it('keeps one entry when another entry came between the steps', () => {
      const first = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk — 3 matches'),
      })
      const interrupted = PanelReducer.reduce(first, {
        type: 'answer',
        text: 'an answer',
        sources: [],
      })

      const state = PanelReducer.reduce(interrupted, {
        type: 'progressLine',
        ...aProgressLine('Read', 'Lists/todo.md'),
      })

      expect(state.flattened().filter((entry) => entry.kind === 'progress')).toHaveLength(1)
    })

    it('appends to the entry that an interleaved entry displaced', () => {
      const first = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk — 3 matches'),
      })
      const interrupted = PanelReducer.reduce(first, {
        type: 'answer',
        text: 'an answer',
        sources: [],
      })

      const state = PanelReducer.reduce(interrupted, {
        type: 'progressLine',
        ...aProgressLine('Read', 'Lists/todo.md'),
      })

      expect(state.flattened().find((entry) => entry.kind === 'progress')).toMatchObject({
        lines: [{ label: 'Searched' }, { label: 'Read' }],
      })
    })

    it('starts a fresh entry for the next turn, so one turn is one list', () => {
      const first = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk — 3 matches'),
      })
      const nextTurn = PanelReducer.reduce(first, {
        type: 'transcript',
        text: 'do more',
        target: TARGET,
      })

      const state = PanelReducer.reduce(nextTurn, {
        type: 'progressLine',
        ...aProgressLine('Read', 'Lists/todo.md'),
      })

      expect(state.flattened().filter((entry) => entry.kind === 'progress')).toHaveLength(2)
    })

    it('keeps the phase when a step is taken, since the turn is still running', () => {
      const state = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk — 3 matches'),
      })

      expect(state.phase).toBe('thinking')
    })

    it('carries the refused flag when a call was refused', () => {
      const state = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Refused', 'cap reached', { refused: true }),
      })

      expect(state.flattened().at(-1)).toMatchObject({ lines: [{ refused: true }] })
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

  describe('when a turn publishes a progress line', () => {
    it('joins the open turn rather than sitting beside it', () => {
      const state = PanelReducer.reduce(thinking, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk'),
      })

      expect(state.entries).toHaveLength(1)
      expect(state.entries.at(-1)).toMatchObject({
        kind: 'turn',
        entries: [
          { kind: 'user', text: 'do it' },
          { kind: 'progress', lines: [{ label: 'Searched' }] },
        ],
      })
    })
  })

  // The defect archived spec 33 fixed by offsetting counters: a step after a
  // restore joined the turn above the restore marker. A container fixes it by
  // construction, since the step joins the turn that is open.
  describe('when a restored session publishes a progress line', () => {
    const restored = (): PanelState =>
      new PanelState('idle', [
        { kind: 'turn', target: TARGET, entries: [{ kind: 'user', text: 'an older turn' }] },
        { kind: 'restored', text: 'Session restored from 2026-09-11 14:32 AEST.' },
      ])

    it('joins the line to the new turn rather than the one above the restore marker', () => {
      const spoke = PanelReducer.reduce(restored(), {
        type: 'transcript',
        text: 'do it now',
        target: TARGET,
      })

      const state = PanelReducer.reduce(spoke, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk'),
      })

      expect(state.entries.at(-1)).toMatchObject({
        entries: [
          { kind: 'user', text: 'do it now' },
          { kind: 'progress', lines: [{ label: 'Searched' }] },
        ],
      })
    })

    it('leaves the restored turn holding what it held', () => {
      const spoke = PanelReducer.reduce(restored(), {
        type: 'transcript',
        text: 'do it now',
        target: TARGET,
      })

      const state = PanelReducer.reduce(spoke, {
        type: 'progressLine',
        ...aProgressLine('Searched', 'milk'),
      })

      expect(state.entries.at(0)).toMatchObject({
        entries: [{ kind: 'user', text: 'an older turn' }],
      })
    })
  })
})
