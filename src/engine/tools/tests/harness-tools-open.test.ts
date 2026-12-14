import { beforeEach, describe, expect, it } from 'vitest'
import { HarnessToolsService } from '../harness-tools-service'
import { HarnessToolOutcome, TurnState } from '../outcomes/harness-tool-outcome'
import { HarnessToolOutcomeKind } from '../outcomes/harness-tool-outcome-kind'
import { MatchTally, SearchHit } from '../../../search'
import { FakeVault } from '../../../testUtils/obsidian/fake-vault'
import { aToolCall } from '../../../testUtils/builders'
import { aTurnState } from '../../../testUtils/engine/engine-builders'
import { aHarness } from '../../../testUtils/engine/harness-builder'

const TODO = 'Journal/Weekly/Week-36/todo.md'

describe('HarnessToolsService', () => {
  let vault: FakeVault
  let turn: TurnState

  beforeEach(() => {
    vault = new FakeVault().withNote(TODO, '- [ ] milk')
    turn = aTurnState()
  })

  const toolsOf = (searchEnabled = true): HarnessToolsService => aHarness({ vault, searchEnabled })

  const openNote = (path: string) => toolsOf().execute(aToolCall('open_note', { path }), turn)

  // Null unless the open was granted, so a refusal fails the assertion rather
  // than reading undefined off a result that never carried a path.
  const openedPathOf = (harnessToolOutcome: HarnessToolOutcome): string | null =>
    harnessToolOutcome.kind === HarnessToolOutcomeKind.OpenNote
      ? harnessToolOutcome.openNoteAtPath
      : null

  // A glob rather than a search: this helper exists to put a path in PathsReturnedByVaultRepository
  // so open_note will accept it, and a glob does that as well as a search did.
  const findsTodo = () =>
    toolsOf().execute(aToolCall('glob_notes', { pattern: 'Journal/Weekly/Week-36/*.md' }), turn)

  describe('when a glob has offered the path', () => {
    beforeEach(async () => {
      await findsTodo()
    })

    it('yields the path to open when every guard passes', async () => {
      const harnessToolOutcome = await openNote(TODO)

      expect(openedPathOf(harnessToolOutcome)).toBe(TODO)
    })

    it('tells the model the note opened when every guard passes', async () => {
      const harnessToolOutcome = await openNote(TODO)

      expect(harnessToolOutcome.result).toBe(`opened ${TODO}`)
    })

    it('refuses the open when no note exists at the path', async () => {
      turn.pathsReturnedByVault.record([new SearchHit('Gone/away.md', new MatchTally(1), '')])

      const harnessToolOutcome = await openNote('Gone/away.md')

      expect(harnessToolOutcome.result).toBe('no note at Gone/away.md')
    })

    it('offers no path when no note exists at the path', async () => {
      turn.pathsReturnedByVault.record([new SearchHit('Gone/away.md', new MatchTally(1), '')])

      const harnessToolOutcome = await openNote('Gone/away.md')

      expect(openedPathOf(harnessToolOutcome)).toBeNull()
    })
  })

  describe('when no search has offered the path', () => {
    it('refuses the open when the path was never returned by a search', async () => {
      const harnessToolOutcome = await openNote(TODO)

      expect(harnessToolOutcome.result).toBe(
        `${TODO} was not returned by a search this session; search for it before opening it`,
      )
    })

    it('offers no path when the path was never returned by a search', async () => {
      const harnessToolOutcome = await openNote(TODO)

      expect(openedPathOf(harnessToolOutcome)).toBeNull()
    })
  })

  describe('when the open budget is spent', () => {
    beforeEach(async () => {
      await findsTodo()
      await openNote(TODO)
      // The dispatcher spends the cap once an open is granted; at this level
      // nothing has granted one, so the test states what a granted open left.
      turn.notesOpenedCounter.takeOpen(TODO)
    })

    it('refuses a second note when the cap is reached, naming it', async () => {
      turn.pathsReturnedByVault.recordPaths(['Journal/Weekly/Week-36/other.md'])

      const harnessToolOutcome = await openNote('Journal/Weekly/Week-36/other.md')

      expect(harnessToolOutcome.result).toBe(
        'this turn has already opened 1 note; edit that note rather than opening another',
      )
    })

    // A command can move the target off the approved note without the model
    // choosing to, so returning to it must not cost a second open.
    it('reopens the same note when the cap is reached, since it is not a second note', async () => {
      const harnessToolOutcome = await openNote(TODO)

      expect(openedPathOf(harnessToolOutcome)).toBe(TODO)
    })

    // The seen-path check comes first now, so a path the model never found is
    // told that rather than being blamed on the cap.
    it('reports the unseen path rather than the cap when the path was never offered', async () => {
      const harnessToolOutcome = await openNote('Never/searched.md')

      expect(harnessToolOutcome.result).toBe(
        'Never/searched.md was not returned by a search this session; search for it before opening it',
      )
    })
  })

  describe('when search is disabled', () => {
    it('omits open_note from the schemas when search is disabled', () => {
      expect(
        toolsOf(false)
          .getToolCallSchemas()
          .map((schema) => schema.name),
      ).not.toContain('open_note')
    })

    it('refuses the open when search is disabled', async () => {
      const harnessToolOutcome = await toolsOf(false).execute(
        aToolCall('open_note', { path: TODO }),
        turn,
      )

      expect(harnessToolOutcome.result).toBe('searching the vault is turned off in settings')
    })
  })

  describe('when a search returns hits', () => {
    it('records the paths of a search when hits come back', async () => {
      await findsTodo()

      expect(turn.pathsReturnedByVault.includes(TODO)).toBe(true)
    })
  })
})
