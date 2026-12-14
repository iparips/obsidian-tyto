import { ToolSchema } from '../../../model'
import { RUN_COMMAND } from '../../../model/providers/models/tool-call'

export const RUN_COMMAND_SCHEMA: ToolSchema = {
  name: RUN_COMMAND,
  description:
    'Run one Obsidian command from the list above. Use this to open the note an instruction names, then edit that note with the anchor tools.',
  parameters: {
    type: 'object',
    properties: {
      command_id: {
        type: 'string',
        description:
          'The command id only: the part of its line before the first " - ". Never send the whole line, or the name that follows the dash. An id may or may not contain a colon; copy it exactly as it appears.',
      },
    },
    required: ['command_id'],
  },
}
