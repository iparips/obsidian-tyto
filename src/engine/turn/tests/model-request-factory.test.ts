import { describe, expect, it, vi } from 'vitest'
import { AgentsMdChain } from '../../../agents'
import { Skill } from '../../../skills'
import { aTurnBudget } from '../../../testUtils/builders'
import { aHarness } from '../../../testUtils/engine/harness-builder'
import { FakeEditor } from '../../../testUtils/obsidian/fake-editor'
import { NoteDetails } from '../../../model'
import { TargetNoteWriter } from '../../note-editing/target-note-writer'
import { OpenNote } from '../../note-editing/open-note'
import { ResolvedNote } from '../../note-binding/resolved-note'
import { CurrentTurnRepository } from '../repositories/current-turn-repository'
import { ModelRequestFactory } from '../model-request-factory'
import { TargetResolved, NoNoteBound } from '../../note-binding/target-resolution'

const NOTE = 'Lists/todo.md'

const anOpenNote = (): OpenNote => {
  const editor = new FakeEditor('- [ ] milk')
  return new OpenNote(editor.asEditor(), NOTE, editor.getCursor())
}

const aWriterReturning = (details: NoteDetails | null = null) => {
  const getDetails = vi.fn().mockResolvedValue(details)
  return { writer: { getDetails } as unknown as TargetNoteWriter, getDetails }
}

describe('ModelRequestFactory', () => {
  describe('build', () => {
    describe('when the turn is unbound', () => {
      it('builds a request with no note details', async () => {
        const factory = new ModelRequestFactory(
          new CurrentTurnRepository(new NoNoteBound()),
          aHarness(),
          aWriterReturning().writer,
        )

        const request = await factory.build(aTurnBudget(), [])

        expect(request.note).toBeNull()
      })
    })

    describe('when the turn targets a note it wrote through the editor', () => {
      it('reads the details with the editor flush allowed', async () => {
        const note = anOpenNote()
        const repository = new CurrentTurnRepository(
          new TargetResolved(new ResolvedNote(note, new AgentsMdChain())),
        )
        repository.recordWrittenThroughEditor(NOTE)
        const { writer, getDetails } = aWriterReturning(
          new NoteDetails(NOTE, '- [ ] milk', note.cursorAtStart),
        )

        await new ModelRequestFactory(repository, aHarness(), writer).build(aTurnBudget(), [])

        expect(getDetails).toHaveBeenCalledExactlyOnceWith(note, true)
      })
    })
  })

  describe('getToolSchemas', () => {
    describe('when the vault defines skills', () => {
      it('offers the guarded schemas carrying applicable_skills', () => {
        const repository = new CurrentTurnRepository(new NoNoteBound(), [
          new Skill('journal', 'Writes the daily note.', 'Skills/journal.md'),
        ])
        const factory = new ModelRequestFactory(repository, aHarness(), aWriterReturning().writer)

        const grep = factory.getToolSchemas().find((schema) => schema.name === 'grep_notes')

        expect(grep?.parameters.required).toContain('applicable_skills')
      })
    })
  })
})
