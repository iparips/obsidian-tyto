import { ChatMessage } from '../../model/providers/models/chat-message'
import { ChatTurn } from '../../model/providers/models/chat-turn'
import { Outcome } from '../../shared/models/outcome'
import {
  ChatProvider,
  ToolChoice,
  ModelRequest,
  ModelRequestParts,
  PromptFactory,
  NoteDetails,
  TurnBudget,
  HistoryAbridger,
  AbridgedHistory,
} from '../../model'
import { StreamTiming } from '../../model/providers/models/stream-timing'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { SessionRepository } from '../session-repository'
import { TranscriptWriter } from '../transcript-writing/transcript-writer'
import { TurnCancellationController } from './turn-cancellation-controller'
import { CurrentTurnRepository } from './repositories/current-turn-repository'
import { ReplyStopwatch } from './reply-stopwatch'
import { TargetNoteWriter } from '../note-editing/target-note-writer'
import { TurnProgressPublisher } from '../turn-progress-publisher'

// One of the two outward calls a step makes. The loop that decides when to make
// it is ConversationTurnRunner; what it calls back is ToolCallExecutor.
export class ModelService {
  constructor(
    private sessionRepository: SessionRepository,
    private currentTurnRepository: CurrentTurnRepository,
    private turnCancellationController: TurnCancellationController,
    private modelProvider: ChatProvider,
    private harnessToolsService: HarnessToolsService,
    private transcriptRepository: TranscriptWriter,
    private targetNoteWriter: TargetNoteWriter,
    private turnProgressPublisher: TurnProgressPublisher,
    // Milliseconds from an arbitrary origin, read either side of complete.
    private nowMsFn: () => number = () => performance.now(),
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
    const request = await this.requestForModel(budget, history.getMessages())
    const parts = PromptFactory.build(request)
    // Recorded before the call rather than after it, so a step the provider
    // failed on still says what it was sent.
    this.recordCall(parts, history, request.budget)

    this.turnProgressPublisher.publishModelCallStarted()
    const startedAtMs = this.nowMsFn()
    const stopwatch = new ReplyStopwatch(this.nowMsFn)
    const answer = await this.modelProvider.complete(
      parts.asMessagesAround(request.chatHistory),
      this.harnessToolsService.getToolCallSchemas(this.currentTurnRepository.definesSkills()),
      this.turnCancellationController.signal(),
      stopwatch,
      toolChoice,
    )
    const durationMs = this.nowMsFn() - startedAtMs
    this.recordCallEnded(durationMs, answer, stopwatch.getTiming())
    this.turnProgressPublisher.publishModelCallEnded(durationMs)

    return answer
  }

  // The reach is read here rather than deeper down, so every message the turn
  // sends states the same one.
  private async requestForModel(
    budget: TurnBudget,
    chatHistory: readonly ChatMessage[],
  ): Promise<ModelRequest> {
    return new ModelRequest(
      await this.targetNoteDetails(),
      this.currentTurnRepository.skills(),
      this.currentTurnRepository.agentMdChain(),
      chatHistory,
      this.harnessToolsService.allowedCommands(),
      this.harnessToolsService.hasSearchEnabled(),
      this.currentTurnRepository.turnNumber,
      this.harnessToolsService.today(),
      budget,
    )
  }

  // Through the writer rather than off the handle the turn holds: a tab that
  // moved would put another note's content under the target's path.
  private async targetNoteDetails(): Promise<NoteDetails | null> {
    const target = this.currentTurnRepository.targetNote()
    if (!target) return null
    return this.targetNoteWriter.getDetails(
      target,
      this.currentTurnRepository.wasWrittenThroughEditor(target.path),
    )
  }

  // Usage only on a reply: a failed or cancelled call returns nothing to read it from.
  private recordCallEnded(
    durationMs: number,
    answer: Outcome<ChatTurn>,
    streamTiming: StreamTiming,
  ): void {
    this.transcriptRepository.recordCallEnded(
      durationMs,
      answer.succeeded() ? answer.value.usage : null,
      streamTiming,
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
