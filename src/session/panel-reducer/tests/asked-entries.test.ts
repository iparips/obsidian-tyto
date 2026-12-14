import { beforeEach, describe, expect, it } from 'vitest'
import { INITIAL_PANEL_STATE, PanelState } from '../../models/panel-state'
import { PanelReducer } from '../panel-reducer'
import { PanelAction } from '../../models/panel-action'

const TARGET = 'Lists/todo.md'

// The action the engine's choice sends, so a test states which notes were
// offered rather than repeating the shape at each case.
const offering = (
  candidates = ['Lists/todo.md', 'Lists/shopping.md'],
  purpose = 'add toilet paper',
): PanelAction => ({ type: 'choiceRequested', candidates, purpose })

describe('PanelReducer, asking actions', () => {
  let thinking: PanelState

  beforeEach(() => {
    thinking = PanelReducer.reduce(INITIAL_PANEL_STATE, {
      type: 'transcript',
      text: 'do it',
      target: TARGET,
    })
  })

  describe('when a shortlist is offered', () => {
    it('enters the choosing phase when a shortlist is offered', () => {
      const state = PanelReducer.reduce(thinking, offering())

      expect(state.phase).toBe('choosing')
    })

    it('renders a choice entry when a shortlist is offered', () => {
      const state = PanelReducer.reduce(thinking, offering())

      expect(state.flattened().at(-1)).toMatchObject({ kind: 'choice', pending: true })
    })

    it('holds every candidate in the entry when a shortlist is offered', () => {
      const state = PanelReducer.reduce(thinking, offering())

      expect(state.flattened().at(-1)).toMatchObject({
        candidates: ['Lists/todo.md', 'Lists/shopping.md'],
      })
    })

    it('holds the purpose in the entry, so the user reads what they are agreeing to', () => {
      const state = PanelReducer.reduce(thinking, offering())

      expect(state.flattened().at(-1)).toMatchObject({ text: 'add toilet paper' })
    })
  })

  describe('when the choice is answered', () => {
    let choosing: PanelState

    beforeEach(() => {
      choosing = PanelReducer.reduce(thinking, offering())
    })

    it('names the picked note when the choice is answered', () => {
      const state = PanelReducer.reduce(choosing, {
        type: 'choiceAnswered',
        chosen: 'Lists/todo.md',
      })

      expect(state.flattened().at(-1)).toEqual({
        kind: 'choice',
        candidates: ['Lists/todo.md', 'Lists/shopping.md'],
        pending: false,
        text: 'Chose Lists/todo.md',
      })
    })

    it('says the shortlist was declined when the user declines', () => {
      const state = PanelReducer.reduce(choosing, { type: 'choiceAnswered', chosen: null })

      expect(state.flattened().at(-1)).toEqual({
        kind: 'choice',
        candidates: ['Lists/todo.md', 'Lists/shopping.md'],
        pending: false,
        text: 'Declined every note offered',
      })
    })

    it('returns to the thinking phase when answered, so the turn reads as still running', () => {
      const state = PanelReducer.reduce(choosing, {
        type: 'choiceAnswered',
        chosen: 'Lists/todo.md',
      })

      expect(state.phase).toBe('thinking')
    })

    it('leaves a settled choice entry alone when a second choice is answered', () => {
      const settled = PanelReducer.reduce(choosing, {
        type: 'choiceAnswered',
        chosen: 'Lists/todo.md',
      })

      const state = PanelReducer.reduce(settled, { type: 'choiceAnswered', chosen: null })

      expect(state.flattened().at(-1)).toMatchObject({ text: 'Chose Lists/todo.md' })
    })
  })

  // The third outcome: neither picked nor declined. A turn that ends with a
  // live shortlist must leave no rows behind, and must not record a decline the
  // user never made.
  describe('when the turn ends with a shortlist unanswered', () => {
    let choosing: PanelState

    beforeEach(() => {
      choosing = PanelReducer.reduce(thinking, offering())
    })

    it('settles a pending choice when the turn ends, so no live list outlives its turn', () => {
      const state = PanelReducer.reduce(choosing, { type: 'summary', text: 'done' })

      expect(state.flattened().at(-2)).toMatchObject({ pending: false })
    })

    it('says the turn ended rather than that the user declined, when a turn ends unanswered', () => {
      const state = PanelReducer.reduce(choosing, { type: 'summary', text: 'done' })

      expect(state.flattened().at(-2)).toMatchObject({
        text: 'The turn ended before you picked a note',
      })
    })

    it('settles a pending choice when the turn ends on its answer', () => {
      const state = PanelReducer.reduce(choosing, { type: 'turnAnswered' })

      expect(state.flattened().at(-1)).toMatchObject({ kind: 'choice', pending: false })
    })

    it('settles a pending choice when the turn is cancelled', () => {
      const state = PanelReducer.reduce(choosing, { type: 'turnCancelled', notesWritten: [] })

      expect(state.flattened().at(-2)).toMatchObject({ pending: false })
    })

    it('settles a pending choice when the turn fails', () => {
      const state = PanelReducer.reduce(choosing, {
        type: 'failed',
        step: 'apply',
        message: 'broke',
      })

      expect(state.flattened().at(-2)).toMatchObject({ pending: false })
    })
  })

  describe('when a question is asked', () => {
    const asking = () =>
      PanelReducer.reduce(thinking, {
        type: 'questionAsked',
        text: 'Which shopping list?',
        suggestions: ['Lists/a.md', 'Lists/b.md'],
      })

    it('moves to the asking phase when a question is requested', () => {
      expect(asking().phase).toBe('asking')
    })

    it('renders a question entry carrying its suggestions', () => {
      expect(asking().flattened().at(-1)).toEqual({
        kind: 'question',
        pending: true,
        suggestions: ['Lists/a.md', 'Lists/b.md'],
        text: 'Which shopping list?',
      })
    })

    it('returns to the thinking phase when the question is answered', () => {
      const state = PanelReducer.reduce(asking(), { type: 'questionAnswered' })

      expect(state.phase).toBe('thinking')
    })

    it('keeps the question text when it is answered', () => {
      const state = PanelReducer.reduce(asking(), { type: 'questionAnswered' })

      expect(state.flattened().at(-1)).toMatchObject({ text: 'Which shopping list?' })
    })

    it('settles the question when it is answered, so its suggestions stop offering', () => {
      const state = PanelReducer.reduce(asking(), { type: 'questionAnswered' })

      expect(state.flattened().at(-1)).toMatchObject({ pending: false })
    })
  })

  describe('when a turn ends with a question unanswered', () => {
    let asking: PanelState

    beforeEach(() => {
      asking = PanelReducer.reduce(thinking, {
        type: 'questionAsked',
        text: 'Which shopping list?',
        suggestions: ['Lists/a.md'],
      })
    })

    it('keeps the question text when the turn ends unanswered', () => {
      const state = PanelReducer.reduce(asking, { type: 'summary', text: 'stopped' })

      expect(state.flattened().at(-2)).toMatchObject({ text: 'Which shopping list?' })
    })

    it('drops the question buttons when the turn ends unanswered', () => {
      const state = PanelReducer.reduce(asking, { type: 'summary', text: 'stopped' })

      expect(state.flattened().at(-2)).toMatchObject({ pending: false })
    })

    it('drops the question buttons when the turn fails unanswered', () => {
      const state = PanelReducer.reduce(asking, {
        type: 'failed',
        step: 'chat',
        message: 'it broke',
      })

      expect(state.flattened().at(-2)).toMatchObject({ pending: false })
    })

    it('drops the question buttons when the turn is cancelled unanswered', () => {
      const state = PanelReducer.reduce(asking, { type: 'turnCancelled', notesWritten: [] })

      expect(state.flattened().at(-2)).toMatchObject({ pending: false })
    })
  })
})
