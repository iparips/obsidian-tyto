import {
  ModelCapabilities,
  OfferedTools,
  ToolChoice,
  ToolParameters,
  ToolSchema,
} from '../../../model'
import {
  ANSWER_FROM_SEARCH,
  APPLICABLE_SKILLS,
  ASK_USER,
  CHOOSE_NOTE,
  GLOB_NOTES,
  GREP_NOTES,
  INSERT_AT,
  INSERT_TEXT,
  LIST_TAGS,
  OPEN_NOTE,
  READ_NOTE,
  REPLACE_TEXT,
  RESOLVE_DATE,
  RUN_COMMAND,
  WRITE_NOTE,
} from '../../../model/providers/models/tool-call'
import { TOOL_SCHEMAS } from './tool-schemas'
import { ASK_USER_WITHOUT_SEARCH_SCHEMA } from './ask-user-tool-schema'

// The two flows are independent, so each set is offered only where it can act:
// a vault allowing no commands and disabling search is offered the release 3
// tools exactly (NFR8).
export class ToolCatalogue {
  // The offered set is fixed for a turn: one budget bounds the cost, so no tool
  // drops out part way through and a model never sees the list change under it.
  // The one exception is the user turning search on or off part way through.
  static offer(capabilities: ModelCapabilities, choice: ToolChoice = 'auto'): OfferedTools {
    return OfferedTools.of(ToolCatalogue.buildSchemas(capabilities), choice)
  }

  // Whether the vault defines skills decides whether the guarded schemas carry
  // applicable_skills, so a vault defining none sees the release 3 schemas
  // unchanged. Which tools are offered no longer turns on it.
  private static buildSchemas(capabilities: ModelCapabilities): ToolSchema[] {
    const { searchEnabled } = capabilities
    const commandsAllowed = capabilities.hasCommands()
    return TOOL_SCHEMAS.filter((schema) =>
      ToolCatalogue.isOffered(schema.name, commandsAllowed, searchEnabled),
    )
      .map((schema) => ToolCatalogue.describeForSearch(schema, searchEnabled))
      .map((schema) =>
        capabilities.definesSkills() ? ToolCatalogue.buildSchemaDeclaringSkills(schema) : schema,
      )
  }

  private static describeForSearch(schema: ToolSchema, searchEnabled: boolean): ToolSchema {
    if (schema.name === ASK_USER && !searchEnabled) return ASK_USER_WITHOUT_SEARCH_SCHEMA
    return schema
  }

  // Added only where the vault defines skills, so a vault defining none is
  // offered the release 3 schemas unchanged. Required rather than optional: an
  // omitted argument is what the gate refuses, and an optional one would read
  // to the model as a question it may skip.
  private static buildSchemaDeclaringSkills(schema: ToolSchema): ToolSchema {
    if (!GUARDED_TOOLS.includes(schema.name)) return schema
    return { ...schema, parameters: ToolCatalogue.buildParametersWithSkills(schema.parameters) }
  }

  private static buildParametersWithSkills(parameters: ToolParameters): ToolParameters {
    return {
      ...parameters,
      properties: { ...parameters.properties, [APPLICABLE_SKILLS]: APPLICABLE_SKILLS_PROPERTY },
      required: [...parameters.required, APPLICABLE_SKILLS],
    }
  }

  private static isOffered(
    name: string,
    commandsAllowed: boolean,
    searchEnabled: boolean,
  ): boolean {
    if (name === RUN_COMMAND) return commandsAllowed
    if (name === CHOOSE_NOTE) return searchEnabled
    if (SEARCH_TOOLS.includes(name)) return searchEnabled
    // Asking is what is left once the routes are exhausted, so a vault with no
    // route to exhaust is offered the release 3 tools exactly (NFR7).
    if (name === ASK_USER) return commandsAllowed || searchEnabled
    return true
  }
}

// open_note joins them because a search hit is the only source of a path it
// accepts, so a vault with search off can never offer it one (NFR4).
// resolve_date joins them because the date it returns has nowhere to go but a
// glob, so a vault with search off has no use for it and release 3's tool list
// is unchanged.
// The calls the skill gate holds: the four that open vault access, and the
// four that write. It mirrors ToolCall.requiresApplicableSkillsAttribute,
// which is what decides the same set at the gate.
const GUARDED_TOOLS: string[] = [
  RUN_COMMAND,
  GLOB_NOTES,
  GREP_NOTES,
  READ_NOTE,
  REPLACE_TEXT,
  INSERT_TEXT,
  INSERT_AT,
  WRITE_NOTE,
]

const APPLICABLE_SKILLS_PROPERTY = {
  type: 'array',
  items: { type: 'string' },
  description:
    'The skills listed above that cover this utterance, named exactly as listed. Send [] when none covers it. Read a skill with load_skill before naming it here.',
}

const SEARCH_TOOLS: string[] = [
  GLOB_NOTES,
  GREP_NOTES,
  READ_NOTE,
  ANSWER_FROM_SEARCH,
  OPEN_NOTE,
  RESOLVE_DATE,
  // It reaches outside the open note, which is what the setting governs, so it
  // is gated with the readers rather than offered beside ask_user.
  LIST_TAGS,
]
