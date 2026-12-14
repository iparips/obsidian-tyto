import { TOOL_SCHEMAS } from '../../../engine/tools/schemas/tool-schemas'
import {
  INSERT_AT,
  INSERT_TEXT,
  REPLACE_TEXT,
  WRITE_NOTE,
} from '../../../model/providers/models/tool-call'

// What a case may write in a tool list: any tool the model is offered, or
// edit, which stands for the four that write a note.
export class ToolNames {
  static readonly EDIT = 'edit'
  static readonly EDIT_TOOLS: readonly string[] = [REPLACE_TEXT, INSERT_TEXT, INSERT_AT, WRITE_NOTE]

  static isKnown(name: string): boolean {
    return name === ToolNames.EDIT || TOOL_SCHEMAS.some((schema) => schema.name === name)
  }

  static matches(written: string, calledName: string): boolean {
    if (written === ToolNames.EDIT) return ToolNames.EDIT_TOOLS.includes(calledName)
    return written === calledName
  }
}
