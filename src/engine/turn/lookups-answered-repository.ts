import { ToolCall } from '../../model/providers/types'
import { APPLICABLE_SKILLS } from '../../model/providers/models/tool-call'

// The lookups this turn has answered since its last edit. Turn-scoped, since a
// later utterance asking the same thing is a new question; cleared on an edit,
// since a write can change what the same lookup finds.
export class LookupsAnsweredRepository {
  private readonly answered = new Set<string>()

  recordAnswered(call: ToolCall): void {
    this.answered.add(LookupsAnsweredRepository.keyOf(call))
  }

  hasAnswered(call: ToolCall): boolean {
    return this.answered.has(LookupsAnsweredRepository.keyOf(call))
  }

  clear(): void {
    this.answered.clear()
  }

  // Without applicable_skills: naming other skills asks the vault the same thing.
  private static keyOf(call: ToolCall): string {
    const asked = Object.entries(call.args).filter(([key]) => key !== APPLICABLE_SKILLS)
    return `${call.name} ${JSON.stringify(asked)}`
  }
}
