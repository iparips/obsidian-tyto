import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { act, screen, waitFor } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'
import { Outcomes } from '../../../shared/models/outcome'
import { RetargetReport } from '../../session-listeners'
import { TurnEnding } from '../../../engine'
import { aTurnEnding } from '../../../testUtils/builders'
import { SessionPanelHarness } from '../../../testUtils/session-panel-harness'

describe('SessionPanel', () => {
  let harness: SessionPanelHarness

  beforeEach(() => {
    vi.clearAllMocks()
    harness = new SessionPanelHarness()
  })

  describe('when cancelling', () => {
    let cancelTurn: Mock<() => void>
    let resolveTurn: (value: TurnEnding) => void

    beforeEach(() => {
      cancelTurn = vi.fn()
      resolveTurn = () => undefined
      harness.processUtteranceFn.mockReturnValue(
        new Promise<TurnEnding>((resolveFn) => (resolveTurn = resolveFn)),
      )
    })

    const startTurn = async () => {
      harness.render({ cancelTurn })
      await userEvent.type(screen.getByRole('textbox', { name: 'Instruction' }), 'do it')
      await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    }

    it('renders Cancel in place of Send when a turn is thinking', async () => {
      await startTurn()

      expect(screen.getByRole('button', { name: 'Cancel' })).toBeTruthy()

      resolveTurn(aTurnEnding(Outcomes.success('ok')))
      await waitFor(() => expect(screen.getByText('ok')).toBeTruthy())
    })

    it('cancels the turn when Cancel is clicked while thinking', async () => {
      await startTurn()

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(cancelTurn).toHaveBeenCalled()

      resolveTurn(aTurnEnding(Outcomes.cancelled('chat')))
      await waitFor(() => expect(screen.getByText(/Stopped/)).toBeTruthy())
    })

    it('disables Cancel once clicked, so a second click does nothing', async () => {
      await startTurn()

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(screen.getByRole('button', { name: 'Cancel' }).hasAttribute('disabled')).toBe(true)

      resolveTurn(aTurnEnding(Outcomes.cancelled('chat')))
      await waitFor(() => expect(screen.getByText(/Stopped/)).toBeTruthy())
    })

    it('names the notes the turn wrote when the cancellation lands', async () => {
      await startTurn()
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      resolveTurn(aTurnEnding(Outcomes.cancelled('chat', ['Journal/day.md'])))

      await waitFor(() =>
        expect(screen.getByText('Stopped. Already changed: Journal/day.md')).toBeTruthy(),
      )
    })

    it('says nothing changed when the turn wrote no note', async () => {
      await startTurn()
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      resolveTurn(aTurnEnding(Outcomes.cancelled('chat')))

      await waitFor(() => expect(screen.getByText('Stopped. Nothing was changed.')).toBeTruthy())
    })

    it('returns to Send once the cancellation lands, so the next utterance can go', async () => {
      await startTurn()
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      resolveTurn(aTurnEnding(Outcomes.cancelled('chat')))

      await waitFor(() => expect(screen.getByRole('button', { name: 'Send' })).toBeTruthy())
    })
  })

  describe('when the panel is idle', () => {
    it('renders Send rather than Cancel', () => {
      harness.render()

      expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull()
    })
  })

  // D4: the note left the header, since a target belongs to the turn that chose
  // it and a header naming one cannot say which utterance it belongs to.
  describe('when the panel is rendered', () => {
    it('names no note in the header, whatever the session is on', () => {
      const { container } = harness.render({ notePath: 'Journal/note.md' })

      expect(container.querySelector('.tyto-header-target')).toBeNull()
      expect(screen.queryByLabelText('Note path')).toBeNull()
    })
  })

  describe('when a turn names the note it is writing to', () => {
    const targetListeners: ((report: RetargetReport) => void)[] = []
    const onTargetNoteChanged = (listenerFn: (report: RetargetReport) => void) => {
      targetListeners.push(listenerFn)
      return () => targetListeners.splice(targetListeners.indexOf(listenerFn), 1)
    }
    const retargetTo = (path: string | null, movesTurn = true) =>
      act(() => targetListeners.forEach((listenerFn) => listenerFn({ path, movesTurn })))

    const speak = async () => {
      await userEvent.type(screen.getByRole('textbox'), 'add milk')
      await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    }

    beforeEach(() => {
      targetListeners.length = 0
    })

    // D5: most utterances name no note, and the session's note is the answer
    // for those rather than a guess.
    it('names the session note the turn started on', async () => {
      harness.processUtteranceFn.mockReturnValue(new Promise(() => undefined))
      harness.render({ notePath: 'Lists/todo.md' })

      await speak()

      expect(screen.getByText('Edit target: todo')).toBeTruthy()
      expect(screen.getByText('Lists/todo.md')).toBeTruthy()
    })

    // A turn resolves its target from what the user said, so showing it above
    // the utterance claims the note was settled before they spoke.
    it('shows the target below the utterance rather than above it', async () => {
      harness.processUtteranceFn.mockReturnValue(new Promise(() => undefined))
      const { container } = harness.render({ notePath: 'Lists/todo.md' })

      await speak()

      const text = container.textContent ?? ''
      expect(text.indexOf('add milk')).toBeLessThan(text.indexOf('Edit target: todo'))
    })

    // A weekly note's name repeats every week, so the name alone does not say
    // which note a turn edited. The path under it does.
    it('shows the whole path under the name', async () => {
      harness.processUtteranceFn.mockReturnValue(new Promise(() => undefined))
      harness.render({ notePath: '1 - Journal/Weekly/Week-38/shopping-list.md' })

      await speak()

      expect(screen.getByText('1 - Journal/Weekly/Week-38/shopping-list.md')).toBeTruthy()
    })

    it('names no note when the session is on none', async () => {
      harness.processUtteranceFn.mockReturnValue(new Promise(() => undefined))
      harness.render({ noteName: null, notePath: null })

      await speak()

      expect(screen.getByText('Edit target: no note')).toBeTruthy()
    })

    it('names the new note once a tool opens one mid-turn', async () => {
      harness.processUtteranceFn.mockReturnValue(new Promise(() => undefined))
      harness.render({ notePath: 'Lists/todo.md', onTargetNoteChanged })
      await speak()

      retargetTo('Lists/shopping.md')

      expect(screen.getByText('Edit target: shopping')).toBeTruthy()
      expect(screen.getByText('Lists/shopping.md')).toBeTruthy()
    })

    // The running turn keeps writing to its own note, so only the next turn
    // follows the session (D4).
    it('keeps the running turn naming its note when the session moves mid-turn', async () => {
      harness.processUtteranceFn.mockReturnValue(new Promise(() => undefined))
      harness.render({ notePath: 'Lists/todo.md', onTargetNoteChanged })
      await speak()

      retargetTo('Lists/shopping.md', false)

      expect(screen.getByText('Edit target: todo')).toBeTruthy()
      expect(screen.queryByText('Edit target: shopping')).toBeNull()
    })

    it('leaves an earlier turn naming the note it wrote to', async () => {
      harness.render({ notePath: 'Lists/todo.md', onTargetNoteChanged })
      await speak()

      retargetTo('Lists/shopping.md', false)
      await speak()

      expect(screen.getAllByText('Edit target: todo')).toHaveLength(1)
      expect(screen.getAllByText('Edit target: shopping')).toHaveLength(1)
    })
  })
})
