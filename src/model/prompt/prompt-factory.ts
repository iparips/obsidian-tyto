import { ModelRequest } from '../model-request'
import { ModelRequestParts } from './model-request-parts'
import { SystemPrompt } from './system-prompt'
import { DateMessage } from './date-message'
import { BudgetMessage } from './budget-message'
import { NoNoteBoundMessage } from './no-note-bound-message'
import { NoteContextMessage } from './note-context-message'
import { ChatMessage } from '../providers/types'

// One turn's request as the messages that carry it. ModelService knows who to
// send them to; this knows what they are made of.
export class PromptFactory {
  // Named parts rather than a flat list, so ModelService can record what each
  // part said without rebuilding any of them.
  static build(request: ModelRequest): ModelRequestParts {
    return new ModelRequestParts(
      SystemPrompt.build(
        request.agentsMdChain,
        request.capabilities.commands,
        request.capabilities.skills,
        request.capabilities.searchEnabled,
      ),
      // Today is read per call rather than per session, so a turn running past
      // midnight resolves against the day it is on.
      DateMessage.build(request.step.today),
      PromptFactory.sessionTarget(request),
      BudgetMessage.build(request.step.budget),
    )
  }

  private static sessionTarget(request: ModelRequest): ChatMessage {
    const { capabilities, step } = request
    return step.note
      ? NoteContextMessage.build(step.note, step.turnNumber)
      : NoNoteBoundMessage.build(capabilities.hasCommands(), capabilities.searchEnabled)
  }
}
