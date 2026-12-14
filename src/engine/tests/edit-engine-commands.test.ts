import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Outcomes } from '../../shared/models/outcome'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { aToolCall, aToolTurn } from '../../testUtils/builders'
import {
  DAILY,
  HarnessEngineFixture,
  SHOPPING,
} from '../../testUtils/engine/harness-engine-fixture'

// The sequence the provider rejects: a tool result must follow the assistant
// message that called it, so anything appended between the two ends the turn.

describe('EditEngine', () => {
  let f: HarnessEngineFixture

  beforeEach(() => {
    vi.clearAllMocks()
    f = new HarnessEngineFixture()
  })

  describe('when a command opens a note', () => {
    beforeEach(() => {
      f.opensDailyNote()
    })

    // The runner awaits the open, so Obsidian fires file-open and the session
    // binds before the command returns. The two moves are different facts, so
    // each is published once.
    it('publishes a session move and a turn move to the note when file-open fires before the command returns', async () => {
      const engine = f.engineOf()
      f.registry.executeCommandById = (id: string) => {
        f.registry.executed.push(id)
        f.workspace.finishesOpening(DAILY)
        void engine.followActiveNote(DAILY)
        return true
      }
      f.respondsWith(f.runCommand())

      await engine.processUtterance('open my daily note')

      expect({ sessionMoves: f.sessionMoves, turnMoves: f.turnMoves }).toEqual({
        sessionMoves: [DAILY],
        turnMoves: [DAILY],
      })
    })

    it('publishes only a turn move when no file-open fires', async () => {
      f.respondsWith(f.runCommand())

      await f.engineOf().processUtterance('open my daily note')

      expect({ sessionMoves: f.sessionMoves, turnMoves: f.turnMoves }).toEqual({
        sessionMoves: [],
        turnMoves: [DAILY],
      })
    })

    // The user's click is a session move alone: the running turn keeps writing
    // to its own note, so only the command's open relabels it (D4).
    it('publishes a session move to the users note and a turn move to the commands note when the user opens one mid-command', async () => {
      const engine = f.engineOf()
      f.registry.executeCommandById = (id: string) => {
        f.registry.executed.push(id)
        engine.followActiveNote(SHOPPING)
        f.workspace.finishesOpening(DAILY)
        return true
      }
      f.respondsWith(f.runCommand())

      await engine.processUtterance('open my daily note')

      expect({ sessionMoves: f.sessionMoves, turnMoves: f.turnMoves }).toEqual({
        sessionMoves: [SHOPPING],
        turnMoves: [DAILY],
      })
    })

    it('applies the following edit to the opened note when a command retargets', async () => {
      f.respondsWith(
        f.runCommand(),
        aToolTurn(
          aToolCall('insert_text', {
            anchor_text: '## Meetings',
            position: 'after',
            content: '\nstandup notes',
          }),
        ),
      )

      await f.engineOf().processUtterance('open my daily note and add a paragraph')

      expect(f.dailyEditor.content).toBe('# Today\n\n## Meetings\nstandup notes\n')
    })

    it('leaves the original note untouched when a command retargets', async () => {
      f.respondsWith(
        f.runCommand(),
        aToolTurn(aToolCall('insert_at', { location: 'note_end', content: 'x' })),
      )

      await f.engineOf().processUtterance('open my daily note and add a paragraph')

      expect(f.editor.content).toBe('# Budget\n\nbody')
    })

    it('reports the command to the panel naming the new note when a command retargets', async () => {
      f.respondsWith(f.runCommand())

      await f.engineOf().processUtterance('open my daily note')

      expect(f.steps).toContain(`Ran command: Open today — now editing ${DAILY}`)
    })

    // The command entry once landed after the steps block, so a command that
    // ran before an edit read as though it came after.
    it('numbers the command before the edit that followed it', async () => {
      f.respondsWith(
        f.runCommand(),
        aToolTurn(aToolCall('insert_at', { location: 'note_end', content: 'x' })),
      )

      await f.engineOf().processUtterance('open my daily note and add a line')

      expect(f.steps.map((step) => step.split(':')[0])).toEqual(['Ran command', 'Edit'])
    })
  })

  describe('when a command opens no note', () => {
    it('leaves the edit on the original note when nothing opened', async () => {
      f.respondsWith(
        f.runCommand(),
        aToolTurn(aToolCall('insert_at', { location: 'note_end', content: '\nx' })),
      )

      await f.engineOf().processUtterance('run the command then edit')

      expect(f.editor.content).toBe('# Budget\n\nbody\nx')
    })

    it('says the binding stayed when nothing opened', async () => {
      f.respondsWith(f.runCommand())

      await f.engineOf().processUtterance('run the command')

      expect(f.steps).toContain('Ran command: Open today')
    })
  })

  // A step reads its note once, so a second note opened inside that step leaves
  // every following call anchored to a note the model was never shown.
  describe('when a command opens no note', () => {
    beforeEach(() => {
      f.registry.executeCommandById = (id: string) => {
        f.registry.executed.push(id)
        return true
      }
    })

    it('applies the edit that follows it to the note the step was read against', async () => {
      f.respondsWith(
        aToolTurn(
          f.commandOpening('daily-notes:goto-today'),
          aToolCall('insert_at', { location: 'note_end', content: '\nx' }),
        ),
      )

      await f.engineOf().processUtterance('run the command then add a line')

      expect(f.editor.content).toBe('# Budget\n\nbody\nx')
    })

    it('publishes no refusal, since the target never moved', async () => {
      f.respondsWith(
        aToolTurn(
          f.commandOpening('daily-notes:goto-today'),
          aToolCall('insert_at', { location: 'note_end', content: '\nx' }),
        ),
      )

      await f.engineOf().processUtterance('run the command then add a line')

      expect(f.steps.filter((step) => step.startsWith('Refused'))).toEqual([])
    })

    it('runs a second command that does open one, since nothing had moved', async () => {
      f.registry.executeCommandById = (id: string) => {
        f.registry.executed.push(id)
        if (id === 'daily-notes:goto-shopping') f.workspace.finishesOpening(SHOPPING)
        return true
      }
      f.respondsWith(
        aToolTurn(
          f.commandOpening('daily-notes:goto-today'),
          f.commandOpening('daily-notes:goto-shopping'),
        ),
      )

      await f.engineOf().processUtterance('run both commands')

      expect(f.sessions.targetNote()).toBe(SHOPPING)
    })
  })

  // The session binds before the path is resolved, so an unresolvable retarget
  // moves the session's target and leaves the turn's note where it was. Reading
  // the turn's note here would let the following edit through.
  describe('when a command is outside the allow-list', () => {
    it('returns a refusal as the tool result when the id is not allowed', async () => {
      f.respondsWith(
        aToolTurn(aToolCall('run_command', { command_id: 'file-explorer:delete-file' })),
      )

      await f.engineOf().processUtterance('delete the file')

      expect(
        f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())[0],
      ).toMatchObject({
        content: expect.stringContaining(
          'file-explorer:delete-file is not an allowed command in this vault',
        ),
      })
    })
  })

  // The reported session ran the same command twice: reported as a success, a
  // command that opened nothing never reached the counter that stops a loop.
  describe('when a command opens no note', () => {
    beforeEach(() => {
      f.registry.executeCommandById = (id: string) => {
        f.registry.executed.push(id)
        return true
      }
    })

    it('tells the model a retry changes nothing', async () => {
      f.respondsWith(f.runCommand())

      await f.engineOf().processUtterance('open my daily note')

      expect(
        f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())[0],
      ).toMatchObject({
        content: expect.stringContaining('it opened no note, so nothing changed'),
      })
    })

    it('stops the turn rather than running it forever', async () => {
      f.completeFn.mockResolvedValue(Outcomes.success(f.runCommand()))

      await f.engineOf().processUtterance('open my daily note')

      expect(f.registry.executed).toEqual(['daily-notes:goto-today', 'daily-notes:goto-today'])
    })
  })
})
