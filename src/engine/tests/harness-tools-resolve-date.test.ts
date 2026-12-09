import { beforeEach, describe, expect, it } from 'vitest'
import { aTurnState } from '../../testUtils/builders'
import { App } from 'obsidian'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { DateToolService } from '../tools/date-tool-service'
import { TurnState } from '../tools/harness-result'
import { ObsidianCommandCatalogue } from '../../commands/obsidian-command-catalogue'
import { ObsidianCommandRegistry } from '../../commands/obsidian-command-registry'
import { ObsidianCommandRunner } from '../../commands/obsidian-command-runner'
import { OpenedNoteWait } from '../../commands/opened-note-wait'
import { AllowList } from '../../commands/allow-list'
import { NoteGlob } from '../../search/note-glob'
import { NoteGrep } from '../../search/note-grep'
import { TagReader } from '../../search/tag-reader'
import { SearchToolsService } from '../tools/search-tools-service'
import { NoteReader } from '../../search/note-reader'
import { FakeVault } from '../../testUtils/fake-vault'
import { aToolCall } from '../../testUtils/builders'
import { ToolCall } from '../../model/providers/types'
import { DailyNoteFinder } from '../../search/daily-notes/daily-note-finder'
import { DailyNoteFormat } from '../../search/daily-notes/daily-note-format'

// Friday 2026-09-11, the day of the reported turn.
const FRIDAY = new Date(2026, 8, 11)
// Thursday 2026-11-19, the day the challenges question was asked.
const THURSDAY = new Date(2026, 10, 19)
const WEEKLY = new DailyNoteFormat('[Week-]WW/MM-DD-ddd')
const JOURNAL = '1 - Journal/Weekly/Week-47/11-18-Wed.md'
const ARCHIVED = '5 - Archive/2026/Journal/Week-47/11-18-Wed.md'
const DAY_ANSWER =
  '"yesterday" is 2026-11-18 (Wednesday), in week 47, Monday 2026-11-16 to Sunday 2026-11-22.'

