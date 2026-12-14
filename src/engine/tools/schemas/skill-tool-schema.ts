import { ToolSchema } from '../../../model'
import { LOAD_SKILL } from '../../../model/providers/models/tool-call'

export const LOAD_SKILL_SCHEMA: ToolSchema = {
  name: LOAD_SKILL,
  description:
    'Read the full instructions of one vault skill listed above. Call this before following a skill, so you work from its steps rather than its summary.',
  parameters: {
    type: 'object',
    properties: {
      name: { type: 'string', description: 'The skill name exactly as listed.' },
    },
    required: ['name'],
  },
}
