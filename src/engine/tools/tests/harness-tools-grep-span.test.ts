import { beforeEach, describe, expect, it } from 'vitest'
import { HarnessToolsService } from '../harness-tools-service'
import { TurnState } from '../outcomes/harness-tool-outcome'
import { DailyNoteFormat } from '../../../search'
import { FakeVault } from '../../../testUtils/obsidian/fake-vault'
import { aToolCall } from '../../../testUtils/builders'
import { aTurnState } from '../../../testUtils/engine/engine-builders'
import { aHarness } from '../../../testUtils/engine/harness-builder'

const FORMAT = new DailyNoteFormat('[Week-]WW/MM-DD-ddd')
const CURRENT = '1 - Journal/Weekly/Week-47/11-18-Wed.md'
const ARCHIVED = '5 - Archive/2026/Personal/Journal/Q4-oct-nov-dec/Week-44/10-27-Tue.md'
const SEPTEMBER = '5 - Archive/2026/Personal/Journal/Q3-jul-aug-sep/Week-38/09-15-Tue.md'
const NOVEMBER_20 = '1 - Journal/Weekly/Week-47/11-20-Fri.md'

// The span grep, with a clock fixed at Thursday 2026-11-19 so today is the turn's, not the system's.
describe('HarnessToolsService span grep', () => {
  let vault: FakeVault
  let turn: TurnState

  beforeEach(() => {
    // Modified times fixed and falling, so the default modified sort keeps this
    // order however many milliseconds the four writes span.
    vault = new FakeVault()
      .withNote(CURRENT, 'a hard week at work', 4)
      .withNote(ARCHIVED, 'hard going on the roof', 3)
      .withNote(SEPTEMBER, 'hard to say', 2)
      .withNote(NOVEMBER_20, 'hard tomorrow', 1)
    turn = aTurnState(null, false, FORMAT)
  })

  const toolsOf = (): HarnessToolsService =>
    aHarness({ vault, nowFn: () => new Date(2026, 10, 19) })

  const grep = (args: Record<string, unknown>) =>
    toolsOf().execute(aToolCall('grep_notes', { pattern: 'hard', ...args }), turn)

  describe('when the model greps a month', () => {
    const month = { from: '2026-10-19', to: '2026-11-19' }

    it('returns the archived note and the current one, and none from September', async () => {
      const harnessToolOutcome = await grep(month)

      expect(harnessToolOutcome.result).toBe(
        [
          'searched the 2 daily notes dated 2026-10-19 to 2026-11-19',
          `${CURRENT} (2026-11-18, 1 match): a hard week at work`,
          `${ARCHIVED} (2026-10-27, 1 match): hard going on the roof`,
          'matching tags: none',
        ].join('\n'),
      )
    })

    it('names the span in its step line', async () => {
      const harnessToolOutcome = await grep(month)

      expect(harnessToolOutcome.publishStepSummary?.detail).toBe(
        'hard in 2026-10-19 to 2026-11-19 — 2 notes',
      )
    })

    it('records the returned paths, so open_note and choose_note accept them', async () => {
      await grep(month)

      expect([CURRENT, ARCHIVED].map((path) => turn.pathsReturnedByVault.includes(path))).toEqual([
        true,
        true,
      ])
    })
  })

  describe('when only from is sent', () => {
    it('searches up to the clock today, not the system one', async () => {
      const harnessToolOutcome = await grep({ from: '2026-11-01' })

      expect(harnessToolOutcome.result).toBe(
        [
          'searched the 1 daily note dated 2026-11-01 to 2026-11-19',
          `${CURRENT} (2026-11-18, 1 match): a hard week at work`,
          'matching tags: none',
        ].join('\n'),
      )
    })
  })

  describe('when from is not a date', () => {
    it('refuses with the expected format, and reads no note', async () => {
      const harnessToolOutcome = await grep({ from: 'last month' })

      expect([harnessToolOutcome.result, vault.reads]).toEqual([
        'from "last month" is not a date written YYYY-MM-DD, such as 2026-10-19. ' +
          "Send the dates resolve_date gave, not the user's words.",
        [],
      ])
    })
  })

  describe('when from is later than to', () => {
    it('refuses, naming both', async () => {
      const harnessToolOutcome = await grep({ from: '2026-11-19', to: '2026-10-19' })

      expect(harnessToolOutcome.result).toBe(
        'from 2026-11-19 is later than to 2026-10-19; send the earlier day as from.',
      )
    })
  })

  describe('when sort note_name_date is sent with no span', () => {
    it("names each dated hit's date in its row, newest first", async () => {
      const harnessToolOutcome = await grep({ sort: 'note_name_date', paths_only: true })

      expect(harnessToolOutcome.result).toBe(
        [
          `${NOVEMBER_20} (2026-11-20)`,
          `${CURRENT} (2026-11-18)`,
          `${ARCHIVED} (2026-10-27)`,
          `${SEPTEMBER} (2026-09-15)`,
          'matching tags: none',
        ].join('\n'),
      )
    })
  })

  describe('when the turn holds no format', () => {
    beforeEach(() => {
      turn = aTurnState()
    })

    it('refuses a grep with from and to, saying the vault dates no notes', async () => {
      const harnessToolOutcome = await grep({ from: '2026-10-19', to: '2026-11-19' })

      expect(harnessToolOutcome.result).toContain('This vault dates no notes')
    })

    it('runs a grep without them, as today', async () => {
      const harnessToolOutcome = await grep({})

      expect(harnessToolOutcome.result.split('\n')).toHaveLength(5)
    })
  })

  describe('when the grep_notes schema is offered', () => {
    it('declares from and to as strings, neither required', () => {
      const schema = toolsOf()
        .getToolCallSchemas()
        .find((offered) => offered.name === 'grep_notes')

      const { from, to } = schema?.parameters.properties ?? {}

      expect([from, to, schema?.parameters.required]).toEqual([
        expect.objectContaining({ type: 'string' }),
        expect.objectContaining({ type: 'string' }),
        ['pattern'],
      ])
    })
  })
})
