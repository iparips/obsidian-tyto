import { ToolCall } from '../model/providers/models/tool-call'
import { ApplicableSkillsFactory } from './skill-gating/applicable-skills'
import { SkillDeclarationChecker } from './skill-gating/skill-declaration-checker'
import { SkillDeclarationOutcome } from './skill-gating/skill-declaration-outcome'
import { ToolCallOutcome } from './tool-call-outcome'
import { HarnessToolsService } from './tools/harness-tools-service'
import { CurrentTurnRepository } from './turn/repositories/current-turn-repository'
import { TurnProgressPublisher } from './turn-progress-publisher'
import { ProgressLine } from './progress-line'
import { TOOL_SCHEMAS } from './tools/schemas/tool-schemas'
import { ToolCatalogue } from './tools/schemas/tool-catalogue'
import { RequiredArgumentsChecker } from './argument-checking/required-arguments-checker'

// Long enough to carry any real tool name, short enough that a reasoning
// paragraph sent as one is cut rather than repeated into the history.
const NAME_ECHO_LIMIT = 40

// Why a call never ran. Each refusal is published as a step, since a refusal
// the panel does not show reads as a turn that stalled for no reason.
export class ToolCallGate {
  constructor(
    private harnessToolsService: HarnessToolsService,
    private currentTurnRepository: CurrentTurnRepository,
    private turnProgressPublisher: TurnProgressPublisher,
  ) {}

  // A name no schema defines, or an argument missing or mistyped. Null lets it run.
  findCallRefusal(call: ToolCall): ToolCallOutcome | null {
    return this.findUnnamedToolRefusal(call) ?? this.findArgumentRefusal(call)
  }

  // A guarded call whose declared skills this session has not read.
  findSkillsRefusal(call: ToolCall): ToolCallOutcome | null {
    if (!this.isSkillDeclarationRequired(call)) return null
    const refusal = this.checkDeclaredSkills(call).refusalOrNull()
    return refusal ? this.refuse(call, refusal) : null
  }

  // Checked against every name the catalogue defines rather than the set this
  // turn offers. A tool a disabled capability withheld is a real tool, and the
  // dispatcher refuses it by name and reason, which is what keeps the schemas
  // from being the only thing holding a disabled flow out of reach.
  private findUnnamedToolRefusal(call: ToolCall): ToolCallOutcome | null {
    if (ToolCallGate.definedToolNames().includes(call.name)) return null
    const reason = `no tool named ${ToolCallGate.quotedName(call.name)}; the tools you may call are ${this.offeredToolNames().join(', ')}`
    this.turnProgressPublisher.publishProgressLine(ProgressLine.refusedByUnnamedTool(reason))
    return ToolCallOutcome.refused(reason)
  }

  // Quoted so the refusal says which call it stopped, and truncated because the
  // name is not always a name: the session that showed this sent a whole
  // paragraph of reasoning as one, and echoing it whole put that blob in the
  // history once per refusal.
  private static quotedName(name: string): string {
    const firstLine = name.split('\n')[0]
    if (firstLine.length <= NAME_ECHO_LIMIT) return `"${firstLine}"`
    return `"${firstLine.slice(0, NAME_ECHO_LIMIT)}..."`
  }

  private static definedToolNames(): string[] {
    return TOOL_SCHEMAS.map((schema) => schema.name)
  }

  // What this turn was actually sent, so the refusal lists the tools the model
  // can act on rather than every name the catalogue defines.
  private offeredToolNames(): string[] {
    const skills = this.currentTurnRepository.skills()
    return ToolCatalogue.offer(this.harnessToolsService.buildCapabilities(skills)).schemas.map(
      (schema) => schema.name,
    )
  }

  // A tool run on a missing argument reads it as "undefined" and reports on
  // that, which the model takes as an answer rather than a mistake in its call.
  private findArgumentRefusal(call: ToolCall): ToolCallOutcome | null {
    const reason = new RequiredArgumentsChecker(this.offeredToolNames()).findRefusalReason(call)
    return reason ? this.refuse(call, reason) : null
  }

  private isSkillDeclarationRequired(call: ToolCall): boolean {
    return call.requiresApplicableSkillsAttribute() && this.currentTurnRepository.definesSkills()
  }

  private checkDeclaredSkills(call: ToolCall): SkillDeclarationOutcome {
    const checker = new SkillDeclarationChecker(
      this.currentTurnRepository.skills(),
      this.currentTurnRepository.skillNamesRead(),
    )
    return checker.check(ApplicableSkillsFactory.from(call))
  }

  private refuse(call: ToolCall, reason: string): ToolCallOutcome {
    this.turnProgressPublisher.publishProgressLine(ProgressLine.refused(call.name, reason))
    return ToolCallOutcome.refused(reason)
  }
}
