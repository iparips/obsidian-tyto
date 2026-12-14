import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { RecordedTurnStep } from '../../models/record/recorded-turn-step'

// What a turn's requests sent before the turn itself, written once per turn:
// the history is cut only between turns, so every step of a turn sent the same.
export class TranscriptEarlierTurns {
  // Empty for a turn with no first step, and for the first turn when nothing was cut.
  static build(turnIndex: number, firstStep: RecordedTurnStep | undefined): string[] {
    if (!firstStep) return []
    const sent = firstStep.request.earlierTurnsSent
    if (sent === null) return turnIndex === 0 ? [] : ['Earlier turns: sent as stored', '']
    return [
      '### Earlier turns as sent',
      '',
      ...sent.flatMap((message) => TranscriptEarlierTurns.linesOf(message)),
      '',
    ]
  }

  private static linesOf(message: ChatMessage): string[] {
    if (message.isSystem()) return [`- harness: ${message.content}`]
    if (message.isUser()) return [`- user: ${message.content}`]
    if (message.isToolResult()) return blockUnder('- tool result', 'text', message.content)
    const text = message.content === '' ? [] : [`- model: ${message.content}`]
    const calls = message.toolCalls.flatMap((call) =>
      blockUnder(`- tool call ${call.name}`, 'json', JSON.stringify(call.args, null, 2)),
    )
    return [...text, ...calls]
  }
}

// The shape TranscriptTurnStep writes a call or a result in, so the two read alike.
const blockUnder = (item: string, language: string, body: string): string[] => [
  item,
  '',
  ...[`\`\`\`${language}`, ...body.split('\n'), '```'].map((line) => `  ${line}`),
  '',
]
