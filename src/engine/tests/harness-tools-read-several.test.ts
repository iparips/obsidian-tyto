import { beforeEach, describe, expect, it } from 'vitest'
import { App } from 'obsidian'
import { TargetNoteWriter } from '../note-editing/target-note-writer'
import { NoteEditor } from '../note-editing/note-editor'
import { OpenNote } from '../note-editing/open-note'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { TurnState } from '../tools/harness-result'
import { TextResult } from '../tools/harness-results'
import { SearchToolsService } from '../tools/search-tools-service'
import { DateToolService } from '../tools/date-tool-service'
import { ProgressLine } from '../progress-line'
import {
  AllowList,
  ObsidianCommandCatalogue,
  ObsidianCommandRegistry,
  ObsidianCommandRunner,
  OpenedNoteWait,
} from '../../commands'
import { NoteGlob, NoteGrep, NoteReader, TagReader } from '../../search'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { FakeWorkspace } from '../../testUtils/obsidian/fake-workspace'
import { aToolCall } from '../../testUtils/builders'
import { aTurnState } from '../../testUtils/engine/engine-builders'

const THU = 'Journal/10-22-Thu.md'
const FRI = 'Journal/10-23-Fri.md'
const MISSING = 'Journal/10-32-Fri.md'
const LONG = 'Meetings/Quarterly planning.md'
const EMPTY = 'Journal/10-24-Sat.md'
const THU_TEXT = `Contents of ${THU} (this line is not part of the note):\n# 10-22-Thu`
const FRI_TEXT = `Contents of ${FRI} (this line is not part of the note):\n# 10-23-Fri`
const LONG_LINE = `- ${LONG} is 20001 characters, too long to read with other notes; read it on its own`

