import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { Outcomes } from '../../../shared/models/outcome'
import { ChatProvider, OfferedTools } from '../../../model'
import { TokenUsage } from '../../../model/providers/models/token-usage'
import { NoChunkArrived } from '../../../model/providers/models/stream-timing'
import { aClock, aTextTurn } from '../../../testUtils/builders'
import { aProgressPublisher } from '../../../testUtils/engine/progress-publisher-builder'
import { FakeTranscriptWriter } from '../../../testUtils/transcript-writing/fake-transcript-writer'
import { WrittenCallEnd } from '../../../testUtils/transcript-writing/written-call-end'
import { ModelCaller } from '../model-caller'

describe('ModelCaller', () => {
  let complete: Mock<ChatProvider['complete']>
  let events: string[]
  let transcript: FakeTranscriptWriter
  let caller: ModelCaller

  beforeEach(() => {
    complete = vi.fn()
    events = []
    transcript = new FakeTranscriptWriter()
    caller = new ModelCaller(
      { complete },
      aProgressPublisher({
        publishModelCallStarted: () => events.push('started'),
        publishModelCallEnded: (durationMs) => events.push(`ended ${durationMs}`),
      }),
      transcript,
      aClock(1000, 4500),
    )
  })

  const call = (signal = new AbortController().signal) =>
    caller.call([], OfferedTools.of([], 'none'), signal)

  describe('when the provider answers', () => {
    beforeEach(() => {
      complete.mockResolvedValue(
        Outcomes.success(aTextTurn('Done.').withUsage(new TokenUsage(10, 2))),
      )
    })

    it('publishes the start, then the end with the duration between two clock readings', async () => {
      await call()

      expect(events).toEqual(['started', 'ended 3500'])
    })

    it('records the call ended with the answer usage', async () => {
      await call()

      expect(transcript.callsEnded).toEqual([
        new WrittenCallEnd(3500, new TokenUsage(10, 2), new NoChunkArrived()),
      ])
    })

    it('passes the signal and the tool choice to the provider', async () => {
      const signal = new AbortController().signal

      await call(signal)

      expect(complete).toHaveBeenCalledExactlyOnceWith(
        [],
        OfferedTools.of([], 'none'),
        signal,
        expect.anything(),
      )
    })
  })

  describe('when the provider fails', () => {
    it('records the call ended with no usage', async () => {
      complete.mockResolvedValue(Outcomes.failure('chat', 'API responded 500: boom'))

      await call()

      expect(transcript.callsEnded).toEqual([new WrittenCallEnd(3500, null, new NoChunkArrived())])
    })
  })
})
