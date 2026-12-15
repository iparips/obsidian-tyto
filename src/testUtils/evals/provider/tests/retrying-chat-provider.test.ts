import { afterEach, describe, expect, it, vi } from 'vitest'
import { RetryingChatProvider } from '../retrying-chat-provider'
import {
  ChatProvider,
  ChatStreamListener,
  ChatTurn,
  OfferedTools,
} from '../../../../model/providers/types'
import { Outcome, Outcomes } from '../../../../shared/models/outcome'
import { aTextTurn } from '../../../builders'

const answering = (...outcomes: Outcome<ChatTurn>[]) => {
  const complete = vi.fn<ChatProvider['complete']>()
  outcomes.forEach((outcome) => complete.mockResolvedValueOnce(outcome))
  return complete
}

const failed = (status: number) =>
  Outcomes.failure<ChatTurn>('chat', `API responded ${status}: slow down`)

describe('RetryingChatProvider', () => {
  describe('complete', () => {
    const SUCCESS = Outcomes.success(aTextTurn('done'))

    it('returns a success at once', async () => {
      const waitFn = vi.fn(() => Promise.resolve())

      const outcome = await new RetryingChatProvider(
        { complete: answering(SUCCESS) },
        waitFn,
      ).complete([], OfferedTools.of([]))

      expect(waitFn).not.toHaveBeenCalled()
      expect(outcome).toBe(SUCCESS)
    })

    it('returns the success after one wait when a 429 comes first', async () => {
      const waitFn = vi.fn(() => Promise.resolve())

      const outcome = await new RetryingChatProvider(
        { complete: answering(failed(429), SUCCESS) },
        waitFn,
      ).complete([], OfferedTools.of([]))

      expect(waitFn).toHaveBeenCalledWith(2000)
      expect(outcome).toBe(SUCCESS)
    })

    it('retries a 500 like a 429', async () => {
      const outcome = await new RetryingChatProvider(
        { complete: answering(failed(500), SUCCESS) },
        () => Promise.resolve(),
      ).complete([], OfferedTools.of([]))

      expect(outcome).toBe(SUCCESS)
    })

    it('returns a 400 at once, since a retry cannot fix the request', async () => {
      const complete = answering(failed(400), SUCCESS)

      await new RetryingChatProvider({ complete }, () => Promise.resolve()).complete(
        [],
        OfferedTools.of([]),
      )

      expect(complete).toHaveBeenCalledTimes(1)
    })

    it('relays the last failure once the retries are spent', async () => {
      const last = failed(503)
      const waitFn = vi.fn(() => Promise.resolve())

      const outcome = await new RetryingChatProvider(
        { complete: answering(failed(429), failed(429), failed(429), last) },
        waitFn,
      ).complete([], OfferedTools.of([]))

      expect(waitFn.mock.calls).toEqual([[2000], [4000], [8000]])
      expect(outcome).toBe(last)
    })

    it('returns a cancelled outcome at once', async () => {
      const complete = answering(Outcomes.cancelled('chat'), SUCCESS)

      await new RetryingChatProvider({ complete }, () => Promise.resolve()).complete(
        [],
        OfferedTools.of([]),
      )

      expect(complete).toHaveBeenCalledTimes(1)
    })

    describe('when no wait is given', () => {
      afterEach(() => {
        vi.useRealTimers()
      })

      it('retries a 429 only once the first delay has passed on the clock', async () => {
        vi.useFakeTimers()
        const complete = answering(failed(429), SUCCESS)

        const pending = new RetryingChatProvider({ complete }).complete([], OfferedTools.of([]))
        await vi.advanceTimersByTimeAsync(1999)
        const callsBeforeDelay = complete.mock.calls.length
        await vi.advanceTimersByTimeAsync(1)

        expect(callsBeforeDelay).toBe(1)
        expect(complete).toHaveBeenCalledTimes(2)
        expect(await pending).toBe(SUCCESS)
      })
    })

    describe('when a tool choice is given', () => {
      it('passes it to the wrapped provider, on a retry too', async () => {
        const complete = answering(failed(429), SUCCESS)

        await new RetryingChatProvider({ complete }, () => Promise.resolve()).complete(
          [],
          OfferedTools.of([], 'none'),
        )

        expect(complete.mock.calls).toEqual([
          [[], OfferedTools.of([], 'none'), undefined, undefined],
          [[], OfferedTools.of([], 'none'), undefined, undefined],
        ])
      })
    })

    describe('when a listener is given', () => {
      const LISTENER: ChatStreamListener = { markRequestSent: vi.fn(), markChunkArrived: vi.fn() }

      it('passes it to the first attempt', async () => {
        const complete = answering(SUCCESS)

        await new RetryingChatProvider({ complete }, () => Promise.resolve()).complete(
          [],
          OfferedTools.of([]),
          undefined,
          LISTENER,
        )

        expect(complete.mock.calls).toEqual([[[], OfferedTools.of([]), undefined, LISTENER]])
      })

      it('passes it to each retry', async () => {
        const complete = answering(failed(429), SUCCESS)

        await new RetryingChatProvider({ complete }, () => Promise.resolve()).complete(
          [],
          OfferedTools.of([]),
          undefined,
          LISTENER,
        )

        expect(complete.mock.calls[1]).toEqual([[], OfferedTools.of([]), undefined, LISTENER])
      })
    })
  })
})
