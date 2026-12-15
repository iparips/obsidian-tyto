import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'
import { Outcomes } from '../../../shared/models/outcome'
import { aTurnEnding } from '../../../testUtils/builders'
import { Utterance } from '../../../recorder'
import { SessionPanelHarness } from '../../../testUtils/session-panel-harness'

describe('SessionPanel', () => {
  let harness: SessionPanelHarness

  beforeEach(() => {
    vi.clearAllMocks()
    harness = new SessionPanelHarness()
  })

  describe('when a turn ends with the panel closed', () => {
    it('reports the summary when a turn finishes', async () => {
      const notifySucceeded = vi.fn()
      harness.render({ notifySucceeded })

      await userEvent.type(screen.getByLabelText('Instruction'), 'do it{Enter}')

      expect(notifySucceeded).toHaveBeenCalledWith('made the edit')
    })

    it('reports the message when a turn fails', async () => {
      const notifyFailed = vi.fn()
      harness.processUtteranceFn.mockResolvedValue(
        aTurnEnding(Outcomes.failure('chat', 'it broke')),
      )
      harness.render({ notifyFailed })

      await userEvent.type(screen.getByLabelText('Instruction'), 'do it{Enter}')

      expect(notifyFailed).toHaveBeenCalledWith('it broke')
    })

    it('reports nothing when the turn is cancelled, since the user stopped it', async () => {
      const notifySucceeded = vi.fn()
      const notifyFailed = vi.fn()
      harness.processUtteranceFn.mockResolvedValue(aTurnEnding(Outcomes.cancelled('chat', [])))
      harness.render({ notifySucceeded, notifyFailed })

      await userEvent.type(screen.getByLabelText('Instruction'), 'do it{Enter}')

      expect(notifySucceeded).not.toHaveBeenCalled()
      expect(notifyFailed).not.toHaveBeenCalled()
    })
  })

  describe('when a transcription fails', () => {
    const anUtterance = new Utterance(new Blob(['a']), 'audio/webm')

    const failTranscription = async () => {
      harness.transcribeFn.mockResolvedValue(Outcomes.failure('transcription', 'rate limited'))
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))
      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))
    }

    it('offers a retry when the failure lands', async () => {
      await failTranscription()

      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())
    })

    it('sends the same audio when the user retries', async () => {
      await failTranscription()
      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())
      harness.transcribeFn.mockClear()

      await userEvent.click(screen.getByLabelText('Retry transcription'))

      expect(harness.transcribeFn).toHaveBeenCalledWith(anUtterance.blob, 'audio/webm')
    })

    it('makes no new recording when the user retries', async () => {
      await failTranscription()
      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())
      const stops = (harness.recorder.stop as Mock).mock.calls.length

      await userEvent.click(screen.getByLabelText('Retry transcription'))

      expect((harness.recorder.stop as Mock).mock.calls).toHaveLength(stops)
    })

    it('runs the turn when the retry transcribes', async () => {
      await failTranscription()
      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())
      harness.transcribeFn.mockResolvedValue(Outcomes.success('spoken words'))

      await userEvent.click(screen.getByLabelText('Retry transcription'))

      await waitFor(() => expect(harness.processUtteranceFn).toHaveBeenCalledWith('spoken words'))
    })

    it('takes the control away when the retry transcribes', async () => {
      await failTranscription()
      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())
      harness.transcribeFn.mockResolvedValue(Outcomes.success('spoken words'))

      await userEvent.click(screen.getByLabelText('Retry transcription'))

      await waitFor(() => expect(screen.queryByLabelText('Retry transcription')).toBeNull())
    })

    it('keeps offering a retry when the retry fails too', async () => {
      await failTranscription()
      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())

      await userEvent.click(screen.getByLabelText('Retry transcription'))

      await waitFor(() => expect(screen.getAllByLabelText('Retry transcription')).toHaveLength(2))
    })

    it('takes the control away when the user records again', async () => {
      await failTranscription()
      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())

      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      expect(screen.queryByLabelText('Retry transcription')).toBeNull()
    })

    it('sends the new audio rather than the held one once a new recording is made', async () => {
      await failTranscription()
      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())
      const second = new Utterance(new Blob(['b']), 'audio/mp4')
      ;(harness.recorder.stop as Mock).mockResolvedValue(second)
      harness.transcribeFn.mockResolvedValue(Outcomes.success('said again'))

      await userEvent.click(screen.getByRole('button', { name: 'Record' }))
      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))

      await waitFor(() =>
        expect(harness.transcribeFn).toHaveBeenLastCalledWith(second.blob, 'audio/mp4'),
      )
    })

    it('offers a retry when the failure came from a backgrounded send', async () => {
      harness.transcribeFn.mockResolvedValue(Outcomes.failure('transcription', 'rate limited'))
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      harness.goToBackground()

      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())
    })
  })

  describe('when a chat failure lands', () => {
    it('offers no retry, since nothing but a transcription has audio behind it', async () => {
      harness.processUtteranceFn.mockResolvedValue(
        aTurnEnding(Outcomes.failure('chat', 'model unavailable')),
      )
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))

      await waitFor(() => expect(screen.getByText('chat failed: model unavailable')).toBeTruthy())
      expect(screen.queryByLabelText('Retry transcription')).toBeNull()
    })
  })
})
