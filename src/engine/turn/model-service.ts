import { ChatMessage } from '../../model/providers/models/chat-message'
import { ChatTurn } from '../../model/providers/models/chat-turn'
import { Outcome } from '../../shared/models/outcome'
import {
  ToolChoice,
  ModelRequestParts,
  PromptFactory,
  TurnBudget,
  HistoryAbridger,
  AbridgedHistory,
} from '../../model'
import { SessionRepository } from '../session-repository'
import { TranscriptWriter } from '../transcript-writing/transcript-writer'
import { TurnCancellationController } from './turn-cancellation-controller'
import { ModelRequestFactory } from './model-request-factory'
import { ModelCaller } from './model-caller'
import { ToolCatalogue } from '../tools/schemas/tool-catalogue'

// One of the two outward calls a step makes. The loop that decides when to make
// it is ConversationTurnRunner; what it calls back is ToolCallExecutor.
export class ModelService {
  // eslint-disable-next-line max-params -- Five sources, each read by ask
  constructor(
    private sessionRepository: SessionRepository,
    private turnCancellationController: TurnCancellationController,
    private modelRequestFactory: ModelRequestFactory,
    private modelCaller: ModelCaller,
    private transcriptRepository: TranscriptWriter,
  ) {}

  async askModel(budget: TurnBudget): Promise<Outcome<ChatTurn>> {
    return this.ask(budget, 'auto')
  }

  // The summary on exhaustion: the tools stay listed, so the request matches the
  // turn's others, and none may be called.
  async askModelWithToolsOff(budget: TurnBudget): Promise<Outcome<ChatTurn>> {
    return this.ask(budget, 'none')
  }

  // The rejected reply and the correction both go into the history, because a
  // model shown only the correction cannot see which reply drew it. The
  // correction is a user message rather than a tool result: no call was made,
  // so there is no id to answer.
  correctAnswer(rejectedReply: string, correction: string): void {
    this.sessionRepository.appendChatMessage(ChatMessage.model(rejectedReply))
    this.sessionRepository.appendChatMessage(ChatMessage.user(correction))
  }

  getHistoryLength(): number {
    return this.sessionRepository.chatHistory().length
  }

  private async ask(budget: TurnBudget, toolChoice: ToolChoice): Promise<Outcome<ChatTurn>> {
    const history = HistoryAbridger.abridge(this.sessionRepository.sessionHistory())
    const request = await this.modelRequestFactory.build(budget, history.getMessages())
    const parts = PromptFactory.build(request)
    // Recorded before the call rather than after it, so a step the provider
    // failed on still says what it was sent.
    this.recordCall(parts, history, request.step.budget)
    return this.modelCaller.call(
      parts.asMessagesAround(request.chatHistory),
      ToolCatalogue.offer(request.capabilities, toolChoice),
      this.turnCancellationController.signal(),
    )
  }

  // The step range indexes the stored history, which the abridged one is shorter than.
  private recordCall(parts: ModelRequestParts, history: AbridgedHistory, budget: TurnBudget): void {
    this.transcriptRepository.recordCall(
      new Map([
        ['systemPrompt', parts.systemPrompt.content],
        ['dateMessage', parts.dateMessage.content],
        ['sessionTarget', parts.sessionTarget.content],
      ]),
      this.getHistoryLength(),
      budget,
      history.getEarlierTurnsIfCut(),
    )
  }
}
