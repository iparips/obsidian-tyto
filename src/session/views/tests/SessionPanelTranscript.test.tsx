import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'
import { SessionPanel, RecorderPort, SessionPanelProps } from '../SessionPanel'
import { Attempt, Outcomes } from '../../../shared/models/outcome'
import { DEFAULT_SETTINGS } from '../../../settings'
import { TurnResult } from '../../../engine'
import { aClock, aTurnResult } from '../../../testUtils/builders'
import { Utterance } from '../../../recorder'
import { TranscriptSource } from '../../transcript/models/transcript-source'
import { TranscriptRecord } from '../../transcript/models/record/transcript-record'

// The panel supplies what the user saw and the builder supplies what the model
// was sent, so this is the one case that holds the two halves together.
describe('SessionPanel transcript copy', () => {
  let recorder: RecorderPort
  let transcribe: Mock<(blob: Blob, mimeType: string) => Promise<Attempt<string>>>
  let processUtterance: Mock<(text: string) => Promise<TurnResult>>
  let writeText: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.clearAllMocks()
    recorder = {
      start: vi.fn().mockResolvedValue(Outcomes.success(undefined)),
      stop: vi.fn().mockResolvedValue(new Utterance(new Blob(['a']), 'audio/webm')),
      cancel: vi.fn(),
      stream: vi.fn().mockReturnValue(null),
    }
    transcribe = vi.fn()
    processUtterance = vi.fn().mockResolvedValue(aTurnResult(Outcomes.success('made the edit')))
    writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  })

  const renderPanel = (overrides: Partial<SessionPanelProps> = {}) =>
    render(
      <SessionPanel
        noteName="note"
        recorder={recorder}
        transcribe={transcribe}
        processUtterance={processUtterance}
        onObsidianBackgrounded={() => () => undefined}
        transcriptOf={(entries) =>
          new TranscriptSource(
            {
              copiedAt: new Date(2026, 8, 10, 15, 25),
              pluginVersion: '0.1.0',
              notePath: 'a.md',
              settings: DEFAULT_SETTINGS,
            },
            entries,
            [],
            new TranscriptRecord([], [], []),
          )
        }
        {...overrides}
      />,
    )

  const sayIt = async () => {
    await userEvent.type(screen.getByRole('textbox'), 'rename it')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(screen.getByText('made the edit')).toBeTruthy())
  }

  it('offers no Copy button while the setting is off', async () => {
    renderPanel({ settings: DEFAULT_SETTINGS })

    await sayIt()

    expect(screen.queryByRole('button', { name: 'Copy transcript' })).toBeNull()
  })

  it('copies the session the panel is showing when the setting is on', async () => {
    renderPanel({ settings: { ...DEFAULT_SETTINGS, transcriptCopyEnabled: true } })
    await sayIt()

    await userEvent.click(screen.getByRole('button', { name: 'Copy transcript' }))

    expect(writeText).toHaveBeenCalledTimes(1)
    const copied = writeText.mock.calls[0][0] as string
    expect(copied).toContain('# Tyto session transcript')
    expect(copied).toContain('Utterance: rename it')
    expect(copied).toContain('Reply: made the edit')
  })

  it('offers nothing to copy before the first entry lands', () => {
    renderPanel({ settings: { ...DEFAULT_SETTINGS, transcriptCopyEnabled: true } })

    expect(screen.getByRole('button', { name: 'Copy transcript' }).hasAttribute('disabled')).toBe(
      true,
    )
  })

  describe('when the utterance was spoken', () => {
    const copyEnabled = { ...DEFAULT_SETTINGS, transcriptCopyEnabled: true }

    const speakIt = async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Record' }))
      await userEvent.click(screen.getByRole('button', { name: 'Send recording' }))
    }

    const copyTranscript = async (): Promise<string> => {
      await userEvent.click(screen.getByRole('button', { name: 'Copy transcript' }))
      return writeText.mock.calls[0][0] as string
    }

    const aFailedTranscription = () =>
      Outcomes.failure<string>('transcription', 'API responded 503: upstream timeout')

    it('names the transcription time under the utterance', async () => {
      transcribe.mockResolvedValue(Outcomes.success('add bananas'))
      renderPanel({ settings: copyEnabled, nowMsFn: aClock(0, 1800) })
      await speakIt()
      await waitFor(() => expect(screen.getByText('made the edit')).toBeTruthy())

      const copied = await copyTranscript()

      expect(copied).toContain('Utterance: add bananas\nTranscription: 1.8 s')
    })

    it('names the transcription time under the error when the call failed', async () => {
      transcribe.mockResolvedValue(aFailedTranscription())
      renderPanel({ settings: copyEnabled, nowMsFn: aClock(0, 12000) })
      await speakIt()
      await waitFor(() => expect(screen.getByLabelText('Retry transcription')).toBeTruthy())

      const copied = await copyTranscript()

      expect(copied).toContain(
        'Error (transcription): API responded 503: upstream timeout\nTranscription: 12.0 s',
      )
    })

    it('times the retried call alone, not the sum of both', async () => {
      transcribe
        .mockResolvedValueOnce(aFailedTranscription())
        .mockResolvedValueOnce(Outcomes.success('add bananas'))
      renderPanel({ settings: copyEnabled, nowMsFn: aClock(0, 12000, 20000, 21800) })
      await speakIt()
      await userEvent.click(await screen.findByLabelText('Retry transcription'))
      await waitFor(() => expect(screen.getByText('made the edit')).toBeTruthy())

      const copied = await copyTranscript()

      expect(copied).toContain('Utterance: add bananas\nTranscription: 1.8 s')
    })

    it('transcribes and runs the turn as before when no clock is given', async () => {
      transcribe.mockResolvedValue(Outcomes.success('add bananas'))
      renderPanel()

      await speakIt()

      await waitFor(() => expect(processUtterance).toHaveBeenCalledWith('add bananas'))
    })
  })

  describe('when the utterance was typed', () => {
    it('names no transcription time', async () => {
      renderPanel({ settings: { ...DEFAULT_SETTINGS, transcriptCopyEnabled: true } })
      await sayIt()

      await userEvent.click(screen.getByRole('button', { name: 'Copy transcript' }))

      expect(writeText.mock.calls[0][0] as string).not.toContain('Transcription:')
    })
  })
})
