import { ANSWER_RULES } from './search-rules/answer-rules'
import { GLOBBING_RULES } from './search-rules/globbing-rules'
import { GREPPING_RULES } from './search-rules/grepping-rules'
import { ASKING_RULES, CHOOSING_RULES } from './search-rules/offering-rules'
import { SEARCH_RESULT_RULES } from './search-rules/search-result-rules'
import { TAGGING_RULES } from './search-rules/tagging-rules'

const REACH_ORDER: readonly string[] = [
  'Reach a note in this order: run a listed command that opens it; glob for its',
  'path when you know roughly where it lives; grep for text you expect it to',
  'contain; offer what you found with choose_note; open what the user picked.',
  'To run several searches at once, make them as several tool calls in one step,',
  'never as calls written out in your reply.',
]

// How to reach a note that is not the open one, stated only where search is on.
export class SearchSection {
  static build(searchEnabled: boolean): string[] {
    return searchEnabled ? [SearchSection.rules()] : []
  }

  // Four ways to reach a note need a stated order, or the model reaches for the
  // most general (NFR6). Globbing before guessing is the rule the failing turn
  // needed: a listing shows the naming convention, a guessed name shows nothing.
  private static rules(): string {
    return [
      REACH_ORDER,
      GLOBBING_RULES,
      GREPPING_RULES,
      SEARCH_RESULT_RULES,
      ASKING_RULES,
      CHOOSING_RULES,
      TAGGING_RULES,
      ANSWER_RULES,
    ]
      .map((lines) => lines.join('\n'))
      .join('\n\n')
  }
}
