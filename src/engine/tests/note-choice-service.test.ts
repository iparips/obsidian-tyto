import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NoteChoiceService } from '../waiting/note-choice-service'
import { ChoiceRequest } from '../waiting/choice-request'
import { NotesChosenByUserRepository } from '../turn/repositories/notes-chosen-by-user-repository'
import { TurnCancellationController } from '../turn/turn-cancellation-controller'

const TODO = 'Journal/Weekly/Week-36/todo.md'
const SHOPPING = 'Lists/shopping.md'
const BOTH = [TODO, SHOPPING]
const offering = (candidates: readonly string[] = BOTH) =>
  new ChoiceRequest(candidates, 'add an item')

describe('NoteChoiceService', () => {
  let offered: (readonly string[])[]

  beforeEach(() => {
    vi.clearAllMocks()
    offered = []
  })

  // Picks the named path when it is offered, so a test states which note the
  // user pointed at rather than wiring a choice per case.
  const picking = (pick: string | null) => (request: ChoiceRequest) => {
    offered = [...offered, request.candidates]
    return Promise.resolve(request.candidates.includes(pick ?? '') ? pick : null)
  }

  describe('when the user picks a candidate', () => {
    let choice: NoteChoiceService

    beforeEach(() => {
      choice = NoteChoiceService.of(picking(TODO))
    })

    it('returns the path the user picked when they pick one', async () => {
      expect(await choice.choose(offering())).toBe(TODO)
    })

    it('names every candidate in the question when a shortlist is offered', async () => {
      await choice.choose(offering())

      expect(offered).toEqual([BOTH])
    })

    it('holds a path the user picked, so a later open needs no question', async () => {
      await choice.choose(offering())

      expect(choice.holds(TODO)).toBe(true)
    })

    it('holds no path never offered, so one pick does not license another note', async () => {
      await choice.choose(offering())

      expect(choice.holds('Lists/other.md')).toBe(false)
    })

    it('asks again for a second, different note, so one pick is about one note', async () => {
      await choice.choose(offering())

      await choice.choose(offering(['Lists/other.md']))

      expect(offered).toEqual([BOTH, ['Lists/other.md']])
    })

    it('asks once for a note already picked this turn', async () => {
      await choice.choose(offering())

      expect(choice.holds(TODO)).toBe(true)
    })
  })

  describe('when the user declines every candidate', () => {
    let choice: NoteChoiceService

    beforeEach(() => {
      choice = NoteChoiceService.of(picking(null))
    })

    it('returns null when the user declines every candidate', async () => {
      expect(await choice.choose(offering())).toBeNull()
    })

    it('holds no path when the user declined, so nothing opens on a decline', async () => {
      await choice.choose(offering())

      expect(choice.holds(TODO)).toBe(false)
    })
  })

  describe('when the panel answers with a path never offered', () => {
    it('declines a path outside the shortlist, so a pick licenses only a candidate', async () => {
      const choice = NoteChoiceService.of(() => Promise.resolve('Lists/invented.md'))

      expect(await choice.choose(offering())).toBeNull()
    })

    it('holds a path outside the shortlist nowhere, so nothing opens on it', async () => {
      const choice = NoteChoiceService.of(() => Promise.resolve('Lists/invented.md'))

      await choice.choose(offering())

      expect(choice.holds('Lists/invented.md')).toBe(false)
    })
  })

  // Auto mode. One candidate is a translation of what the search found; several
  // are a choice, and taking the first of them was the guess this removes.
  describe('when the mode opens a single match', () => {
    const autoPicking = (pick: string | null) => NoteChoiceService.singleMatch(picking(pick))

    it('returns the only candidate when the search found exactly one', async () => {
      expect(await autoPicking(null).choose(offering([TODO]))).toBe(TODO)
    })

    it('asks nobody when the search found exactly one', async () => {
      await autoPicking(null).choose(offering([TODO]))

      expect(offered).toEqual([])
    })

    it('holds the candidate it resolved, so open_note accepts it', async () => {
      const choice = autoPicking(null)

      await choice.choose(offering([TODO]))

      expect(choice.holds(TODO)).toBe(true)
    })

    it('asks the user when the search found several', async () => {
      await autoPicking(TODO).choose(offering())

      expect(offered).toEqual([BOTH])
    })

    it('returns the path the user picked when the search found several', async () => {
      expect(await autoPicking(TODO).choose(offering())).toBe(TODO)
    })

    it('holds no candidate the user declined, so nothing opens', async () => {
      const choice = autoPicking(null)

      await choice.choose(offering())

      expect(choice.holds(TODO)).toBe(false)
    })

    it('returns null when the user declines every candidate', async () => {
      expect(await autoPicking(null).choose(offering())).toBeNull()
    })
  })

  // The default where no panel exists to ask: every factory built without
  // askers, and every test not exercising the choice.
  describe('when nothing can be asked', () => {
    it('returns the only candidate when the search found exactly one', async () => {
      expect(await NoteChoiceService.unasked().choose(offering([TODO]))).toBe(TODO)
    })

    it('declines rather than parking when the search found several', async () => {
      expect(await NoteChoiceService.unasked().choose(offering())).toBeNull()
    })
  })

  describe('when the turn is cancelled rather than answered', () => {
    let cancellationController: TurnCancellationController
    let choice: NoteChoiceService

    beforeEach(() => {
      cancellationController = new TurnCancellationController()
      choice = NoteChoiceService.of(() => new Promise(() => undefined), cancellationController)
    })

    it('declines when the turn is cancelled rather than answered', async () => {
      const chosen = choice.choose(offering())
      cancellationController.cancel()

      expect(await chosen).toBeNull()
    })

    it('settles rather than parking the loop when the turn is cancelled', async () => {
      const chosen = choice.choose(offering())
      cancellationController.cancel()
      await chosen

      expect(choice.holds(TODO)).toBe(false)
    })
  })

  describe('when the turn supplies its own chosen notes', () => {
    it('records the pick in the turn-scoped set, so the dispatcher reads it', async () => {
      const chosen = new NotesChosenByUserRepository()

      await NoteChoiceService.of(picking(TODO), new TurnCancellationController(), chosen).choose(
        offering(),
      )

      expect(chosen.includes(TODO)).toBe(true)
    })
  })
})
