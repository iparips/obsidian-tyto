import { AllowedObsidianCommand } from '../commands/models/allowed-obsidian-command'
import { Skill } from '../skills'

// What this vault lets the model do this turn: the tool list and the system
// prompt are both read off it.
export class ModelCapabilities {
  constructor(
    readonly commands: readonly AllowedObsidianCommand[],
    readonly searchEnabled: boolean,
    readonly skills: readonly Skill[],
  ) {}

  hasCommands(): boolean {
    return this.commands.length > 0
  }

  definesSkills(): boolean {
    return this.skills.length > 0
  }
}
