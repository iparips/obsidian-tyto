import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { PendingAnswer } from '../waiting/pending-answer'
import { AnswerRequest } from '../waiting/answer-request'
import { TurnCancellationController } from '../turn/turn-cancellation-controller'

describe('PendingAnswer', () => {
  let cancellationController: TurnCancellationController
  let ask: Mock<(request: AnswerRequest) => Promise<string>>

  beforeEach(() => {
    vi.clearAllMocks()
    cancellationController = new TurnCancellationController()
    ask = vi.fn()
  })

  const parked = () => new PendingAnswer(ask, cancellationController)

  describe('when the panel answers', () => {
    beforeEach(() => {
      ask.mockResolvedValue('the shopping list')
    })

    it('resolves with the answer when the panel answers', async () => {
      expect(await parked().awaiting(new AnswerRequest('which list?'), '')).toBe(
        'the shopping list',
      )
    })

    it('passes the question and its suggestions to whoever asks', async () => {
      const request = new AnswerRequest('which list?', ['a', 'b'])

      await parked().awaiting(request, '')

      expect(ask).toHaveBeenCalledWith(request)
    })
  })

  describe('when the turn is cancelled instead', () => {
    beforeEach(() => {
      ask.mockReturnValue(new Promise<string>(() => undefined))
    })

    it('resolves with the fallback when the turn is cancelled', async () => {
      const answer = parked().awaiting(new AnswerRequest('which list?'), 'nothing')

      cancellationController.cancel()

      expect(await answer).toBe('nothing')
    })

    it('resolves with the fallback when the turn was already cancelled', async () => {
      cancellationController.cancel()

      expect(await parked().awaiting(new AnswerRequest('which list?'), 'nothing')).toBe('nothing')
    })
  })

  describe('when an answer and a cancellationController arrive together', () => {
    it('resolves once when both an answer and a cancellationController arrive', async () => {
      ask.mockResolvedValue('the shopping list')

      const answer = parked().awaiting(new AnswerRequest('which list?'), 'nothing')
      cancellationController.cancel()

      expect(['the shopping list', 'nothing']).toContain(await answer)
    })

    it('settles rather than parking when both an answer and a cancellationController arrive', async () => {
      ask.mockResolvedValue('the shopping list')

      const answer = parked().awaiting(new AnswerRequest('which list?'), 'nothing')
      cancellationController.cancel()

      await expect(answer).resolves.toBeDefined()
    })
  })
})
