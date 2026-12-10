import { describe, expect, it, vi } from 'vitest'
import { AccountFailureBreaker } from '../account-failure-breaker'
import { ChatProvider, ChatStreamListener, ChatTurn } from '../../../../model/providers/types'
import { Outcome, Outcomes } from '../../../../shared/models/outcome'
import { aTextTurn } from '../../../builders'

const PAYMENT_REQUIRED: Outcome<ChatTurn> = Outcomes.failure('chat', 'API responded 402: no credit')
const SERVER_ERROR: Outcome<ChatTurn> = Outcomes.failure('chat', 'API responded 500: oops')
const SUCCESS = Outcomes.success(aTextTurn('done'))

const callTimes = async (breaker: AccountFailureBreaker, times: number) => {
  for (let call = 0; call < times; call++) await breaker.complete([], [])
}

describe('AccountFailureBreaker', () => {
  describe('complete', () => {
    it('stops calling the provider after three account failures in a row', async () => {
      const complete = vi.fn<ChatProvider['complete']>().mockResolvedValue(PAYMENT_REQUIRED)
      const breaker = new AccountFailureBreaker({ complete })

      await callTimes(breaker, 3)
      const fourth = await breaker.complete([], [])

      expect([complete.mock.calls.length, fourth.hasFailed() && fourth.message]).toEqual([
        3,
        'stopped calling the provider after 3 account failures in a row, the last: API responded 402: no credit',
      ])
    })

    it('starts the count again after any other outcome', async () => {
      const complete = vi
        .fn<ChatProvider['complete']>()
        .mockResolvedValueOnce(PAYMENT_REQUIRED)
        .mockResolvedValueOnce(PAYMENT_REQUIRED)
        .mockResolvedValueOnce(SERVER_ERROR)
        .mockResolvedValue(PAYMENT_REQUIRED)
      const breaker = new AccountFailureBreaker({ complete })

      await callTimes(breaker, 5)

      expect(breaker.getStopReason()).toBeNull()
    })

    it('relays a success unchanged', async () => {
      const complete = vi.fn<ChatProvider['complete']>().mockResolvedValue(SUCCESS)

      expect(await new AccountFailureBreaker({ complete }).complete([], [])).toBe(SUCCESS)
    })

    describe('when a tool choice is given', () => {
      it('passes it to the provider', async () => {
        const complete = vi.fn<ChatProvider['complete']>().mockResolvedValue(SUCCESS)

        await new AccountFailureBreaker({ complete }).complete([], [], undefined, undefined, 'none')

        expect(complete.mock.calls).toEqual([[[], [], undefined, undefined, 'none']])
      })
    })

    describe('when a listener is given', () => {
      it('passes it to the provider', async () => {
        const listener: ChatStreamListener = { markRequestSent: vi.fn(), markChunkArrived: vi.fn() }
        const complete = vi.fn<ChatProvider['complete']>().mockResolvedValue(SUCCESS)

        await new AccountFailureBreaker({ complete }).complete([], [], undefined, listener)

        expect(complete.mock.calls).toEqual([[[], [], undefined, listener, undefined]])
      })

      it('never touches it once the breaker has stopped', async () => {
        const listener = { markRequestSent: vi.fn(), markChunkArrived: vi.fn() }
        const complete = vi.fn<ChatProvider['complete']>().mockResolvedValue(PAYMENT_REQUIRED)
        const breaker = new AccountFailureBreaker({ complete })
        await callTimes(breaker, 3)

        await breaker.complete([], [], undefined, listener)

        expect([listener.markRequestSent.mock.calls, listener.markChunkArrived.mock.calls]).toEqual(
          [[], []],
        )
      })
    })
  })
})
