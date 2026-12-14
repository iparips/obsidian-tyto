import { ChatMessage } from '../../model/providers/models/chat-message'
import { ModelRequest, NoteDetails, ToolSchema, TurnBudget } from '../../model'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { TargetNoteWriter } from '../note-editing/target-note-writer'
import { CurrentTurnRepository } from './repositories/current-turn-repository'

// What one step sends the model, read off the turn and the harness.
export class ModelRequestFactory {
  constructor(
    private currentTurnRepository: CurrentTurnRepository,
    private harnessToolsService: HarnessToolsService,
    private targetNoteWriter: TargetNoteWriter,
  ) {}

  // The reach is read here rather than deeper down, so every message the turn
  // sends states the same one.
  async build(budget: TurnBudget, chatHistory: readonly ChatMessage[]): Promise<ModelRequest> {
    return new ModelRequest(
      await this.targetNoteDetails(),
      this.currentTurnRepository.skills(),
      this.currentTurnRepository.agentMdChain(),
      chatHistory,
      this.harnessToolsService.allowedCommands(),
      this.harnessToolsService.hasSearchEnabled(),
      this.currentTurnRepository.turnNumber,
      this.harnessToolsService.today(),
      budget,
    )
  }

  getToolSchemas(): ToolSchema[] {
    return this.harnessToolsService.getToolCallSchemas(this.currentTurnRepository.definesSkills())
  }

  // Through the writer rather than off the handle the turn holds: a tab that
  // moved would put another note's content under the target's path.
  private async targetNoteDetails(): Promise<NoteDetails | null> {
    const target = this.currentTurnRepository.targetNote()
    if (!target) return null
    return this.targetNoteWriter.getDetails(
      target,
      this.currentTurnRepository.wasWrittenThroughEditor(target.path),
    )
  }
}
