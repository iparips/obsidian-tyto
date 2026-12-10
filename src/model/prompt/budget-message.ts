import { ChatMessage } from '../providers/types'
import { TurnBudget } from '../turn-budget'

const ROOM_LEFT = [
  'Size the task against what is left: about one call for each search, and two for each note you read and change.',
  'Most tasks fit: do them, and do not mention the budget.',
  'Before your first tool call only, if the instruction itself shows the task needs more than twice the calls left, such as changing more notes than there are calls, make no tool call. Say it will not fit, and name the number to raise the Turn step budget setting to.',
  'A question that will not fit: search what fits, answer from it, and say what you did not search.',
  'Changes that may not fit: start, and make them note by note. If the calls run out, you will be asked to say what changed.',
]

const RUNNING_LOW = [
  'That is about to run out.',
  'If you are answering a question, stop searching and answer now from what you have. Say what you did not search, and if that leaves the question unanswered, name the number to raise the Turn step budget setting to.',
  'If you are changing notes, keep making the changes that fit, and do not stop to report: when the calls run out, you will be asked to say what changed.',
]

const SPENT = [
  'Reply to the user in words only: what you did, and what is left undone. Count a note as changed only where a tool result above shows the change applied.',
  'Then name the number to raise the Turn step budget setting to, counting what this turn spent and what the rest needs, and say that asking again after raising it would finish the task.',
]

// Sent beside the date on every request, so the model spends the turn's
// allowance knowing what is left of it. Names no tool: a turn with search off reads it too.
export class BudgetMessage {
  static build(budget: TurnBudget): ChatMessage {
    return ChatMessage.system(BudgetMessage.buildLines(budget).join('\n'))
  }

  // No calls left reaches here only on the summary request after the loop.
  private static buildLines(budget: TurnBudget): string[] {
    if (budget.callsLeft === 0) return [BudgetMessage.buildSpentLine(budget), ...SPENT]
    return [BudgetMessage.buildCountLine(budget), ...(budget.runningLow ? RUNNING_LOW : ROOM_LEFT)]
  }

  private static buildSpentLine(budget: TurnBudget): string {
    return `This turn has spent all of its ${budget.allowance} calls, so no tool can be called now.`
  }

  private static buildCountLine(budget: TurnBudget): string {
    return (
      `This turn has ${budget.callsLeft} of its ${budget.allowance} calls left. ` +
      `The first tool call in a reply costs 1, and each further call in the same reply costs ` +
      `${budget.batchedCallCost}, so batch the calls you already know you need.`
    )
  }
}
