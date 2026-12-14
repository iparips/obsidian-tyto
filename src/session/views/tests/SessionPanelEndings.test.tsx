import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, screen, waitFor } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'
import { Outcomes } from '../../../shared/models/outcome'
import { RetargetReport } from '../../session-listeners'
import { aTurnResult } from '../../../testUtils/builders'
import { SessionPanelHarness } from '../../../testUtils/session-panel-harness'
import { TurnEndingKind } from '../../../model'

describe('SessionPanel', () => {
  let harness: SessionPanelHarness

  beforeEach(() => {
    vi.clearAllMocks()
    harness = new SessionPanelHarness()
  })

  describe('when the turn comes back exhausted with a summary', () => {
    const RAN_OUT = 'Tyto ran out of steps for this turn after 20.'
    const SUMMARY = 'Changed three of five notes. Raise Turn step budget to 30.'

    beforeEach(() => {
      harness.processUtteranceFn.mockResolvedValue(
        aTurnResult(Outcomes.failure('chat', RAN_OUT), TurnEndingKind.Exhausted, SUMMARY),
      )
    })

    it('shows the summary above the ran-out line', async () => {
      harness.render()

      await userEvent.type(screen.getByLabelText('Instruction'), 'do it{Enter}')

      const summary = await screen.findByText(SUMMARY)
      const ranOut = screen.getByText(`chat failed: ${RAN_OUT}`)
      expect(summary.compareDocumentPosition(ranOut)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    })

    it('sends the notice the ran-out line alone', async () => {
      const notifyFailed = vi.fn()
      harness.render({ notifyFailed })

      await userEvent.type(screen.getByLabelText('Instruction'), 'do it{Enter}')

      expect(notifyFailed.mock.calls).toEqual([[RAN_OUT]])
    })
  })

  describe('when a turn runs a command or answers', () => {
    const answerListeners: ((report: { text: string; sources: string[] }) => void)[] = []
    const onAnswer = (listenerFn: (report: { text: string; sources: string[] }) => void) => {
      answerListeners.push(listenerFn)
      return () => answerListeners.splice(answerListeners.indexOf(listenerFn), 1)
    }

    beforeEach(() => {
      answerListeners.length = 0
    })

    it('renders the answer when one is reported', () => {
      harness.render({ onAnswer })

      act(() =>
        answerListeners.forEach((listenerFn) =>
          listenerFn({ text: 'It was 12k.', sources: ['Quotes/roofing.md'] }),
        ),
      )

      expect(screen.getByText('It was 12k.')).toBeDefined()
    })

    // The answer block is already on the panel by the time the turn ends, so
    // an entry written by the ending would be the same text a second time.
    describe('when the turn ends answered', () => {
      const anAnsweredTurn = (answer = 'It was 12k.') =>
        harness.processUtteranceFn.mockResolvedValue(
          aTurnResult(Outcomes.success(answer), TurnEndingKind.Answered),
        )

      const runATurn = async () => {
        await userEvent.type(screen.getByLabelText('Instruction'), 'what was it{Enter}')
      }

      it('writes no assistant entry', async () => {
        anAnsweredTurn()
        harness.render({ onAnswer })

        await runATurn()

        await waitFor(() => expect(screen.queryByText('It was 12k.')).toBeNull())
      })

      it('returns the panel to idle', async () => {
        anAnsweredTurn()
        harness.render({ onAnswer })

        await runATurn()

        await waitFor(() => expect(screen.getByRole('button', { name: 'Record' })).toBeTruthy())
      })

      it('notifies with the answer text', async () => {
        const notifySucceeded = vi.fn()
        anAnsweredTurn('The roofing quote was 12k.')
        harness.render({ onAnswer, notifySucceeded })

        await runATurn()

        await waitFor(() =>
          expect(notifySucceeded).toHaveBeenCalledWith('The roofing quote was 12k.'),
        )
      })
    })

    describe('when the turn ends replied', () => {
      it('writes the assistant entry, as today', async () => {
        harness.processUtteranceFn.mockResolvedValue(aTurnResult(Outcomes.success('made the edit')))
        harness.render({ onAnswer })

        await userEvent.type(screen.getByLabelText('Instruction'), 'do it{Enter}')

        await waitFor(() => expect(screen.getByText('made the edit')).toBeTruthy())
      })
    })
  })

  describe('when a turn runs low on steps', () => {
    it('renders a warning entry when a warning is reported', () => {
      let warn: (text: string) => void = () => undefined
      harness.render({
        onWarning: (listenerFn) => {
          warn = listenerFn
          return () => undefined
        },
      })

      act(() => warn('Tyto is taking longer than usual: 3 steps left this turn.'))

      expect(
        screen.getByText('Tyto is taking longer than usual: 3 steps left this turn.'),
      ).toBeTruthy()
    })
  })

  // The channel the header reads, so the header says which note the next turn
  // opens on. The timeline says nothing: the turn's target already names it.
  describe('when the session moves to a different note', () => {
    const renderRetargeting = () => {
      let retarget: (report: RetargetReport) => void = () => undefined
      harness.render({
        onTargetNoteChanged: (listenerFn) => {
          retarget = listenerFn
          return () => undefined
        },
      })
      return (path: string | null, movesTurn = false) => act(() => retarget({ path, movesTurn }))
    }

    it('renders no entry for a session move', () => {
      const retarget = renderRetargeting()

      retarget('Lists/todo.md')

      expect(screen.queryByText('Now editing todo.')).toBeNull()
    })

    // A tool that opened a note published its own step saying so, and moves the
    // open turn's target rather than leaving a line beside it.
    it('renders no entry for a turn move, since its step said so', () => {
      const retarget = renderRetargeting()

      retarget('Lists/todo.md', true)

      expect(screen.queryByText('Now editing todo.')).toBeNull()
    })
  })

  describe('when the user cancels a recording', () => {
    it('offers no retry afterwards, since the user chose to lose it', async () => {
      harness.transcribeFn.mockResolvedValue(Outcomes.failure('transcription', 'rate limited'))
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))
      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))
      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(screen.queryByLabelText('Retry transcription')).toBeNull()
    })
  })
})
