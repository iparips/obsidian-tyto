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
