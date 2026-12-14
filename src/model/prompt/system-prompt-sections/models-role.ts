import { AllowedObsidianCommand } from '../../../commands/models/allowed-obsidian-command'
import {
  CLARIFYING_RULES,
  EDIT_SCOPE_RULES,
  REPORTING_RULES,
  TOOL_CALL_RULES,
  WRITING_RULES,
} from './role-rules'

const SUMMARY_LINE = 'When you are done, respond with a one-sentence summary of what changed.'

// What the model is for, and how far it can reach. Always stated.
export class ModelsRole {
  static build(commands: readonly AllowedObsidianCommand[], searchEnabled: boolean): string {
    return [
      ...EDIT_SCOPE_RULES,
      ...CLARIFYING_RULES,
      ...WRITING_RULES,
      ...REPORTING_RULES,
      ...TOOL_CALL_RULES,
      ModelsRole.reach(commands, searchEnabled),
      SUMMARY_LINE,
    ].join('\n')
  }

  // Conditional: with no command and no search tool the narrow line states the
  // truth, and a vault with neither produces the release 3 prompt byte for byte
  // (NFR8). With either, it would have the model refuse work it can do.
  private static reach(
    commands: readonly AllowedObsidianCommand[],
    searchEnabled: boolean,
  ): string {
    if (commands.length === 0 && !searchEnabled) return ModelsRole.SINGLE_NOTE_REACH
    return ModelsRole.widenedReach(commands.length > 0, searchEnabled)
  }

  static readonly SINGLE_NOTE_REACH =
    'You cannot read or write any file other than this note, and you have no undo tool.'

  private static widenedReach(canRunCommands: boolean, canSearch: boolean): string {
    const reaches = [
      canRunCommands ? 'open another note by running one of the commands listed below' : '',
      canSearch ? 'read other notes by searching the vault' : '',
    ].filter(Boolean)
    return `You write to one note at a time, and you have no undo tool. You can ${reaches.join(', and ')}.`
  }
}
