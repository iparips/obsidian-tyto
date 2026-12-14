import { ToolSchema } from '../../../model'
import { ASK_USER } from '../../../model/providers/models/tool-call'

export const ASK_USER_SCHEMA: ToolSchema = {
  name: ASK_USER,
  description:
    'Ask the user one question and act on their answer in this same turn. Use it only when a search found nothing, or the instruction itself is unclear. Never use it to ask which of several notes they meant: search, then offer them with choose_note.',
  parameters: {
    type: 'object',
    properties: {
      question: { type: 'string', description: "One question, in the user's own terms." },
      suggestions: {
        type: 'array',
        items: { type: 'string' },
        description: 'Answers the user can pick without typing. Omit when none fit.',
      },
    },
    required: ['question'],
  },
}
