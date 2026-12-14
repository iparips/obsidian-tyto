import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, screen, waitFor } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'
import { Attempt, Outcomes } from '../../../shared/models/outcome'
import { TurnResult } from '../../../engine'
import { aTurnResult } from '../../../testUtils/builders'
import { SessionPanelHarness } from '../../../testUtils/session-panel-harness'

describe('SessionPanel', () => {
  let harness: SessionPanelHarness

  beforeEach(() => {
    vi.clearAllMocks()
    harness = new SessionPanelHarness()
  })

  describe('when using the mic', () => {
    it('transitions to recording when the mic button is clicked in idle', async () => {
      harness.render()

      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      expect(screen.getByRole('button', { name: 'Send recording' })).toBeTruthy()
    })

    it('carries the accent colour on the record button while recording', async () => {
      harness.render()

      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      expect(screen.getByRole('button', { name: 'Send recording' }).className).toBe(
        'tyto-recording-button',
      )
    })

    it('leaves the record button unaccented while idle', () => {
      harness.render()

      expect(screen.getByRole('button', { name: 'Record' }).className).toBe('')
    })

    it('shows the recording strip in the history while recording', async () => {
      harness.render()

      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      expect(screen.getByLabelText('Recording')).toBeTruthy()
    })

    it('transitions to transcribing when the mic is clicked while recording', async () => {
      let resolveTranscribe: (value: Attempt<string>) => void = () => undefined
      harness.transcribeFn.mockReturnValue(
        new Promise<Attempt<string>>((resolveFn) => (resolveTranscribe = resolveFn)),
      )
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))

      expect(screen.getByRole('button', { name: 'Record' }).hasAttribute('disabled')).toBe(true)
      resolveTranscribe(Outcomes.success('spoken words'))
      await waitFor(() => expect(screen.getByText('made the edit')).toBeTruthy())
    })

    it('returns to idle when cancel is clicked while recording', async () => {
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(harness.recorder.cancel).toHaveBeenCalled()
      expect(screen.getByRole('button', { name: 'Record' }).hasAttribute('disabled')).toBe(false)
    })

    it('renders Cancel in place of Send while recording', async () => {
      harness.render()

      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      expect(screen.queryByRole('button', { name: 'Send' })).toBeNull()
    })

    it('offers one cancel button while recording, since one covers both', async () => {
      harness.render()

      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      expect(screen.getAllByRole('button', { name: 'Cancel' })).toHaveLength(1)
    })

    it('says nothing in the panel when a cancel discarded only a recording', async () => {
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(screen.queryByText(/Stopped/)).toBeNull()
    })

    it('renders a user entry when the transcript arrives', async () => {
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))

      await waitFor(() => expect(screen.getByText('spoken words')).toBeTruthy())
    })

    it('renders an assistant entry when the turn summary arrives', async () => {
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))

      await waitFor(() => expect(screen.getByText('made the edit')).toBeTruthy())
    })

    it('renders an error entry naming the step when an outcome fails', async () => {
      harness.processUtteranceFn.mockResolvedValue(
        aTurnResult(Outcomes.failure('chat', 'model unavailable')),
      )
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))

      await waitFor(() => expect(screen.getByText('chat failed: model unavailable')).toBeTruthy())
    })

    it('starts no turn when the transcript came back with nothing said', async () => {
      harness.transcribeFn.mockResolvedValue(Outcomes.success('   '))
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))

      await waitFor(() => expect(screen.getByRole('button', { name: 'Record' })).toBeTruthy())
      expect(harness.processUtteranceFn).not.toHaveBeenCalled()
    })

    it('leaves the history empty when the transcript came back with nothing said', async () => {
      harness.transcribeFn.mockResolvedValue(Outcomes.success(''))
      const { container } = harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))

      await waitFor(() => expect(screen.getByRole('button', { name: 'Record' })).toBeTruthy())
      expect(container.querySelectorAll('.tyto-history > *')).toHaveLength(0)
    })
  })

  describe('when starting a new session', () => {
    it('calls startNewSession when the button is clicked in idle', async () => {
      const startNewSession = vi.fn()
      harness.render({ startNewSession })

      await userEvent.click(screen.getByRole('button', { name: 'Reset session' }))

      expect(startNewSession).toHaveBeenCalled()
    })

    it('omits the button when no startNewSession is given', () => {
      harness.render()

      expect(screen.queryByRole('button', { name: 'Reset session' })).toBeNull()
    })

    it('disables the button while recording', async () => {
      harness.render({ startNewSession: vi.fn() })
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      const button = screen.getByRole('button', { name: 'Reset session' })

      expect(button.hasAttribute('disabled')).toBe(true)
    })
  })

  describe('when the document becomes hidden', () => {
    it('stops rather than cancels when hidden while recording', async () => {
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      harness.goToBackground()

      expect(harness.recorder.stop).toHaveBeenCalled()
      expect(harness.recorder.cancel).not.toHaveBeenCalled()
      await waitFor(() => expect(screen.getByText('made the edit')).toBeTruthy())
    })

    it('runs the turn on what was captured when hidden while recording', async () => {
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      harness.goToBackground()

      await waitFor(() => expect(harness.processUtteranceFn).toHaveBeenCalledWith('spoken words'))
    })

    it('puts the words in the history when hidden while recording', async () => {
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      harness.goToBackground()

      await waitFor(() => expect(screen.getByText('spoken words')).toBeTruthy())
    })

    it('announces nothing, since the turn is the record', async () => {
      harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      harness.goToBackground()

      await waitFor(() => expect(screen.getByText('made the edit')).toBeTruthy())
      expect(screen.queryByText(/discarded/)).toBeNull()
    })

    it('leaves the recorder alone when hidden while idle', () => {
      harness.render()

      harness.goToBackground()

      expect(harness.recorder.stop).not.toHaveBeenCalled()
      expect(harness.recorder.cancel).not.toHaveBeenCalled()
    })
  })

  describe('when the panel unmounts', () => {
    it('stops rather than cancels when unmounted while recording', async () => {
      const panel = harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await act(async () => panel.unmount())

      expect(harness.recorder.stop).toHaveBeenCalled()
      expect(harness.recorder.cancel).not.toHaveBeenCalled()
    })

    it('runs the turn on what was captured when unmounted while recording', async () => {
      const panel = harness.render()
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))

      await act(async () => panel.unmount())

      await waitFor(() => expect(harness.processUtteranceFn).toHaveBeenCalledWith('spoken words'))
    })

    it('leaves the recorder alone when unmounted while idle', async () => {
      const panel = harness.render()

      await act(async () => panel.unmount())

      expect(harness.recorder.stop).not.toHaveBeenCalled()
      expect(harness.recorder.cancel).not.toHaveBeenCalled()
    })
  })

  describe('when typing', () => {
    it('offers no send button while a turn is thinking', async () => {
      let resolveTurn: (value: TurnResult) => void = () => undefined
      harness.processUtteranceFn.mockReturnValue(
        new Promise<TurnResult>((resolveFn) => (resolveTurn = resolveFn)),
      )
      harness.render()
      await userEvent.type(screen.getByRole('textbox', { name: 'Instruction' }), 'do it')

      await userEvent.click(screen.getByRole('button', { name: 'Send' }))

      expect(screen.queryByRole('button', { name: 'Send' })).toBeNull()
      resolveTurn(aTurnResult(Outcomes.success('ok')))
      await waitFor(() => expect(screen.getByText('ok')).toBeTruthy())
    })

    it('submits typed text when send is clicked in idle', async () => {
      harness.render()
      await userEvent.type(screen.getByRole('textbox', { name: 'Instruction' }), 'rename heading')

      await userEvent.click(screen.getByRole('button', { name: 'Send' }))

      await waitFor(() => expect(harness.processUtteranceFn).toHaveBeenCalledWith('rename heading'))
    })

    it('sends the typed text on Enter while idle, with the field still focused', async () => {
      harness.render()

      await userEvent.type(
        screen.getByRole('textbox', { name: 'Instruction' }),
        'rename heading{Enter}',
      )

      await waitFor(() => expect(harness.processUtteranceFn).toHaveBeenCalledWith('rename heading'))
    })
  })
})
