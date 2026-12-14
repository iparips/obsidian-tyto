import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Outcomes } from '../../shared/models/outcome'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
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

  describe('when a step moves the target', () => {
    const editsTheTarget = () => aToolCall('insert_at', { location: 'note_end', content: '\nx' })

    describe('when a batch runs two commands, each opening a note', () => {
      beforeEach(() => {
        f.opensANotePerCommand({
          'daily-notes:goto-today': DAILY,
          'daily-notes:goto-shopping': SHOPPING,
        })
      })

      it('leaves the target on the note the first command opened', async () => {
        f.respondsWith(
          aToolTurn(
            f.commandOpening('daily-notes:goto-today'),
            f.commandOpening('daily-notes:goto-shopping'),
          ),
        )

        await f.engineOf().processUtterance('open my daily note and my shopping list')

        expect(f.sessions.targetNote()).toBe(DAILY)
      })

      it('never runs the second command, so the second note is never opened', async () => {
        f.respondsWith(
          aToolTurn(
            f.commandOpening('daily-notes:goto-today'),
            f.commandOpening('daily-notes:goto-shopping'),
          ),
        )

        await f.engineOf().processUtterance('open my daily note and my shopping list')

        expect(f.registry.executed).toEqual(['daily-notes:goto-today'])
      })

      it('names both notes in the refusal the model reads', async () => {
        f.respondsWith(
          aToolTurn(
            f.commandOpening('daily-notes:goto-today'),
            f.commandOpening('daily-notes:goto-shopping'),
          ),
        )

        await f.engineOf().processUtterance('open my daily note and my shopping list')

        const results = f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())
        expect(results[1].content).toBe(
          `One note per step. Running that opened ${DAILY}, and the note this step ` +
            'was read against was note.md, so this call would act on a note you ' +
            `have not been shown. Send it on the next step, which reads ${DAILY} first.`,
        )
        expect(results[1].isRefusal()).toBe(true)
      })

      it('publishes a refused line for the second command', async () => {
        f.respondsWith(
          aToolTurn(
            f.commandOpening('daily-notes:goto-today'),
            f.commandOpening('daily-notes:goto-shopping'),
          ),
        )

        await f.engineOf().processUtterance('open my daily note and my shopping list')

        expect(f.steps.filter((step) => step.startsWith('Refused'))).toEqual([
          expect.stringContaining('One note per step'),
        ])
      })

      it('keeps the turn going rather than ending it stuck', async () => {
        f.respondsWith(
          aToolTurn(
            f.commandOpening('daily-notes:goto-today'),
            f.commandOpening('daily-notes:goto-shopping'),
          ),
        )

        const outcome = await f.engineOf().processUtterance('open both notes')

        expect(outcome.outcome).toEqual(Outcomes.success('done'))
      })
    })

    // Neither refusal reaches RepeatedRefusalCounter, which would otherwise end
    // the turn on the second identical one.
    describe('when commands in two successive steps each open a note', () => {
      it('publishes a turn move to each note, in order', async () => {
        f.opensANotePerCommand({
          'daily-notes:goto-today': DAILY,
          'daily-notes:goto-shopping': SHOPPING,
        })
        f.respondsWith(
          aToolTurn(f.commandOpening('daily-notes:goto-today')),
          aToolTurn(f.commandOpening('daily-notes:goto-shopping')),
        )

        await f.engineOf().processUtterance('open my daily note, then my shopping list')

        expect(f.turnMoves).toEqual([DAILY, SHOPPING])
      })
    })

    describe('when a batch runs three commands, each opening a note', () => {
      beforeEach(() => {
        f.opensANotePerCommand({
          'daily-notes:goto-today': DAILY,
          'daily-notes:goto-shopping': SHOPPING,
          'daily-notes:goto-archive': 'Lists/archive.md',
        })
        f.registry.withCommand('daily-notes:goto-archive', 'Open archive')
        f.noteLocator.withOpenNote('Lists/archive.md', new FakeEditor('# Archive\n'))
      })

      it('runs the first alone, so the second and third are both refused', async () => {
        f.respondsWith(
          aToolTurn(
            f.commandOpening('daily-notes:goto-today'),
            f.commandOpening('daily-notes:goto-shopping'),
            f.commandOpening('daily-notes:goto-archive'),
          ),
        )

        await f.engineOf().processUtterance('open all three')

        expect(f.registry.executed).toEqual(['daily-notes:goto-today'])
      })

      it('keeps the turn going, since neither refusal is recorded as repeated', async () => {
        f.respondsWith(
          aToolTurn(
            f.commandOpening('daily-notes:goto-today'),
            f.commandOpening('daily-notes:goto-shopping'),
            f.commandOpening('daily-notes:goto-archive'),
          ),
        )

        const outcome = await f.engineOf().processUtterance('open all three')

        expect(outcome.outcome).toEqual(Outcomes.success('done'))
      })
    })

    describe('when a command opens a note and an edit follows it in the batch', () => {
      beforeEach(() => {
        f.opensDailyNote()
      })

      it('refuses the edit, since the target moved ahead of it', async () => {
        f.respondsWith(aToolTurn(f.commandOpening('daily-notes:goto-today'), editsTheTarget()))

        await f.engineOf().processUtterance('open my daily note and add a line')

        const results = f.completeFn.mock.calls[1][0].filter((m: ChatMessage) => m.isToolResult())
        expect(results[1].content).toContain('One note per step')
      })

      it('leaves the note the step was read against unwritten', async () => {
        f.respondsWith(aToolTurn(f.commandOpening('daily-notes:goto-today'), editsTheTarget()))

        await f.engineOf().processUtterance('open my daily note and add a line')

        expect(f.editor.content).toBe('# Budget\n\nbody')
      })

      it('leaves the note the command opened unwritten', async () => {
        f.respondsWith(aToolTurn(f.commandOpening('daily-notes:goto-today'), editsTheTarget()))

        await f.engineOf().processUtterance('open my daily note and add a line')

        expect(f.dailyEditor.content).toBe('# Today\n\n## Meetings\n')
      })
    })

    describe('when an edit runs before the command that opens a note', () => {
      beforeEach(() => {
        f.opensDailyNote()
      })

      it('applies the edit, since nothing had moved when it was dispatched', async () => {
        f.respondsWith(aToolTurn(editsTheTarget(), f.commandOpening('daily-notes:goto-today')))

        await f.engineOf().processUtterance('add a line then open my daily note')

        expect(f.editor.content).toBe('# Budget\n\nbody\nx')
      })

      it('runs the command, since the edit moved nothing', async () => {
        f.respondsWith(aToolTurn(editsTheTarget(), f.commandOpening('daily-notes:goto-today')))

        await f.engineOf().processUtterance('add a line then open my daily note')

        expect(f.sessions.targetNote()).toBe(DAILY)
      })
    })
  })

  // A command that opened nothing moved no target, so the guard must not latch
  // on a call that merely might have moved one.
})
