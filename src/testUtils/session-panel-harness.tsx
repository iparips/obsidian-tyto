import { Mock, vi } from 'vitest'
import { act, render, RenderResult } from '@testing-library/preact'
import { RecorderPort, SessionPanel, SessionPanelProps } from '../session/views/SessionPanel'
import { Utterance } from '../recorder'
import { Attempt, Outcomes } from '../shared/models/outcome'
import { TurnEnding } from '../engine'
import { aTurnEnding } from './builders'

// A SessionPanel over the props every panel test needs: a recorder that hands
// back audio, a transcription that hears "spoken words", and a turn that succeeds.
export class SessionPanelHarness {
  readonly recorder: RecorderPort = {
    start: vi.fn().mockResolvedValue(Outcomes.success(undefined)),
    stop: vi.fn().mockResolvedValue(new Utterance(new Blob(['a']), 'audio/webm')),
    cancel: vi.fn(),
    stream: vi.fn().mockReturnValue(null),
  }
  readonly transcribeFn: Mock<(blob: Blob, mimeType: string) => Promise<Attempt<string>>> = vi
    .fn()
    .mockResolvedValue(Outcomes.success('spoken words'))
  readonly processUtteranceFn: Mock<(text: string) => Promise<TurnEnding>> = vi
    .fn()
    .mockResolvedValue(aTurnEnding(Outcomes.success('made the edit')))
  private readonly hiddenListeners: (() => void)[] = []

  render(overrides: Partial<SessionPanelProps> = {}): RenderResult {
    return render(
      <SessionPanel
        noteName="note"
        recorder={this.recorder}
        transcribe={this.transcribeFn}
        processUtterance={this.processUtteranceFn}
        onObsidianBackgrounded={(listenerFn) => this.onBackgrounded(listenerFn)}
        {...overrides}
      />,
    )
  }

  goToBackground(): void {
    act(() => this.hiddenListeners.forEach((listenerFn) => listenerFn()))
  }

  private onBackgrounded(listenerFn: () => void): () => void {
    this.hiddenListeners.push(listenerFn)
    return () => this.hiddenListeners.splice(this.hiddenListeners.indexOf(listenerFn), 1)
  }
}
