import { ToolSchema } from '../../../model'
import { EDIT_TOOL_SCHEMAS } from './edit-tool-schemas'
import { LOAD_SKILL_SCHEMA } from './skill-tool-schema'
import { RUN_COMMAND_SCHEMA } from './command-tool-schema'
import { SEARCH_TOOL_SCHEMAS } from './search-tool-schemas'
import { FOUND_NOTE_TOOL_SCHEMAS } from './found-note-tool-schemas'
import { DATE_AND_TAG_TOOL_SCHEMAS } from './date-and-tag-tool-schemas'
import { ASK_USER_SCHEMA } from './ask-user-tool-schema'

// The order the model is offered the tools in, which the groups keep.
export const TOOL_SCHEMAS: ToolSchema[] = [
  ...EDIT_TOOL_SCHEMAS,
  LOAD_SKILL_SCHEMA,
  RUN_COMMAND_SCHEMA,
  ...SEARCH_TOOL_SCHEMAS,
  ...FOUND_NOTE_TOOL_SCHEMAS,
  ...DATE_AND_TAG_TOOL_SCHEMAS,
  ASK_USER_SCHEMA,
]
