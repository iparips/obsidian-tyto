import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { ToolCall } from '../../../../model/providers/models/tool-call'
import { ProviderCall } from '../../models/record/provider-call'
import { StepCharge } from '../../../../engine'
import { FencedListItem } from './fenced-list-item'
import { RepeatedCalls } from './repeated-calls'
import { TranscriptCallLine } from './transcript-call-line'

// A step whose provider call failed appended nothing, so the slice is empty by
// construction. The wording says why rather than reporting the model as silent.
const NO_REPLY_RECORDED = 'no reply recorded: the provider call did not return'
// The model answered and said nothing, which is a fact about the reply rather
// than about the harness that carried it.
const AN_EMPTY_REPLY = 'the model returned an empty reply'

// A step's Response block: what the model returned. Read off the history rather
// than stored: the answer is already written there, and storing it twice would
// let the two disagree.
export class TranscriptStepResponse {
  constructor(private readonly repeats: RepeatedCalls) {}

  // A call, or the model's own words, which a tool result, a harness note and
  // the utterance are not.
  static isFromModel(message: ChatMessage): boolean {
    return message.hasToolCalls() || isModelText(message)
  }

  lines(
    answered: readonly ChatMessage[],
    charge: StepCharge | null,
    providerCall: ProviderCall | null,
  ): string[] {
    const spoke = answered.filter((message) => TranscriptStepResponse.isFromModel(message))
    if (spoke.length === 0 && !charge && providerCall)
      return [
        'Response from model',
        `- ${NO_REPLY_RECORDED} after ${TranscriptCallLine.describeWait(providerCall)}`,
      ]
    const opening = ['Response from model', ...TranscriptCallLine.of(charge, providerCall)]
    if (spoke.length === 0) return [...opening, `- ${chargedNothingRecorded(charge)}`]
    if (spoke.every(saidNothing)) return [...opening, `- ${AN_EMPTY_REPLY}`]
    return [...opening, ...spoke.flatMap((message) => responseLines(message, this.repeats))]
  }
}

// The model's own words, which a tool result and the utterance are not. Read
// off the roles the history already carries rather than off a second record.
const isModelText = (message: ChatMessage): boolean =>
  !message.isUser() && !message.isToolResult() && !message.isSystem()

// A reply may carry text, tool calls or both, so the text is written above the
// calls rather than instead of them: the sentence reads before what it did.
const responseLines = (message: ChatMessage, repeats: RepeatedCalls): string[] => {
  const text = message.content === '' ? [] : [`- text: ${message.content}`]
  return [...text, ...message.toolCalls.flatMap((call) => toolCallLines(call, repeats))]
}

// Neither words nor calls reached the harness. Read off the message rather than
// off the slice, since such a reply is a message in it rather than an absence.
const saidNothing = (message: ChatMessage): boolean =>
  message.content === '' && !message.hasToolCalls()

// An empty slice on a charged step means the harness cannot account for the
// step, which is a defect in the record rather than a fact about the turn.
const chargedNothingRecorded = (charge: StepCharge | null): string =>
  charge ? 'nothing recorded' : NO_REPLY_RECORDED

// The mark sits on the call's own line, above the JSON, so a reader skimming
// the response blocks sees the loop without opening anything. The step number is
// the one the Turn step heading shows, which is the index plus one.
const toolCallLines = (call: ToolCall, repeats: RepeatedCalls): string[] => {
  const repeated = repeats.repeatedStepOf(call)
  const mark = repeated === null ? '' : ` - repeats step ${repeated + 1}`
  return FencedListItem.of(
    `- tool call ${call.name}${mark}`,
    'json',
    JSON.stringify(call.args, null, 2),
  )
}
