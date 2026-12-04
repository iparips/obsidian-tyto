import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/preact'
import { useRecordingLevel } from '../useRecordingLevel'

// happy-dom has no Web Audio, so the graph reads a fake analyser. These cover
// the lifecycle, not the numbers: only a person with a microphone can say the
// bars follow a voice.
class FakeAnalyser {
  fftSize = 2048
  reading = 128

  getByteTimeDomainData(samples: Uint8Array): void {
    samples.fill(this.reading)
  }
}

class FakeAudioContext {
  static instances: FakeAudioContext[] = []
  readonly analyser = new FakeAnalyser()
  readonly close = vi.fn()
  readonly resume = vi.fn()
  sources = 0

  constructor() {
    FakeAudioContext.instances.push(this)
  }

  createAnalyser(): FakeAnalyser {
    return this.analyser
  }

  createMediaStreamSource(): { connect(): void; disconnect(): void } {
    this.sources += 1
    return { connect: () => undefined, disconnect: () => undefined }
  }
}

describe('useRecordingLevel', () => {
  let pendingFrames: (() => void)[]
  let stream: MediaStream | null

  const runFrame = () => act(() => pendingFrames.shift()?.())
  const openContexts = () =>
    FakeAudioContext.instances.filter((context) => !context.close.mock.calls.length)

  beforeEach(() => {
    FakeAudioContext.instances = []
    pendingFrames = []
    stream = { id: 'live' } as unknown as MediaStream
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal('requestAnimationFrame', (callbackFn: () => void) => {
      pendingFrames.push(callbackFn)
      return pendingFrames.length
    })
    vi.stubGlobal('cancelAnimationFrame', () => undefined)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const renderLevel = (reducedMotion = false) =>
    renderHook(() => useRecordingLevel(() => stream, reducedMotion))

  describe('when nothing has begun', () => {
    it('builds no audio context while the panel is idle', () => {
      renderLevel()

      expect(FakeAudioContext.instances).toEqual([])
    })
  })

  describe('when a recording begins', () => {
    it('builds one audio context at the gesture', () => {
      const { result } = renderLevel()

      act(() => result.current.begin())

      expect(openContexts()).toHaveLength(1)
    })

    it('reads the level from the analyser once a frame runs', () => {
      const { result } = renderLevel()
      act(() => result.current.begin())

      FakeAudioContext.instances[0].analyser.reading = 192
      runFrame()

      expect(result.current.level).toBe(0.5)
    })

    it('starts the trail at rest, so the strip has bars to draw before a reading', () => {
      const { result } = renderLevel()

      expect(result.current.levels.every((level) => level === 0)).toBe(true)
    })

    it('appends a reading to the trail, dropping the oldest', () => {
      const { result } = renderLevel()
      act(() => result.current.begin())
      const bars = result.current.levels.length

      FakeAudioContext.instances[0].analyser.reading = 192
      runFrame()

      expect(result.current.levels).toHaveLength(bars)
      expect(result.current.levels.at(-1)).toBe(0.5)
    })

    // A frame loop runs at the display's rate, which would fill the trail in
    // under half a second and leave it showing the last blink rather than a
    // trail.
    it('samples the trail on a clock rather than once a frame', () => {
      const { result } = renderLevel()
      act(() => result.current.begin())

      FakeAudioContext.instances[0].analyser.reading = 192
      runFrame()
      FakeAudioContext.instances[0].analyser.reading = 160
      runFrame()

      expect(result.current.levels.at(-1)).toBe(0.5)
      expect(result.current.level).toBe(0.25)
    })

    it('wires one source however many frames run', () => {
      const { result } = renderLevel()
      act(() => result.current.begin())

      runFrame()
      runFrame()

      expect(FakeAudioContext.instances[0].sources).toBe(1)
    })
  })

  describe('when the stream goes', () => {
    it('closes the context once the recorder answers nothing', () => {
      const { result } = renderLevel()
      act(() => result.current.begin())
      runFrame()

      stream = null
      runFrame()

      expect(openContexts()).toEqual([])
    })

    it('returns the level to rest once the recorder answers nothing', () => {
      const { result } = renderLevel()
      act(() => result.current.begin())
      FakeAudioContext.instances[0].analyser.reading = 192
      runFrame()

      stream = null
      runFrame()

      expect(result.current.level).toBe(0)
    })
  })

  describe('when the user has asked for reduced motion', () => {
    it('holds the level at rest while the stream is open', () => {
      const { result } = renderLevel(true)
      act(() => result.current.begin())

      FakeAudioContext.instances[0].analyser.reading = 192
      runFrame()

      expect(result.current.level).toBe(0)
    })

    it('counts the elapsed seconds, which carry the liveness instead', () => {
      vi.useFakeTimers({ toFake: ['Date'] })
      const { result } = renderLevel(true)
      act(() => result.current.begin())

      vi.advanceTimersByTime(3000)
      runFrame()

      expect(result.current.elapsedSeconds).toBe(3)
      vi.useRealTimers()
    })
  })

  describe('when the stream has not arrived yet', () => {
    it('keeps the loop running while getUserMedia is still resolving', () => {
      stream = null
      const { result } = renderLevel()
      act(() => result.current.begin())

      runFrame()

      expect(openContexts()).toHaveLength(1)
    })

    it('counts the clock once the stream arrives', () => {
      vi.useFakeTimers({ toFake: ['Date'] })
      stream = null
      const { result } = renderLevel()
      act(() => result.current.begin())
      runFrame()

      stream = { id: 'live' } as unknown as MediaStream
      vi.advanceTimersByTime(2000)
      runFrame()

      expect(result.current.elapsedSeconds).toBe(2)
      vi.useRealTimers()
    })
  })

  describe('when no stream ever arrives', () => {
    it('closes the context rather than looping on a refused microphone', () => {
      vi.useFakeTimers({ toFake: ['Date'] })
      stream = null
      const { result } = renderLevel()
      act(() => result.current.begin())

      vi.advanceTimersByTime(31_000)
      runFrame()

      expect(openContexts()).toEqual([])
      vi.useRealTimers()
    })
  })

  describe('when the platform has no Web Audio', () => {
    it('still counts the clock, so a recording runs without a meter', () => {
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.stubGlobal('AudioContext', undefined)
      const { result } = renderLevel()

      act(() => result.current.begin())
      vi.advanceTimersByTime(4000)
      runFrame()

      expect(result.current.elapsedSeconds).toBe(4)
      vi.useRealTimers()
    })
  })

  describe('when the panel unmounts', () => {
    it('closes the context so the microphone is not left graphed', async () => {
      const { result, unmount } = renderLevel()
      act(() => result.current.begin())

      unmount()

      await waitFor(() => expect(openContexts()).toEqual([]))
    })
  })
})
