import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Outcomes } from '../../shared/models/outcome'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import { EditEngine } from '../edit-engine'
import { DAILY, HarnessEngineFixture } from '../../testUtils/engine/harness-engine-fixture'

// The sequence the provider rejects: a tool result must follow the assistant
// message that called it, so anything appended between the two ends the turn.
const systemMessagesSplittingToolPairsIn = (sent: readonly ChatMessage[]): string[] =>
  sent
    .filter(
      (message, at) =>
        message.isSystem() && !!sent[at - 1]?.hasToolCalls() && !!sent[at + 1]?.isToolResult(),
    )
    .map((message) => message.content)

describe('EditEngine', () => {
  let f: HarnessEngineFixture

  beforeEach(() => {
    vi.clearAllMocks()
    f = new HarnessEngineFixture()
  })

  describe('when a command opens a note the vault cannot resolve', () => {
    beforeEach(() => {
      f.registry.executeCommandById = (id: string) => {
        f.registry.executed.push(id)
        f.workspace.finishesOpening('Lists/unreachable.canvas')
        return true
      }
    })

    it('refuses the edit that follows it', async () => {
      f.respondsWith(
        aToolTurn(
          f.commandOpening('daily-notes:goto-today'),
          aToolCall('insert_at', { location: 'note_end', content: '\nx' }),
        ),
      )

      await f.engineOf().processUtterance('open it and add a line')

      const results = f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())
      expect(results[1].content).toContain('One note per step')
    })

    it('leaves the note the step was read against unwritten', async () => {
      f.respondsWith(
        aToolTurn(
          f.commandOpening('daily-notes:goto-today'),
          aToolCall('insert_at', { location: 'note_end', content: '\nx' }),
        ),
      )

      await f.engineOf().processUtterance('open it and add a line')

      expect(f.editor.content).toBe('# Budget\n\nbody')
    })

    // Only markdown is edited, so a canvas binds no note, as one the user opens
    // does (D9).
    it('unbinds the session and publishes a turn move to no note when the opened file is not markdown', async () => {
      f.respondsWith(f.runCommand())

      await f.engineOf().processUtterance('open the canvas')

      expect({ target: f.sessions.targetNote(), turnMoves: f.turnMoves }).toEqual({
        target: null,
        turnMoves: [null],
      })
    })
  })

  describe('when the rebound note sits in another folder', () => {
    beforeEach(() => {
      f.opensDailyNote()
      f.instructionVault.withNote('Journal/AGENTS.md', 'Write in second person.')
    })

    it('resolves the new folder chain before the next write when a command retargets', async () => {
      f.respondsWith(
        f.runCommand(),
        aToolTurn(aToolCall('insert_at', { location: 'note_end', content: 'x' })),
      )

      await f.engineOf().processUtterance('open my daily note and add a line')

      expect(f.completeFn.mock.calls[2][0][0].content).toContain('Write in second person.')
    })
  })

  describe('when the opened note has no editor', () => {
    beforeEach(() => {
      f.opensDailyNote()
      f.noteLocator.closeNote(DAILY)
      f.vault.withNote(DAILY, '- milk')
    })

    it('tells the model the session is now editing it', async () => {
      f.respondsWith(f.runCommand())

      await f.engineOf().processUtterance('open my daily note')

      const results = f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())
      expect(results[0]).toMatchObject({
        content: `ran Open today; the session is now editing ${DAILY}`,
      })
    })

    it('moves the target to the opened note when the opened note has no editor', async () => {
      f.respondsWith(f.runCommand())

      await f.engineOf().processUtterance('open my daily note')

      expect(f.sessions.targetNote()).toBe(DAILY)
    })

    it('applies a following edit rather than refusing it', async () => {
      f.respondsWith(
        f.runCommand(),
        aToolTurn(aToolCall('insert_at', { location: 'note_end', content: '\n- plates' })),
      )

      await f.engineOf().processUtterance('open my daily note and add a line')

      const results = f.completeFn.mock.calls[2][0].filter((m: ChatMessage) => m.isToolResult())
      expect(results[1].content).toContain(`insert_at applied to ${DAILY}`)
    })

    // The result stays in the history for the rest of the session, so it says
    // which turn made it rather than that it is recent: a turn read its own
    // applied edit and answered "I've already converted the line". The note
    // context names the current turn, and the model compares the two.
    it('names the turn an applied edit was made in', async () => {
      f.respondsWith(
        f.runCommand(),
        aToolTurn(aToolCall('insert_at', { location: 'note_end', content: '\n- plates' })),
      )

      await f.engineOf().processUtterance('open my daily note and add a line')

      const results = f.completeFn.mock.calls[2][0].filter((m: ChatMessage) => m.isToolResult())
      expect(results[1].content).toContain('turn 1, edit 1:')
    })

    // The anchor matches the note the turn opened away from, so an edit that
    // followed the stale handle would land in it rather than in the target.
    it('leaves the note the turn moved off untouched', async () => {
      f.respondsWith(
        f.runCommand(),
        aToolTurn(aToolCall('insert_at', { location: 'note_end', content: '\n- plates' })),
      )

      await f.engineOf().processUtterance('open my daily note and add a line')

      expect(f.editor.getValue()).toBe('# Budget\n\nbody')
    })
  })

  describe('when the user opens a note themselves', () => {
    it('moves the target when the user opens a different note', () => {
      f.engineOf().followActiveNote(DAILY)

      expect(f.sessions.targetNote()).toBe(DAILY)
    })

    it('publishes a session move and no turn move when the user opens a different note', () => {
      f.engineOf().followActiveNote(DAILY)

      expect({ sessionMoves: f.sessionMoves, turnMoves: f.turnMoves }).toEqual({
        sessionMoves: [DAILY],
        turnMoves: [],
      })
    })

    it('keeps the target when the user opens the note already targeted', () => {
      f.engineOf().followActiveNote('note.md')

      expect(f.sessions.targetNote()).toBe('note.md')
    })

    it('publishes nothing when the user opens the note already targeted', () => {
      f.engineOf().followActiveNote('note.md')

      expect({ sessionMoves: f.sessionMoves, turnMoves: f.turnMoves }).toEqual({
        sessionMoves: [],
        turnMoves: [],
      })
    })

    // A retarget is a session event, so it reaches the panel and stops there.
    // The note context is built per call and names the note now bound, which is
    // what the history message used to say less precisely.
    it('appends nothing to the history when the user opens a different note', () => {
      f.engineOf().followActiveNote(DAILY)

      expect(f.sessions.chatHistory()).toEqual([])
    })
  })

  // The utterance was given about the note the turn began on, so it is carried
  // out there. The session binds to the new note for the next turn to resolve.
  describe('when the user opens a note while a turn is running', () => {
    const editsNoteEnd = () =>
      aToolTurn(aToolCall('insert_at', { location: 'note_end', content: '- plates\n' }))

    // Fired between the first model call and the edit, which is the window the
    // running turn has to hear about.
    const opensMidTurn = (engine: EditEngine, path: string) => {
      f.completeFn.mockImplementationOnce(async () => {
        await engine.followActiveNote(path)
        return Outcomes.success(editsNoteEnd())
      })
      f.completeFn.mockResolvedValue(Outcomes.success(aTextTurn('done')))
    }

    it('edits the note the turn started on, not the one the user opened', async () => {
      const engine = f.engineOf()
      opensMidTurn(engine, DAILY)

      await engine.processUtterance('add plates to the list')

      expect(f.editor.content).toBe('# Budget\n\nbody- plates\n')
    })

    it('leaves the note the user opened untouched while the turn runs', async () => {
      const engine = f.engineOf()
      opensMidTurn(engine, DAILY)

      await engine.processUtterance('add plates to the list')

      expect(f.dailyEditor.content).toBe('# Today\n\n## Meetings\n')
    })

    it('binds the session to the note the user opened, for the next turn to resolve', async () => {
      const engine = f.engineOf()
      opensMidTurn(engine, DAILY)

      await engine.processUtterance('add plates to the list')

      expect(f.sessions.targetNote()).toBe(DAILY)
    })

    // The regression test for the 400. A command that opens a note fires
    // file-open while the tool is still running, so a message appended there
    // landed between the assistant tool call and its result, and Mistral
    // answered `Unexpected role 'tool' after role 'system'`.
    it('sends no system message between a tool call and its result', async () => {
      const engine = f.engineOf()
      opensMidTurn(engine, DAILY)

      await engine.processUtterance('add plates to the list')

      const sent = f.completeFn.mock.calls[1][0]
      expect(systemMessagesSplittingToolPairsIn(sent)).toEqual([])
    })
  })

  // The reported session: the model sent its whole reasoning text as a function
  // name beside a valid replace_text in one batch. The name fell through to the
  // edit tool and was refused there, so the batch produced two results and the
  // model read the applied one as evidence of an earlier edit.
})
