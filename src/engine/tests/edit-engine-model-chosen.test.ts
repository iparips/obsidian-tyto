import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NoteOpener } from '../note-binding/note-opener'
import { Outcomes } from '../../shared/models/outcome'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import {
  addsItem,
  findsTodo,
  ModelChosenEngineFixture,
  offersTodo,
  opensTodo,
  SHOPPING,
  TODO,
} from '../../testUtils/engine/model-chosen-engine-fixture'

describe('EditEngine', () => {
  let f: ModelChosenEngineFixture

  beforeEach(() => {
    vi.clearAllMocks()
    f = new ModelChosenEngineFixture()
  })

  const addsLineToStart = () =>
    aToolTurn(aToolCall('insert_at', { location: 'note_start', content: 'A new line.\n' }))

  describe('when the user picks the note offered', () => {
    it('opens the note the user picked and edits it, end to end', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem())

      await f.engineOf(f.picking(TODO)).processUtterance('add toilet paper to my todo')

      expect(f.todoEditor.content).toBe('# Todo\n\n- [ ] milk\n- [ ] toilet paper\n')
    })

    it('moves the target note when the user picks it', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('open my todo')

      expect(f.sessions.targetNote()).toBe(TODO)
    })

    it('publishes the retarget when the user picks it, so the header follows', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('open my todo')

      expect(f.retargets).toEqual([TODO])
    })

    it('offers the note it found when a shortlist is offered', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('open my todo')

      expect(f.asked).toEqual([TODO])
    })

    it('tells the model which path was chosen when the user picks one', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('open my todo')

      expect(f.toolResultsOf(2).at(-1)).toMatchObject({
        content: `the user chose ${TODO}; open it with open_note`,
      })
    })

    it('asks once across a two-step instruction, so the edit after the open does not ask again', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem())

      await f.engineOf(f.picking(TODO)).processUtterance('open my todo and add visit doctor')

      expect(f.asked).toEqual([TODO])
    })

    // A command can move the target off the chosen note without the model
    // choosing to, so returning to it must cost no second question.
    it('reopens a note already chosen without asking again', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), opensTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('open my todo')

      expect(f.asked).toEqual([TODO])
    })
  })

  // The bug this covers: open_note only retargeted, and retargeting resolves
  // against an editor. A note the user never had on screen had none, so the
  // model was told it "is not open for editing" and the turn stopped.
  // The session already sits on the note, but the running turn does not, so the
  // open still moves the turn (D4).
  describe('when the user moved to the chosen note mid-turn', () => {
    it('publishes a turn move to it when the model opens it', async () => {
      const engine = f.engineOf(f.picking(TODO))
      f.respondsWith(findsTodo(), offersTodo())
      f.completeFn.mockImplementationOnce(() => {
        engine.followActiveNote(TODO)
        return Promise.resolve(Outcomes.success(opensTodo()))
      })
      f.completeFn.mockResolvedValue(Outcomes.success(aTextTurn('done')))

      await engine.processUtterance('open my todo')

      expect(f.retargets).toEqual([TODO])
    })
  })

  describe('when the chosen note is not already open in an editor', () => {
    let closedLocator: FakeNoteLocator

    beforeEach(() => {
      closedLocator = new FakeNoteLocator()
        .withOpenNote('note.md', f.editor)
        .withClosedNote(TODO, f.todoEditor)
      f.noteLocator = closedLocator
    })

    const openerFor = () =>
      ({ open: (path: string) => Promise.resolve(closedLocator.opens(path)) }) as NoteOpener

    it('opens a chosen note that no editor is showing, so the edit can land', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem())

      await f.engineOf(f.picking(TODO), '', openerFor()).processUtterance('add toilet paper')

      expect(f.todoEditor.content).toBe('# Todo\n\n- [ ] milk\n- [ ] toilet paper\n')
    })

    it('tells the model the note opened rather than that it is not editable', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf(f.picking(TODO), '', openerFor()).processUtterance('add toilet paper')

      expect(f.toolResultsOf(3).at(-1)).toMatchObject({ content: `opened ${TODO}` })
    })

    // Even with no opener, so the note gains no editor at all: it is still the
    // turn's target and the write goes through the vault (D5). The panel is
    // what tells the user undo is not available.
    it('reports the note opened when nothing can open it', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('add toilet paper')

      expect(f.toolResultsOf(3).at(-1)).toMatchObject({ content: `opened ${TODO}` })
    })
  })

  // The reported failure: the model globbed, was refused an unchosen open,
  // called choose_note, then edited without ever opening. Choosing moves no
  // binding, so the edit lands on the note the turn inherited, which is the
  // note the user still has in front of them. The step names it.
  describe('when the model edits without opening what it chose', () => {
    const offersStart = () =>
      aToolTurn(aToolCall('choose_note', { paths: ['note.md'], purpose: 'add a line' }))

    it('edits the note the turn started on after a search, since the target has not moved', async () => {
      f.respondsWith(findsTodo(), offersStart(), addsLineToStart())

      await f.engineOf(f.picking('note.md')).processUtterance('find the todo and add an item')

      expect(f.editor.content).toBe('A new line.\n# Budget\n\nbody')
    })

    it('edits the note the model opened after a choice, since the open moved the target', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem())

      await f.engineOf(f.picking(TODO)).processUtterance('find the todo and add an item')

      expect(f.todoEditor.content).toBe('# Todo\n\n- [ ] milk\n- [ ] toilet paper\n')
    })
  })

  // A step reads its note once, so a second open_note inside that step leaves
  // every following call anchored to a note the model was never shown.
  describe('when a step opens two notes at once', () => {
    beforeEach(() => {
      f.noteLocator.withOpenNote(SHOPPING, f.shoppingEditor)
    })

    // Each choice offers one path, which auto mode resolves without asking, so
    // both notes are chosen by the time the batch of opens runs.
    const choosesBoth = () =>
      aToolTurn(
        aToolCall('choose_note', { paths: [TODO], purpose: 'add an item' }),
        aToolCall('choose_note', { paths: [SHOPPING], purpose: 'add an item' }),
      )

    const opensBoth = () =>
      aToolTurn(aToolCall('open_note', { path: TODO }), aToolCall('open_note', { path: SHOPPING }))

    const findsBoth = () =>
      aToolTurn(aToolCall('glob_notes', { pattern: 'Journal/Weekly/Week-36/*.md' }))

    it('leaves the target on the note the first open moved it to', async () => {
      f.respondsWith(findsBoth(), choosesBoth(), opensBoth())

      await f.engineOf().processUtterance('open my todo and my shopping list')

      expect(f.sessions.targetNote()).toBe(TODO)
    })

    it('refuses the second open, so the target does not move twice', async () => {
      f.respondsWith(findsBoth(), choosesBoth(), opensBoth())

      await f.engineOf().processUtterance('open my todo and my shopping list')

      expect(f.toolResultsOf(3).at(-1)?.content).toContain('One note per step')
    })

    it('publishes the first move alone', async () => {
      f.respondsWith(findsBoth(), choosesBoth(), opensBoth())

      await f.engineOf().processUtterance('open my todo and my shopping list')

      expect(f.retargets).toEqual([TODO])
    })
  })

  // Plain dictation moves nothing, so the note the user is looking at is still
  // the target when the edit lands.
  describe('when the turn only edits the note it started on', () => {
    it('edits the inherited note when no search has run', async () => {
      f.respondsWith(addsLineToStart())

      await f.engineOf().processUtterance('add a line at the top')

      expect(f.editor.content).toBe('A new line.\n# Budget\n\nbody')
    })
  })
})
