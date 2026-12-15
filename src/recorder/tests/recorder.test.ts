import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Recorder } from '../recorder'
import { Outcomes } from '../../shared/models/outcome'

class FakeMediaRecorder {
  static instances: FakeMediaRecorder[] = []
  static supportedTypes: string[] = ['audio/webm', 'audio/mp4', 'audio/aac']
  static isTypeSupported = (type: string) => FakeMediaRecorder.supportedTypes.includes(type)
  /* eslint-disable @typescript-eslint/naming-convention -- MediaRecorder's own names */
  onstop: (() => void) | null = null
  ondataavailable: ((event: { data: Blob }) => void) | null = null
  /* eslint-enable @typescript-eslint/naming-convention -- end of the faked names */
  mimeType = 'audio/webm'

  constructor(
    public stream: { getTracks(): { stop(): void }[] },
    public options?: { mimeType: string },
  ) {
    FakeMediaRecorder.instances.push(this)
  }

  start(): void {}

  stop(): void {
    this.ondataavailable?.({ data: new Blob(['chunk'], { type: 'audio/webm' }) })
    this.onstop?.()
  }
}

describe('Recorder', () => {
  let trackStop: ReturnType<typeof vi.fn>
  let getUserMedia: ReturnType<typeof vi.fn>
  let recorder: Recorder

  beforeEach(() => {
    FakeMediaRecorder.instances = []
    FakeMediaRecorder.supportedTypes = ['audio/webm', 'audio/mp4', 'audio/aac']
    trackStop = vi.fn()
    getUserMedia = vi.fn().mockResolvedValue({ getTracks: () => [{ stop: trackStop }] })
    vi.stubGlobal('MediaRecorder', FakeMediaRecorder)
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } })
    recorder = new Recorder()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('when recording completes', () => {
    it('resolves with blob and mime type when stop is called', async () => {
      await recorder.start()

      const utterance = await recorder.stop()

      expect(utterance.mimeType).toBe('audio/webm')
      expect(utterance.blob.size).toBeGreaterThan(0)
    })
  })

  describe('when choosing a mime type', () => {
    const chosenOptions = () => FakeMediaRecorder.instances[0].options

    it('picks audio/webm when it is the first supported type', async () => {
      await recorder.start()

      expect(chosenOptions()).toEqual({ mimeType: 'audio/webm' })
    })

    it('falls back to audio/mp4 when webm is unsupported', async () => {
      FakeMediaRecorder.supportedTypes = ['audio/mp4', 'audio/aac']

      await recorder.start()

      expect(chosenOptions()).toEqual({ mimeType: 'audio/mp4' })
    })

    it('falls back to the browser default when no listed type is supported', async () => {
      FakeMediaRecorder.supportedTypes = []

      await recorder.start()

      expect(chosenOptions()).toBeUndefined()
    })
  })

  describe('when permission is denied', () => {
    it('returns a transcription-step failure when mic permission is denied', async () => {
      getUserMedia.mockRejectedValue(new Error('denied'))

      const outcome = await recorder.start()

      expect(outcome).toEqual(
        Outcomes.failure('transcription', 'microphone unavailable: Error: denied'),
      )
    })
  })

  describe('when the stream is read', () => {
    it('answers the stream it is recording while a recording runs', async () => {
      await recorder.start()

      expect(recorder.stream()).toBe(FakeMediaRecorder.instances[0].stream)
    })

    it('answers nothing before a recording has started', () => {
      expect(recorder.stream()).toBeNull()
    })

    it('answers nothing once a recording has stopped', async () => {
      await recorder.start()
      await recorder.stop()

      expect(recorder.stream()).toBeNull()
    })
  })

  describe('when recording is cancelled', () => {
    it('discards the recording when cancel is called', async () => {
      await recorder.start()

      recorder.cancel()

      expect(trackStop).toHaveBeenCalled()
      const utterance = await recorder.stop()
      expect(utterance.blob.size).toBe(0)
    })
  })
})
