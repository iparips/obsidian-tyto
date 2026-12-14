import { beforeEach, describe, expect, it } from 'vitest'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { HarnessToolOutcome, TurnState } from '../tools/outcomes/harness-tool-outcome'
import { HarnessToolOutcomeKind } from '../tools/outcomes/harness-tool-outcome-kind'
import { ChoiceRequest } from '../waiting/choice-request'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { aToolCall } from '../../testUtils/builders'
import { aTurnState } from '../../testUtils/engine/engine-builders'
import { aHarness } from '../../testUtils/engine/harness-builder'

const TODO = 'Journal/Weekly/Week-36/todo.md'
const SHOPPING = 'Lists/shopping.md'
const INVENTED = 'Lists/invented.md'

describe('HarnessToolsService', () => {
  let vault: FakeVault
  let turn: TurnState

  beforeEach(() => {
    vault = new FakeVault().withNote(TODO, '- [ ] milk').withNote(SHOPPING, '- [ ] bread')
    turn = aTurnState()
  })

  const toolsOf = (searchEnabled = true, choiceOffered = true): HarnessToolsService =>
    aHarness({ vault, searchEnabled, choiceOffered })

  const chooseNote = (paths: readonly string[]) =>
    toolsOf().execute(aToolCall('choose_note', { paths, purpose: 'add an item' }), turn)

  // Narrows the union, so an assertion reads the request without a cast and a
  // result of the wrong kind fails as a missing shortlist rather than undefined.
  const shortlistOf = (harnessToolOutcome: HarnessToolOutcome): ChoiceRequest | null =>
    harnessToolOutcome.kind === HarnessToolOutcomeKind.Choice
      ? harnessToolOutcome.presentChoiceToUser
      : null

  describe('when a search has returned every candidate', () => {
    beforeEach(() => {
      turn.pathsReturnedByVault.recordPaths([TODO, SHOPPING])
    })

    it('runs a choice when choose_note is called', async () => {
      const harnessToolOutcome = await chooseNote([TODO, SHOPPING])

      expect(shortlistOf(harnessToolOutcome)?.candidates).toEqual([TODO, SHOPPING])
    })

    it('carries the purpose to the panel, so the user reads what they are agreeing to', async () => {
      const harnessToolOutcome = await chooseNote([TODO])

      expect(shortlistOf(harnessToolOutcome)?.purpose).toBe('add an item')
    })

    it('reports the choice as a step, naming how many notes were offered', async () => {
      const harnessToolOutcome = await chooseNote([TODO, SHOPPING])

      expect(harnessToolOutcome.publishStepSummary).toMatchObject({
        label: 'Offered',
        detail: '2 notes to choose from',
      })
    })

    it('offers a shortlist of one, since one candidate is still the user to confirm', async () => {
      const harnessToolOutcome = await chooseNote([TODO])

      expect(shortlistOf(harnessToolOutcome)?.candidates).toEqual([TODO])
    })
  })

  describe('when a candidate was never returned by a search', () => {
    beforeEach(() => {
      turn.pathsReturnedByVault.recordPaths([TODO])
    })

    it('offers only the candidates a search returned, so an invented path is dropped', async () => {
      const harnessToolOutcome = await chooseNote([TODO, INVENTED])

      expect(shortlistOf(harnessToolOutcome)?.candidates).toEqual([TODO])
    })

    it('applies the cap after the filter, so a dropped path does not push a shortlist over it', async () => {
      turn.pathsReturnedByVault.recordPaths(EIGHT)

      const harnessToolOutcome = await chooseNote([...EIGHT, INVENTED])

      expect(shortlistOf(harnessToolOutcome)?.candidates).toHaveLength(8)
    })
  })

  describe('when no candidate was returned by a search', () => {
    it('refuses the call when no candidate was returned by a search, naming them', async () => {
      const harnessToolOutcome = await chooseNote([INVENTED, SHOPPING])

      expect(harnessToolOutcome.result).toBe(
        `no search returned ${INVENTED}, ${SHOPPING}; search before offering them`,
      )
    })

    it('offers nothing when no candidate was returned by a search', async () => {
      const harnessToolOutcome = await chooseNote([INVENTED])

      expect(shortlistOf(harnessToolOutcome)).toBeNull()
    })
  })

  describe('when the paths list is empty', () => {
    it('refuses the call when the paths list is empty', async () => {
      const harnessToolOutcome = await chooseNote([])

      expect(harnessToolOutcome.result).toBe('offer at least one path a search returned')
    })

    it('offers nothing when the paths list is empty', async () => {
      const harnessToolOutcome = await chooseNote([])

      expect(shortlistOf(harnessToolOutcome)).toBeNull()
    })
  })

  describe('when more notes are offered than the cap', () => {
    beforeEach(() => {
      turn.pathsReturnedByVault.recordPaths(NINE)
    })

    it('refuses the call when more notes are offered than the cap, naming the cap', async () => {
      const harnessToolOutcome = await chooseNote(NINE)

      expect(harnessToolOutcome.result).toBe('offer at most 8 notes; narrow your search first')
    })

    it('offers nothing rather than truncating when the cap is exceeded', async () => {
      const harnessToolOutcome = await chooseNote(NINE)

      expect(shortlistOf(harnessToolOutcome)).toBeNull()
    })
  })

  describe('when search is disabled', () => {
    it('omits choose_note from the schemas when search is disabled', () => {
      expect(namesOf(toolsOf(false).getToolCallSchemas())).not.toContain('choose_note')
    })

    it('refuses the call when search is disabled', async () => {
      turn.pathsReturnedByVault.recordPaths([TODO])

      const harnessToolOutcome = await toolsOf(false).execute(
        aToolCall('choose_note', { paths: [TODO], purpose: 'add an item' }),
        turn,
      )

      expect(harnessToolOutcome.result).toBe('searching the vault is turned off in settings')
    })
  })

  // Both open modes ask about several candidates, so both are offered the tool
  // that asks. What the parameter carries now is the search gate alone (NFR4).
  describe('when the choosing tool is withheld', () => {
    it('omits choose_note from the schemas when it is withheld', () => {
      expect(namesOf(toolsOf(true, false).getToolCallSchemas())).not.toContain('choose_note')
    })

    it('offers open_note beside it, since choosing and opening are separate calls', () => {
      expect(namesOf(toolsOf().getToolCallSchemas())).toContain('open_note')
    })

    it('offers choose_note when the vault asks which note', () => {
      expect(namesOf(toolsOf().getToolCallSchemas())).toContain('choose_note')
    })
  })
})

const EIGHT = Array.from({ length: 8 }, (_, index) => `Journal/note-${index}.md`)
const NINE = Array.from({ length: 9 }, (_, index) => `Journal/note-${index}.md`)

const namesOf = (schemas: { name: string }[]) => schemas.map((schema) => schema.name)
