import { ChatMessage } from '../providers/types'
import { TurnBudget } from '../turn-budget'

const ROOM_LEFT =
  'If what the question covers will not fit in what is left, search what fits, answer from it, and say what you did not search.'

const RUNNING_LOW =
  'That is about to run out. Stop searching, answer now from what you already have, and say what you did not search or did not finish.'

// Sent beside the date on every request, so the model spends the turn's
// allowance knowing what is left of it. Names no tool: a turn with search off reads it too.
export class BudgetMessage {
  static build(budget: TurnBudget): ChatMessage {
    return ChatMessage.system(
      [BudgetMessage.buildCountLine(budget), budget.runningLow ? RUNNING_LOW : ROOM_LEFT].join(
        '\n',
      ),
    )
  }

  private static buildCountLine(budget: TurnBudget): string {
    return (
      `This turn has ${budget.callsLeft} of its ${budget.allowance} calls left. ` +
      `The first tool call in a reply costs 1, and each further call in the same reply costs ` +
      `${budget.batchedCallCost}, so batch the calls you already know you need.`
    )
  }
}
