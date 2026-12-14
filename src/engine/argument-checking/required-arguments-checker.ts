import { ToolCall } from '../../model/providers/models/tool-call'
import { TOOL_SCHEMAS } from '../tools/schemas/tool-schemas'

// Lists and objects are checked for presence only, so the malformed sources
// refusal still catches a list sent as one string, with its own wording.
const CHECKED_TYPES = ['string', 'number', 'boolean']

const REFUSAL_ENDING = 'Send it again with every required argument.'

// Named apart from a missing argument, which is the model's mistake to fix;
// this one is usually a reply cut off mid-call or a quote left unescaped.
const UNREADABLE =
  'its arguments were not a valid JSON object, so none could be read. It may have been cut off or have an unescaped quote. Send it again as one JSON object.'

// Reads TOOL_SCHEMAS rather than the offered copy, which alone requires
// applicable_skills, so the skill gate keeps that refusal and its wording.
export class RequiredArgumentsChecker {
  constructor(private readonly offeredToolNames: readonly string[]) {}

  // Null when the call may run: its tool is not offered, or every required argument is present and typed.
  findRefusalReason(call: ToolCall): string | null {
    if (!this.offeredToolNames.includes(call.name)) return null
    if (call.argumentsUnreadable) return `${call.name} was not run: ${UNREADABLE}`
    const problems = RequiredArgumentsChecker.findProblems(call)
    if (problems.length === 0) return null
    return `${call.name} was not run: ${problems.join('; ')}. ${REFUSAL_ENDING}`
  }

  private static findProblems(call: ToolCall): string[] {
    const parameters = TOOL_SCHEMAS.find((schema) => schema.name === call.name)?.parameters
    if (!parameters) return []
    return parameters.required
      .map((name) =>
        RequiredArgumentsChecker.findProblem(name, parameters.properties[name], call.args[name]),
      )
      .filter((problem): problem is string => problem !== null)
  }

  private static findProblem(name: string, property: unknown, value: unknown): string | null {
    if (value === undefined || value === null) return `${name} is missing`
    const declared = RequiredArgumentsChecker.getCheckedType(property)
    if (declared === null || typeof value === declared) return null
    return `${name} must be a ${declared}, not ${RequiredArgumentsChecker.describeType(value)}`
  }

  private static getCheckedType(property: unknown): string | null {
    const declared = (property as { type?: unknown } | undefined)?.type
    return typeof declared === 'string' && CHECKED_TYPES.includes(declared) ? declared : null
  }

  private static describeType(value: unknown): string {
    if (Array.isArray(value)) return 'a list'
    if (typeof value === 'object') return 'an object'
    return `a ${typeof value}`
  }
}
