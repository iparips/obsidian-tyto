import { describe, expect, it } from 'vitest'
import { aToolCall } from '../../../testUtils/builders'
import { aProgressPublisher } from '../../../testUtils/engine/progress-publisher-builder'
import { UserQuestionService } from '../../waiting/user-question-service'
import { ToolCallOutcome } from '../../tool-call-outcome'
import { AskUserTool } from '../ask-user-tool'

const asking = aToolCall('ask_user', { question: 'Which list?' })

describe('AskUserTool', () => {
  describe('when the user answers', () => {
    it('returns the answer as the tool result', async () => {
      const tool = new AskUserTool(
        UserQuestionService.of(() => Promise.resolve('the shopping list')),
        aProgressPublisher({}),
      )

      expect(await tool.ask(asking)).toEqual(
        ToolCallOutcome.of('the user answered: the shopping list'),
      )
    })
  })

  describe('when the user gives no answer', () => {
    it('tells the model to stop and say what it waited on', async () => {
      const tool = new AskUserTool(UserQuestionService.unanswered(), aProgressPublisher({}))

      expect(await tool.ask(asking)).toEqual(
        ToolCallOutcome.of('the user did not answer; stop and say what you were waiting on'),
      )
    })
  })
})
