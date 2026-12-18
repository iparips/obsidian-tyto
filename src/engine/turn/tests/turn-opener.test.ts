import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { AgentsMdChain, AgentsMdFile } from '../../../agents'
import { DailyNoteFormat, DailyNoteFormatReader } from '../../../search'
import { SkillRepository } from '../../../skills'
import { Outcomes } from '../../../shared/models/outcome'
import { FakeEditor } from '../../../testUtils/obsidian/fake-editor'
import { OpenNote } from '../../note-editing/open-note'
import { ResolvedNote } from '../../note-binding/resolved-note'
import { TargetNoteResolver } from '../../note-binding/target-note-resolver'
import {
  NoNoteBound,
  ResolutionFailed,
  TargetResolution,
  TargetResolved,
} from '../../note-binding/target-resolution'
import { TurnOpener } from '../turn-opener'

const NOTE = 'Lists/todo.md'

const anOpenNote = (): OpenNote => {
  const editor = new FakeEditor('- [ ] milk')
  return new OpenNote(editor.asEditor(), NOTE, editor.getCursor())
}

describe('TurnOpener', () => {
  let resolve: Mock<() => Promise<TargetResolution>>
  let read: Mock<() => Promise<DailyNoteFormat | null>>

  beforeEach(() => {
    resolve = vi.fn().mockResolvedValue(new NoNoteBound())
    read = vi.fn().mockResolvedValue(null)
  })

  const anOpener = (searchEnabledFn = () => true): TurnOpener =>
    new TurnOpener(
      { resolve } as unknown as TargetNoteResolver,
      { listSkills: () => Promise.resolve([]) } as unknown as SkillRepository,
      { read } as unknown as DailyNoteFormatReader,
      searchEnabledFn,
    )

  const openedTurn = async (opener = anOpener()) => {
    const opened = await opener.open(1)
    if (opened.hasFailed()) throw new Error(opened.message)
    return opened.value
  }

  describe('when the session names a path no editor can show', () => {
    it('fails at the apply step with the resolver reason', async () => {
      resolve.mockResolvedValue(new ResolutionFailed('Plans/board.canvas', 'not a markdown note'))

      const opened = await anOpener().open(1)

      expect(opened).toEqual(Outcomes.failure('apply', 'not a markdown note'))
    })
  })

  describe('when the session names a markdown note', () => {
    it('opens a turn targeting that note', async () => {
      const note = anOpenNote()
      resolve.mockResolvedValue(new TargetResolved(new ResolvedNote(note, new AgentsMdChain())))

      const turn = await openedTurn()

      expect(turn.targetNote()).toBe(note)
    })
  })

  describe('when the session is unbound', () => {
    it('opens a turn with no target and the vault-wide instructions', async () => {
      const vaultWide = new AgentsMdChain([new AgentsMdFile('', 'AGENTS.md', 'Write tersely.')])
      resolve.mockResolvedValue(new NoNoteBound(vaultWide))

      const turn = await openedTurn()

      expect([turn.targetNote(), turn.agentMdChain()]).toEqual([null, vaultWide])
    })
  })

  describe('when search is off', () => {
    it('reads no daily-note format', async () => {
      const turn = await openedTurn(anOpener(() => false))

      expect(read).not.toHaveBeenCalled()
      expect(turn.dailyNoteFormat).toBeNull()
    })
  })

  describe('when search is on with a reader', () => {
    it('opens the turn with the format the reader returned', async () => {
      const format = new DailyNoteFormat('YYYY-MM-DD')
      read.mockResolvedValue(format)

      const turn = await openedTurn()

      expect(turn.dailyNoteFormat).toBe(format)
    })
  })

  describe('when search is turned on between two turns of one opener', () => {
    const openTwoTurns = async () => {
      const format = new DailyNoteFormat('YYYY-MM-DD')
      read.mockResolvedValue(format)
      let searchEnabled = false
      const opener = anOpener(() => searchEnabled)
      const first = await openedTurn(opener)
      searchEnabled = true
      const second = await openedTurn(opener)
      return { format, first, second }
    }

    it('reads no daily-note format for the first turn', async () => {
      const { first } = await openTwoTurns()

      expect(first.dailyNoteFormat).toBeNull()
    })

    it('opens the second turn with the format the reader returned', async () => {
      const { format, second } = await openTwoTurns()

      expect(second.dailyNoteFormat).toBe(format)
    })
  })

  describe('when one opener opens two turns', () => {
    it('shares the paths the vault returned between them', async () => {
      const opener = anOpener()

      const first = await openedTurn(opener)
      const second = await openedTurn(opener)

      expect(second.pathsReturnedByVault).toBe(first.pathsReturnedByVault)
    })
  })
})
