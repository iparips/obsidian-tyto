import { beforeEach, describe, expect, it, vi } from 'vitest'
import { aToolCall, aToolTurn } from '../../testUtils/builders'
import {
  addsItem,
  findsTodo,
  ModelChosenEngineFixture,
  offersTodo,
  opensTodo,
  TODO,
} from '../../testUtils/engine/model-chosen-engine-fixture'

describe('EditEngine', () => {
  let f: ModelChosenEngineFixture

  beforeEach(() => {
    vi.clearAllMocks()
    f = new ModelChosenEngineFixture()
  })

  describe('when the user declines every candidate', () => {
    it('leaves the target note unchanged when the user declines', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf(f.picking(null)).processUtterance('add toilet paper to my todo')

      expect(f.sessions.targetNote()).toBe('note.md')
    })

    it('writes to no note when the user declines', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem())

      await f.engineOf(f.picking(null)).processUtterance('add toilet paper to my todo')

      expect(f.todoEditor.content).toBe('# Todo\n\n- [ ] milk\n')
    })

    it('leaves the starting note untouched when the user declines', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf(f.picking(null)).processUtterance('add toilet paper to my todo')

      expect(f.editor.content).toBe('# Budget\n\nbody')
    })

    it('publishes no retarget when the user declines', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf(f.picking(null)).processUtterance('add toilet paper to my todo')

      expect(f.retargets).toEqual([])
    })

    it('tells the model to ask what they meant when the user declines every candidate', async () => {
      f.respondsWith(findsTodo(), offersTodo())

      await f.engineOf(f.picking(null)).processUtterance('add toilet paper to my todo')

      expect(f.toolResultsOf(2).at(-1)).toMatchObject({
        content:
          'the user declined every note offered; ask them what they meant rather than searching again',
      })
    })

    it('refuses the open of a note the user did not choose, naming choose_note', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf(f.picking(null)).processUtterance('add toilet paper to my todo')

      expect(f.toolResultsOf(3).at(-1)).toMatchObject({
        content: `${TODO} was not chosen by the user this turn; call choose_note with it now, then open it. Do not ask the user in prose`,
      })
      expect(f.toolResultsOf(3).at(-1)?.isRefusal()).toBe(true)
    })

    it('ends the turn with a summary when the user declines', async () => {
      f.respondsWith(findsTodo(), offersTodo())

      const result = await f.engineOf(f.picking(null)).processUtterance('add toilet paper')

      expect(result.outcome.succeeded()).toBe(true)
    })
  })

  // A turn reached for Thursday's note, had the open refused, and edited the
  // Friday note still bound from the turn before, reporting success on it.
  describe('when the model edits after an open was refused', () => {
    const editsNote = () =>
      aToolTurn(aToolCall('insert_at', { location: 'note_start', content: 'hi\n' }))

    it('leaves the note bound from the earlier turn untouched', async () => {
      f.respondsWith(findsTodo(), opensTodo(), editsNote())

      await f.engineOf(f.picking(TODO)).processUtterance('add a line to my todo')

      expect(f.editor.content).toBe('# Budget\n\nbody')
    })

    it('names the note whose open was refused rather than the one still bound', async () => {
      f.respondsWith(findsTodo(), opensTodo(), editsNote())

      await f.engineOf(f.picking(TODO)).processUtterance('add a line to my todo')

      expect(f.toolResultsOf(3).at(-1)).toMatchObject({
        content: `your open of ${TODO} was refused, so it is not the note this edit would reach; call choose_note with it, open it, then edit. Never edit the note bound from an earlier turn`,
      })
    })

    // Pinned rather than changed: refusedOpenPath is turn-scoped, so the note
    // the user has open is writable again on the next utterance. The reply is
    // what has to say so, or a user reads only that their request failed and
    // resets the session instead of repeating it.
    it('applies the edit to the open note on the utterance after the refusal', async () => {
      const engine = f.engineOf(f.picking(TODO))
      f.respondsWith(findsTodo(), opensTodo(), editsNote())
      await engine.processUtterance('add a line to my todo')
      f.completeFn.mockReset()
      f.respondsWith(editsNote())

      await engine.processUtterance('add a line here then')

      expect(f.editor.content).toBe('hi\n# Budget\n\nbody')
    })
  })

  describe('when the model opens a note it never offered', () => {
    it('refuses an open the user never chose, naming choose_note', async () => {
      f.respondsWith(findsTodo(), opensTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('add toilet paper to my todo')

      expect(f.sessions.targetNote()).toBe('note.md')
    })

    it('asks nothing when the model opens without offering', async () => {
      f.respondsWith(findsTodo(), opensTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('add toilet paper to my todo')

      expect(f.asked).toEqual([])
    })
  })

  describe('when no search returned the path', () => {
    it('offers no shortlist when the path was never returned by a search', async () => {
      f.respondsWith(offersTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('add toilet paper to my todo')

      expect(f.asked).toEqual([])
    })

    it('names the unsearched path rather than the choice when nothing was found', async () => {
      f.respondsWith(offersTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('add toilet paper to my todo')

      expect(f.toolResultsOf(1).at(-1)).toMatchObject({
        content: `no search returned ${TODO}; search before offering them`,
      })
    })

    it('refuses the open when the path was never offered by a search', async () => {
      f.respondsWith(opensTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('add toilet paper to my todo')

      expect(f.sessions.targetNote()).toBe('note.md')
    })
  })
})
