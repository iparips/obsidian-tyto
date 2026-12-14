import { beforeEach, describe, expect, it } from 'vitest'
import { HarnessToolsService } from '../harness-tools-service'
import { TurnState } from '../outcomes/harness-tool-outcome'
import { FakeVault } from '../../../testUtils/obsidian/fake-vault'
import { aToolCall } from '../../../testUtils/builders'
import { aTurnState } from '../../../testUtils/engine/engine-builders'
import { aHarness, offeredSchemasOf } from '../../../testUtils/engine/harness-builder'

const WEEK = '1 - Journal/Weekly/Week-35'
const FRIDAY = `${WEEK}/04-09-Fri.md`
const THURSDAY = `${WEEK}/03-09-Thu.md`

describe('HarnessToolsService', () => {
  let vault: FakeVault
  let turn: TurnState

  beforeEach(() => {
    vault = new FakeVault().withNote(FRIDAY, 'friday').withNote(THURSDAY, 'thursday')
    turn = aTurnState()
  })

  const toolsOf = (searchEnabled = true, skillsPathFn = () => ''): HarnessToolsService =>
    aHarness({ vault, searchEnabled, skillsPathFn })

  const glob = (pattern: string, args: Record<string, unknown> = {}) =>
    toolsOf().execute(aToolCall('glob_notes', { pattern, ...args }), turn)

  const namesOf = (tools: HarnessToolsService) =>
    offeredSchemasOf(tools).map((schema) => schema.name)

  describe('when a glob matches notes', () => {
    it('runs a glob when glob_notes is called, listing one path per line', async () => {
      const harnessToolOutcome = await glob(`${WEEK}/*.md`)

      expect(harnessToolOutcome.result).toBe(`${THURSDAY}\n${FRIDAY}`)
    })

    it('records the paths of a glob, so a following open is permitted', async () => {
      await glob(`${WEEK}/*.md`)

      expect(turn.pathsReturnedByVault.includes(FRIDAY)).toBe(true)
    })

    it("records the paths as found by this turn's search, so the turn answers from it", async () => {
      await glob(`${WEEK}/*.md`)

      expect(turn.pathsFoundBySearch.includes(FRIDAY)).toBe(true)
    })

    it('reports a glob as a step, naming the pattern and the count', async () => {
      const harnessToolOutcome = await glob(`${WEEK}/*.md`)

      expect(harnessToolOutcome.publishStepSummary?.detail).toBe(`${WEEK}/*.md — 2 notes`)
    })

    it('orders the paths as the call asked when a sort is given', async () => {
      const harnessToolOutcome = await glob(`${WEEK}/*.md`, { sort: 'path', order: 'descending' })

      expect(harnessToolOutcome.result).toBe(`${FRIDAY}\n${THURSDAY}`)
    })

    it('still orders by path when no sort is sent', async () => {
      vault.withNote(THURSDAY, 'thursday', 1).withNote(FRIDAY, 'friday', 2)

      const harnessToolOutcome = await glob(`${WEEK}/*.md`)

      expect(harnessToolOutcome.result).toBe(`${THURSDAY}\n${FRIDAY}`)
    })
  })

  describe('when a glob matches nothing', () => {
    it('says nothing matched when the pattern reaches no note', async () => {
      const harnessToolOutcome = await glob('Nowhere/*.md')

      expect(harnessToolOutcome.result).toBe('no notes match Nowhere/*.md')
    })

    it('reports the empty glob as a step rather than a refusal', async () => {
      const harnessToolOutcome = await glob('Nowhere/*.md')

      expect(harnessToolOutcome.publishStepSummary?.refused).toBe(false)
    })

    it('reads a brace list, so one call covers both notes it names', async () => {
      const harnessToolOutcome = await glob(`${WEEK}/{04-09-Fri,03-09-Thu}.md`)

      expect(harnessToolOutcome.result).toContain(FRIDAY)
      expect(harnessToolOutcome.result).toContain(THURSDAY)
    })

    it('says a character class did not close, since the bracket then matched itself', async () => {
      const harnessToolOutcome = await glob('Quotes/roof[ing/*.md')

      expect(harnessToolOutcome.result).toContain('did not close on the same folder name')
    })

    it('says nothing more when the pattern is well formed and simply misses', async () => {
      const harnessToolOutcome = await glob('Quotes/nothing[0-9].md')

      expect(harnessToolOutcome.result).toBe('no notes match Quotes/nothing[0-9].md')
    })
  })

  describe('when more notes match than the cap', () => {
    beforeEach(() => {
      Array.from({ length: 55 }).forEach((_, index) =>
        vault.withNote(`Many/note-${String(index).padStart(3, '0')}.md`, 'body'),
      )
    })

    it('says how many were found when the cap trimmed the rows', async () => {
      const harnessToolOutcome = await glob('Many/*.md')

      expect(harnessToolOutcome.result).toContain(
        'showing the first 50 of 55; narrow the pattern to see the rest',
      )
    })
  })

  describe('when the skills path is set', () => {
    const REFERENCE = 'Meta/Skills/journal/references/format.md'

    beforeEach(() => {
      vault.withNote(REFERENCE, 'format')
    })

    const globWithSkillsAt = (skillsPathFn: () => string, pattern: string) =>
      toolsOf(true, skillsPathFn).execute(aToolCall('glob_notes', { pattern }), turn)

    it('records a hit under the skills folder for the session, not for the turn', async () => {
      await globWithSkillsAt(() => 'Meta/Skills', '**/*.md')

      expect(turn.pathsReturnedByVault.includes(REFERENCE)).toBe(true)
      expect(turn.pathsFoundBySearch.includes(REFERENCE)).toBe(false)
    })

    it('records a hit elsewhere for both the session and the turn', async () => {
      await globWithSkillsAt(() => 'Meta/Skills', '**/*.md')

      expect(turn.pathsReturnedByVault.includes(FRIDAY)).toBe(true)
      expect(turn.pathsFoundBySearch.includes(FRIDAY)).toBe(true)
    })

    it('filters against the skills path as set at the glob when it changed after construction', async () => {
      let skillsPath = 'Elsewhere'
      const tools = toolsOf(true, () => skillsPath)
      skillsPath = 'Meta/Skills'

      await tools.execute(aToolCall('glob_notes', { pattern: 'Meta/**/*.md' }), turn)

      expect(turn.pathsFoundBySearch.includes(REFERENCE)).toBe(false)
    })
  })

  describe('when search is disabled', () => {
    it('omits glob_notes from the schemas when search is disabled', () => {
      expect(namesOf(toolsOf(false))).not.toContain('glob_notes')
    })

    it('refuses the glob when search is disabled', async () => {
      const harnessToolOutcome = await toolsOf(false).execute(
        aToolCall('glob_notes', { pattern: '**/*.md' }),
        turn,
      )

      expect(harnessToolOutcome.result).toBe('searching the vault is turned off in settings')
    })
  })

  describe('when the offered set is read', () => {
    it('offers search_vault nowhere, since it no longer exists', () => {
      expect(namesOf(toolsOf())).not.toContain('search_vault')
    })

    it('offers glob_notes when search is enabled', () => {
      expect(namesOf(toolsOf())).toContain('glob_notes')
    })
  })
})
