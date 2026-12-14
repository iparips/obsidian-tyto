import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { ToolCall } from '../../../../model/providers/models/tool-call'
import { LoadedSkills } from '../loaded-skills'
import { RecordedTurnStep } from '../../models/record/recorded-turn-step'
import { PartName } from '../../../../engine'
import { TurnBudget } from '../../../../model'
import { FencedListItem } from './fenced-list-item'
import { TranscriptStepResponse } from './transcript-step-response'

const PART_LABELS: Record<PartName, string> = {
  systemPrompt: 'system prompt',
  dateMessage: 'date',
  sessionTarget: 'note context',
}

// A step's Request block: what the model was sent. The parts cited by version
// rather than quoted, which is what keeps a repeated step to a few lines.
export class TranscriptStepRequest {
  constructor(private readonly skills: LoadedSkills) {}

  lines(step: RecordedTurnStep, sent: readonly ChatMessage[]): string[] {
    const cited = step.request.parts
      .map((part) => `${PART_LABELS[part.name]} v${part.version}`)
      .join(', ')
    const calls = sent.flatMap((message) => message.toolCalls)
    const carried = sent.filter((message) => !TranscriptStepResponse.isFromModel(message))
    return [
      'Request to model',
      `- ${cited}`,
      ...turnBudgetLines(step.request.budget),
      ...carried.flatMap((message) => requestLines(message, calls, this.skills)),
    ]
  }
}

const requestLines = (
  message: ChatMessage,
  calls: readonly ToolCall[],
  skills: LoadedSkills,
): string[] => {
  // A harness note the user never typed, so labelling it user would file a
  // retarget as something the user said in this turn.
  if (message.isSystem()) return [`- harness: ${message.content}`]
  if (!message.isToolResult()) return [`- user: ${message.content}`]
  // A skill body is several hundred words, and the same body reaches every step
  // after it through the history. Cited so the step stays one line.
  const skill = skills.skillCitedBy(message, calls)
  if (skill) return [`- tool result: skill ${skill}, in the appendix`]
  return FencedListItem.of('- tool result', 'text', message.content)
}

// The state the model was told, not the message verbatim: the text is a pure
// function of the value, and its unit tests pin what each state reads as.
const turnBudgetLines = (budget: TurnBudget | null): string[] => {
  if (!budget) return []
  return [`- budget: ${budget.callsLeft} of ${budget.allowance} calls left${toldSuffix(budget)}`]
}

// No calls left is sent only on the summary request after the loop.
const toldSuffix = (budget: TurnBudget): string => {
  if (budget.callsLeft === 0) return ', tools off for the summary'
  return budget.runningLow ? ', told to answer now' : ''
}