describe('HarnessToolsService', () => {
  let vault: FakeVault
  let turn: TurnState

  beforeEach(() => {
    vault = new FakeVault().withNote(THU, '# 10-22-Thu').withNote(FRI, '# 10-23-Fri')
    turn = aTurnState()
  })

  const toolsOf = (targetNoteWriter: TargetNoteWriter | null = null): HarnessToolsService => {
    const app = {} as App
    const registry = new ObsidianCommandRegistry(app)
    const catalogue = new ObsidianCommandCatalogue(registry, new AllowList([]))
    return new HarnessToolsService(
      new ObsidianCommandRunner(app, catalogue, new OpenedNoteWait(app), registry),
      new NoteReader(vault.asVault()),
      catalogue,
      true,
      new SearchToolsService(
        new NoteGlob(vault.asVault()),
        new NoteGrep(vault.asVault()),
        new TagReader(vault.asVault(), vault.asMetadataCache()),
      ),
      new DateToolService(),
      targetNoteWriter,
    )
  }

  const readNotes = (paths: unknown, targetNoteWriter: TargetNoteWriter | null = null) =>
    toolsOf(targetNoteWriter).execute(aToolCall('read_note', { paths }), turn)

  const isRecorded = (path: string) => [
    turn.pathsReturnedByVault.includes(path),
    turn.notesRead.includes(path),
  ]

  const notesNumbered = (from: number, count: number): string[] =>
    Array.from({ length: count }, (_unused, index) => `Notes/${from + index}.md`)

  describe('when paths is sent as one string', () => {
    it('refuses, naming a list of note paths', async () => {
      const harnessResult = await readNotes(THU)

      expect(harnessResult.result).toBe(
        'read_note takes paths as a list of note paths, such as ["Journal/todo.md"]',
      )
    })

    it('records nothing', async () => {
      await readNotes(THU)

      expect(isRecorded(THU)).toEqual([false, false])
    })
  })

  describe('when paths is empty', () => {
    it('refuses, saying paths is empty', async () => {
      const harnessResult = await readNotes([])

      expect(harnessResult.result).toBe('paths is empty; send the paths of the notes to read')
    })
  })

  describe('when 31 distinct paths are sent', () => {
    const paths = notesNumbered(0, 31)

    beforeEach(() => {
      paths.forEach((path) => vault.withNote(path, 'body'))
    })

    it('refuses, naming the cap of 30 and another call in the same step', async () => {
      const harnessResult = await readNotes(paths)

      expect(harnessResult.result).toBe(
        'read_note reads at most 30 notes per call; send the rest as another read_note call in the same step',
      )
    })

    it('reads no note', async () => {
      await readNotes(paths)

      expect(vault.reads).toEqual([])
    })
  })

  describe('when 30 distinct paths are sent', () => {
    it('reads all 30', async () => {
      const paths = notesNumbered(0, 30)
      paths.forEach((path) => vault.withNote(path, 'body'))

      await readNotes(paths)

      expect(vault.reads).toEqual(paths)
    })
  })

  describe('when the same path is sent twice', () => {
    it('reads it once, as a one-path read', async () => {
      const harnessResult = await readNotes([THU, THU])

      expect(harnessResult).toEqual(new TextResult(THU_TEXT, ProgressLine.read(THU)))
    })
  })

  describe('when one path is sent', () => {
    it('returns a note over 20,000 characters whole', async () => {
      const body = 'x'.repeat(20_001)
      vault.withNote(LONG, body)

      const harnessResult = await readNotes([LONG])

      expect(harnessResult.result).toBe(
        `Contents of ${LONG} (this line is not part of the note):\n${body}`,
      )
    })
  })

  describe('when several paths all resolve', () => {
    it('returns each note under its naming line, in the order sent, a blank line between', async () => {
      const harnessResult = await readNotes([FRI, THU])

      expect(harnessResult.result).toBe(`${FRI_TEXT}\n\n${THU_TEXT}`)
    })

    it('records each in notesRead with the contents it returned', async () => {
      await readNotes([THU, FRI])

      expect([THU, FRI].map((path) => turn.notesRead.getContentsRead(path))).toEqual([
        '# 10-22-Thu',
        '# 10-23-Fri',
      ])
    })

    it('records each in pathsReturnedByVault', async () => {
      await readNotes([THU, FRI])

      expect([THU, FRI].map((path) => turn.pathsReturnedByVault.includes(path))).toEqual([
        true,
        true,
      ])
    })

    it('publishes one Read progress line per note, in order, each naming its note', async () => {
      const harnessResult = await readNotes([FRI, THU])

      expect([
        harnessResult.publishStepSummary,
        (harnessResult as TextResult).publishFurtherProgressLines,
      ]).toEqual([ProgressLine.read(FRI), [ProgressLine.read(THU)]])
    })

    // A view this turn wrote through is flushed before it is read, so its text
    // reaches the result where a read of the file alone would miss it.
    it("reads the turn's own note from its editor, as a one-path read does", async () => {
      const editor = new FakeEditor('# 10-22-Thu, written this turn')
      const locator = new FakeNoteLocator().withOpenNote(THU, editor)
      vault.withLoadedNotes(locator)
      turn = aTurnState(new OpenNote(editor.asEditor(), THU, editor.getCursor()), true)
      const writer = new TargetNoteWriter(
        new NoteEditor(),
        locator,
        vault.asVault(),
        new FakeWorkspace().asWorkspace(),
      )

      const harnessResult = await readNotes([THU, FRI], writer)

      expect(harnessResult.result).toBe(
        `Contents of ${THU} (this line is not part of the note):\n# 10-22-Thu, written this turn\n\n${FRI_TEXT}`,
      )
    })

    it('says an empty note is empty, as a one-path read does', async () => {
      vault.withNote(EMPTY, '')

      const harnessResult = await readNotes([THU, EMPTY])

      expect(harnessResult.result).toBe(
        `${THU_TEXT}\n\n${EMPTY} is empty; the read succeeded and there is nothing in the note to anchor to`,
      )
    })
  })

  describe('when one of several does not resolve', () => {
    it('leads with 1 of N notes were not read, then still returns the others', async () => {
      const harnessResult = await readNotes([THU, MISSING, FRI])

      expect(harnessResult.result).toBe(
        `1 of 3 notes were not read:\n- no note at ${MISSING}\n\n${THU_TEXT}\n\n${FRI_TEXT}`,
      )
    })

    it('records nothing for the missing path', async () => {
      await readNotes([THU, MISSING])

      expect(isRecorded(MISSING)).toEqual([false, false])
    })
  })

  describe('when one of several is over 20,000 characters', () => {
    beforeEach(() => {
      vault.withNote(LONG, 'x'.repeat(20_001))
    })

    it('names it with its length and says to read it on its own', async () => {
      const harnessResult = await readNotes([THU, LONG])

      expect(harnessResult.result).toBe(`1 of 2 notes were not read:\n${LONG_LINE}\n\n${THU_TEXT}`)
    })

    it('records it in pathsReturnedByVault but not in notesRead', async () => {
      await readNotes([THU, LONG])

      expect(isRecorded(LONG)).toEqual([true, false])
    })

    it('publishes no Read line for it', async () => {
      const harnessResult = await readNotes([THU, LONG])

      expect([
        harnessResult.publishStepSummary,
        (harnessResult as TextResult).publishFurtherProgressLines,
      ]).toEqual([ProgressLine.read(THU), []])
    })
  })

  describe('when a note of exactly 20,000 characters is among several', () => {
    it('reads it', async () => {
      vault.withNote(LONG, 'x'.repeat(20_000))

      await readNotes([THU, LONG])

      expect(isRecorded(LONG)).toEqual([true, true])
    })
  })

  describe('when no path of several is read', () => {
    it('refuses, with the unread block as its reason', async () => {
      const harnessResult = await readNotes([MISSING, 'Journal/10-33-Sat.md'])

      expect(harnessResult).toEqual(
        TextResult.refusing(
          `2 of 2 notes were not read:\n- no note at ${MISSING}\n- no note at Journal/10-33-Sat.md`,
        ),
      )
    })

    it('records nothing', async () => {
      vault.withNote(LONG, 'x'.repeat(20_001))

      await readNotes([MISSING, LONG])

      expect(isRecorded(MISSING).concat(isRecorded(LONG))).toEqual([false, false, false, false])
    })
  })
})
