import { ToolCall } from '../../model/providers/models/tool-call'
import { ToolCallOutcome } from '../tool-call-outcome'
import { HarnessToolsService } from './harness-tools-service'
import { ModelAnswer } from './model-answer'
import { SessionRepository } from '../session-repository'
import { CurrentTurnRepository } from '../turn/repositories/current-turn-repository'
import { TurnProgressPublisher } from '../turn-progress-publisher'

const SEARCH_OFF_RESULT = 'searching the vault is turned off in settings'
const MALFORMED_SOURCES_RESULT =
  'sources must be a list of note paths, each its own string: ["a/one.md", "b/two.md"]. ' +
  'Answer again with it in that shape.'
const unknownSourcesResult = (unknown: readonly string[]): string =>
  `no note a search or read returned this session is at ${unknown.join(', ')}. ` +
  'Give every source as the whole path a tool returned, .md included, and answer again.'

// answer_from_search. It reads only the call and the session, so it never
// round-trips through the harness tools.
export class AnswerFromSearchTool {
  constructor(
    private harnessToolsService: HarnessToolsService,
    private sessionRepository: SessionRepository,
    private currentTurnRepository: CurrentTurnRepository,
    private turnProgressPublisher: TurnProgressPublisher,
  ) {}

  // Refused as well as absent from the schemas, so the offered tool list is
  // never the only thing keeping a disabled flow out of reach.
  answer(call: ToolCall): ToolCallOutcome {
    if (!this.harnessToolsService.hasSearchEnabled())
      return ToolCallOutcome.refused(SEARCH_OFF_RESULT)
    if (!call.declaresStringsArgument('sources'))
      return ToolCallOutcome.refused(MALFORMED_SOURCES_RESULT)
    const returnedPaths = this.getPathsTheModelWasShown()
    const modelAnswer = ModelAnswer.from(call)
    const unknown = modelAnswer.findUnknownSources(returnedPaths)
    if (unknown.length > 0) return ToolCallOutcome.refused(unknownSourcesResult(unknown))
    return this.publishModelAnswer(modelAnswer.withSourcesAsReturned(returnedPaths))
  }

  // What a tool returned this session, and the open note, which the model reads
  // every step without a tool returning it.
  private getPathsTheModelWasShown(): ReadonlySet<string> {
    const target = this.sessionRepository.targetNote()
    const returned = this.currentTurnRepository.pathsReturnedByVault.pathsLongestFirst()
    return new Set(target === null ? returned : [...returned, target])
  }

  // The answer reaches the panel and ends the turn it was made in, so the model
  // gets no step in which to restate it. The text rides back on the outcome,
  // which is how the ending gets it without this knowing about the turn.
  private publishModelAnswer(modelAnswer: ModelAnswer): ToolCallOutcome {
    this.turnProgressPublisher.publishModelAnswer(modelAnswer.text, modelAnswer.sources)
    return ToolCallOutcome.answered('the answer reached the panel', modelAnswer.text)
  }
}
