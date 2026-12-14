import { ToolCall } from '../../model/providers/models/tool-call'
import { ToolCallOutcome } from '../tool-call-outcome'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { ProgressLine } from '../progress-line'
import { AnswerRequest } from '../waiting/answer-request'
import { UserQuestionService } from '../waiting/user-question-service'

const NO_ANSWER_RESULT = 'the user did not answer; stop and say what you were waiting on'

// ask_user. It reads only the call and waits on the user, so it never
// round-trips through the harness tools.
export class AskUserTool {
  constructor(
    private userQuestionService: UserQuestionService,
    private turnProgressPublisher: TurnProgressPublisher,
  ) {}

  // The answer is the tool result, so the model reads it in the same turn
  // rather than the user restating the instruction (FR15, FR16).
  async ask(call: ToolCall): Promise<ToolCallOutcome> {
    const request = AnswerRequest.from(call)
    this.turnProgressPublisher.publishProgressLine(ProgressLine.asked(request.question))
    const answer = await this.userQuestionService.answerTo(request)
    return ToolCallOutcome.of(answer === '' ? NO_ANSWER_RESULT : `the user answered: ${answer}`)
  }
}
