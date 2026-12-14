import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { AgentsMdChain } from '../../../agents'
import { aSession } from '../../../testUtils/builders'
import { aProgressPublisher } from '../../../testUtils/engine/progress-publisher-builder'
import { FakeEditor } from '../../../testUtils/obsidian/fake-editor'
import { NoteOpenedByObsidianCommand } from '../../../commands/models/note-opened-by-obsidian-command'
import { OpenNote } from '../../note-editing/open-note'
import { SessionRepository } from '../../session-repository'
import { CurrentTurnRepository } from '../../turn/repositories/current-turn-repository'
import { ResolvedNote } from '../resolved-note'
import { TargetNoteResolver } from '../target-note-resolver'
import { NoNoteBound } from '../target-resolution'
import { TargetNoteMover } from '../target-note-mover'

const DAILY = 'Journal/2026-12-14.md'

const aResolvedNote = (path: string): ResolvedNote => {
  const editor = new FakeEditor('# Today')
  return new ResolvedNote(
    new OpenNote(editor.asEditor(), path, editor.getCursor()),
    new AgentsMdChain(),
  )
}

describe('TargetNoteMover', () => {
  let resolveOrNothing: Mock<(path: string) => Promise<ResolvedNote | null>>
  let session: SessionRepository
  let repository: CurrentTurnRepository
  let mover: TargetNoteMover

  beforeEach(() => {
    resolveOrNothing = vi.fn()
    session = aSession('note.md')
    repository = new CurrentTurnRepository(new NoNoteBound())
    mover = new TargetNoteMover(
      session,
      { resolveOrNothing } as unknown as TargetNoteResolver,
      repository,
      aProgressPublisher({}),
    )
  })

  describe('moveTo', () => {
    describe('when the path is a markdown note that resolves', () => {
      it('binds the session and the turn to it', async () => {
        resolveOrNothing.mockResolvedValue(aResolvedNote(DAILY))

        await mover.moveTo(DAILY)

        expect([session.targetNote(), repository.targetNote()?.path]).toEqual([DAILY, DAILY])
      })
    })

    describe('when the path is a markdown note that will not resolve', () => {
      it('binds the session, marks the path unwritable and answers false', async () => {
        resolveOrNothing.mockResolvedValue(null)

        const moved = await mover.moveTo(DAILY)

        expect([session.targetNote(), repository.unwritableNote(), moved]).toEqual([
          DAILY,
          DAILY,
          false,
        ])
      })
    })

    describe('when the path is not markdown', () => {
      it('unbinds the session', async () => {
        resolveOrNothing.mockResolvedValue(null)

        await mover.moveTo('Plans/board.canvas')

        expect(session.targetNote()).toBeNull()
      })
    })
  })

  describe('followCommand', () => {
    describe('when the command opened nothing', () => {
      it('moves nothing', async () => {
        await mover.followCommand(NoteOpenedByObsidianCommand.openedNothing('Open today'))

        expect(resolveOrNothing).not.toHaveBeenCalled()
      })
    })
  })
})
