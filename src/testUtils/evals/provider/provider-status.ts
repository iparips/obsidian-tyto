import { ChatTurn } from '../../../model/providers/models/chat-turn'
import { Outcome } from '../../../shared/models/outcome'

// MistralProvider's wording for a response that was not ok.
const STATUS = /^API responded (\d{3})/

export class ProviderStatus {
  // The HTTP status a failed call reports, or 0 for a success or a failure with none.
  static of(outcome: Outcome<ChatTurn>): number {
    if (!outcome.hasFailed()) return 0
    return Number(STATUS.exec(outcome.message)?.[1] ?? 0)
  }
}