describe('HarnessToolsService', () => {
  let vault: FakeVault
  let turn: TurnState

  beforeEach(() => {
    vault = new FakeVault()
    turn = aTurnState()
  })

  const toolsOf = (searchEnabled = true, now = FRIDAY): HarnessToolsService => {
    const app = {} as App
    const catalogue = new ObsidianCommandCatalogue(
      new ObsidianCommandRegistry(app),
      new AllowList([]),
    )
    return new HarnessToolsService(
      new ObsidianCommandRunner(
        app,
        catalogue,
        new OpenedNoteWait(app),
        new ObsidianCommandRegistry(app),
      ),
      new NoteReader(vault.asVault()),
      catalogue,
      searchEnabled,
      new SearchToolsService(
        new NoteGlob(vault.asVault()),
        new NoteGrep(vault.asVault()),
        new TagReader(vault.asVault(), vault.asMetadataCache()),
      ),
      new DateToolService(() => now, new DailyNoteFinder(vault.asVault())),
    )
  }

  const resolveDate = (phrase: string, searchEnabled = true) =>
    toolsOf(searchEnabled).execute(aToolCall('resolve_date', { phrase }), turn)

  const namesOf = (tools: HarnessToolsService) =>
    tools.getToolCallSchemas().map((schema) => schema.name)

  describe('when a date phrase is resolved', () => {
    it('answers with the date, the weekday and the week the phrase named', async () => {
      const result = await resolveDate('last Friday')

      expect(result.result).toBe(
        '"last Friday" is 2026-09-04 (Friday), in week 36, Monday 2026-08-31 to Sunday 2026-09-06.',
      )
    })

    // Both halves in the panel, or a resolve the user did not mean is invisible.
    it('records a step naming the phrase and the date it became', async () => {
      const result = await resolveDate('last Friday')

      expect(result.publishStepSummary).toEqual({
        label: 'Resolved',
        detail: 'last Friday — 2026-09-04',
        refused: false,
        note: null,
        wroteDirect: false,
      })
    })
  })

  describe('when a resolved day has daily notes', () => {
    const resolveYesterday = () =>
      toolsOf(true, THURSDAY).execute(aToolCall('resolve_date', { phrase: 'yesterday' }), turn)

    beforeEach(() => {
      turn = aTurnState(null, false, WEEKLY)
    })

    it('names the note after the date', async () => {
      vault.withNote(JOURNAL, '')

      const result = await resolveYesterday()

      expect(result.result).toBe(`${DAY_ANSWER} Its daily note is ${JOURNAL}.`)
    })

    it('records the path as returned by the vault, so choose_note may offer it', async () => {
      vault.withNote(JOURNAL, '')

      await resolveYesterday()

      expect(turn.pathsReturnedByVault.includes(JOURNAL)).toBe(true)
    })

    it('leaves the path out of the turn search results', async () => {
      vault.withNote(JOURNAL, '')

      await resolveYesterday()

      expect(turn.pathsFoundBySearch.includes(JOURNAL)).toBe(false)
    })

    it('keeps the step line as the phrase and the date', async () => {
      vault.withNote(JOURNAL, '')

      const result = await resolveYesterday()

      expect(result.publishStepSummary?.detail).toBe('yesterday — 2026-11-18')
    })

    it('names notes in two folders, in path order', async () => {
      vault.withNote(ARCHIVED, '').withNote(JOURNAL, '')

      const result = await resolveYesterday()

      expect(result.result).toBe(`${DAY_ANSWER} Its daily notes are ${JOURNAL}, ${ARCHIVED}.`)
    })

    it('says no daily note is dated that day when none is', async () => {
      const result = await resolveYesterday()

      expect(result.result).toBe(`${DAY_ANSWER} No daily note is dated 2026-11-18.`)
    })

    it('says the year was assumed when the format names neither year nor weekday', async () => {
      turn = aTurnState(null, false, new DailyNoteFormat('MM-DD'))
      vault.withNote('Daily/11-18.md', '')

      const result = await resolveYesterday()

      expect(result.result).toBe(
        `${DAY_ANSWER} Its daily note is Daily/11-18.md. Its year was assumed, since the ` +
          "note's name carries none: say so to the user.",
      )
    })
  })

  describe('when the phrase names a span', () => {
    it('answers with the span description', async () => {
      const result = await resolveDate('the last month')

      expect(result.result).toBe(
        '"the last month" names a span back to today, not a day, 2026-08-11 to 2026-09-11, ' +
          'weeks 33 to 37. Search it with one grep_notes call from 2026-08-11 to 2026-09-11, ' +
          'which covers every daily note in it, rather than asking the user which day they mean.',
      )
    })

    it('records a step that is not refused, naming the phrase and the range', async () => {
      const result = await resolveDate('the last month')

      expect(result.publishStepSummary).toEqual({
        label: 'Resolved',
        detail: 'the last month — 2026-08-11 to 2026-09-11',
        refused: false,
        note: null,
        wroteDirect: false,
      })
    })

    it('records no path', async () => {
      turn = aTurnState(null, false, WEEKLY)
      vault.withNote('1 - Journal/Weekly/Week-36/09-01-Tue.md', '')

      await resolveDate('the last month')

      expect(turn.pathsReturnedByVault.includes('1 - Journal/Weekly/Week-36/09-01-Tue.md')).toBe(
        false,
      )
    })
  })

  describe('when a date phrase names no single day', () => {
    it('refuses with the reason the resolver gave, unchanged', async () => {
      const result = await resolveDate('my todo list')

      expect(result.result).toContain('no date in "my todo list"')
    })

    it('records the refusal as a step, so a turn stalled on it says why', async () => {
      const result = await resolveDate('my todo list')

      expect(result.publishStepSummary?.refused).toBe(true)
    })
  })

  // Refused here as well as absent from the schemas, so the offered list is
  // never the only thing keeping it out of reach.
  describe('when search is turned off', () => {
    it('refuses the call rather than resolving the phrase', async () => {
      const result = await resolveDate('last Friday', false)

      expect(result.result).toBe('searching the vault is turned off in settings')
    })

    it('omits resolve_date from the schemas, so release 3 is offered its own tools', () => {
      expect(namesOf(toolsOf(false))).not.toContain('resolve_date')
    })
  })

  describe('when search is turned on', () => {
    it('offers resolve_date beside the search tools', () => {
      expect(namesOf(toolsOf())).toContain('resolve_date')
    })
  })

  // The instant is read per call rather than per session, so a turn running
  // past midnight resolves against the day it is on.
  describe('when the service is built with no clock', () => {
    it('resolves against the current date', () => {
      expect(
        new DateToolService().resolve(aToolCall('resolve_date', { phrase: 'today' }), aTurnState())
          .result,
      ).toContain(new Date().getFullYear().toString())
    })
  })

  // The line a wiring change forgets: the schema and the service can both be
  // right while the dispatcher routes the call to the edit tools instead.
  describe('when the dispatcher classifies the call', () => {
    it('counts resolve_date as a harness tool, so it is never taken for an edit', () => {
      expect(new ToolCall('id', 'resolve_date', {}).isHarnessTool()).toBe(true)
    })
  })
})
