import { ToolCall } from '../../model/providers/models/tool-call'
import { SkillRepository } from '../../skills'
import { CurrentTurnRepository } from '../turn/repositories/current-turn-repository'
import { TurnProgressPublisher } from '../turn-progress-publisher'

// load_skill: the body of one vault skill, read once a session.
export class SkillLoadTool {
  constructor(
    private skillRepository: SkillRepository,
    private currentTurnRepository: CurrentTurnRepository,
    private turnProgressPublisher: TurnProgressPublisher,
  ) {}

  // Published once the body is in hand, so the panel names a skill the turn
  // actually followed rather than one the model asked for and did not get.
  async load(call: ToolCall): Promise<string> {
    const name = call.argument('name')
    const skill = this.currentTurnRepository.getSkillNamed(name)
    if (!skill) return `no skill named ${name} in this vault`
    // Its steps are already in this conversation, so a second read sends the
    // whole body again to say what the model was told once.
    if (this.currentTurnRepository.hasLoaded(skill.name))
      return `you already loaded ${skill.name} in this session; follow the steps you were given`
    const body = await this.skillRepository.readBody(skill)
    if (body === null) return `skill ${skill.name} could not be read`
    this.currentTurnRepository.recordSkillLoaded(skill.name)
    this.turnProgressPublisher.publishSkillLoaded(skill.name)
    return body
  }
}
