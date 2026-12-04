import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { UserQuestionService } from '../waiting/user-question-service'
import { AnswerRequest } from '../waiting/answer-request'
import { TurnCancellationController } from '../turn/turn-cancellation-controller'

const WHICH_LIST = new AnswerRequest('which shopping list?', ['Lists/a.md', 'Lists/b.md'])

describe('UserQuestionService', () => {
  let ask: Mock<(request: AnswerRequest) => Promise<string>>

  beforeEach(() => {
    vi.clearAllMocks()
    ask = vi.fn().mockResolvedValue('the one in Lists')
  })

  describe('when the user answers', () => {
    it('returns the answer when one is given', async () => {
      expect(await UserQuestionService.of(ask).answerTo(WHICH_LIST)).toBe('the one in Lists')
    })

    it('passes the question and its suggestions to whoever asks', async () => {
      await UserQuestionService.of(ask).answerTo(WHICH_LIST)

      expect(ask).toHaveBeenCalledWith(WHICH_LIST)
    })

    it('asks again for a second question, so it holds nothing between them', async () => {
      const question = UserQuestionService.of(ask)
      await question.answerTo(WHICH_LIST)

      await question.answerTo(WHICH_LIST)

      expect(ask).toHaveBeenCalledTimes(2)
    })
  })

  describe('when the turn is cancelled', () => {
    let cancellationController: TurnCancellationController

    beforeEach(() => {
      cancellationController = new TurnCancellationController()
      ask.mockReturnValue(new Promise<string>(() => undefined))
    })

    it('returns an empty answer when the turn is cancelled', async () => {
      const answer = UserQuestionService.of(ask, cancellationController).answerTo(WHICH_LIST)

      cancellationController.cancel()

      expect(await answer).toBe('')
    })
  })

  describe('when nothing can answer', () => {
    it('returns an empty answer when constructed unanswered', async () => {
      expect(await UserQuestionService.unanswered().answerTo(WHICH_LIST)).toBe('')
    })
  })
})
