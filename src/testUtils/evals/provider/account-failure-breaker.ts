import { ChatMessage } from '../../../model/providers/models/chat-message'
import { ChatProvider, ChatStreamListener, OfferedTools } from '../../../model'
import { ChatTurn } from '../../../model/providers/models/chat-turn'
import { Outcome, Outcomes } from '../../../shared/models/outcome'
import { ACCOUNT_FAILURES_TO_STOP } from '../eval-config'
import { ProviderStatus } from './provider-status'

// Unauthorised, payment required, forbidden: the account, not the request.
const ACCOUNT_STATUSES = [401, 402, 403]

// Stops calling the provider once the account keeps failing, so spent credit ends
// a suite with one reason rather than a column of errors. Shared by every case.
export class AccountFailureBreaker implements ChatProvider {
  private failuresInARow = 0
  private lastFailure = ''

  constructor(private provider: ChatProvider) {}

  async complete(
    messages: ChatMessage[],
    offered: OfferedTools,
    signal?: AbortSignal,
    listener?: ChatStreamListener,
  ): Promise<Outcome<ChatTurn>> {
    const stopped = this.getStopReason()
    if (stopped !== null) return Outcomes.failure('chat', stopped)
    const outcome = await this.provider.complete(messages, offered, signal, listener)
    this.record(outcome)
    return outcome
  }

  // Null while the provider is still being called.
  getStopReason(): string | null {
    if (this.failuresInARow < ACCOUNT_FAILURES_TO_STOP) return null
    return `stopped calling the provider after ${ACCOUNT_FAILURES_TO_STOP} account failures in a row, the last: ${this.lastFailure}`
  }

  private record(outcome: Outcome<ChatTurn>): void {
    if (!ACCOUNT_STATUSES.includes(ProviderStatus.of(outcome))) {
      this.failuresInARow = 0
      return
    }
    this.failuresInARow += 1
    this.lastFailure = outcome.hasFailed() ? outcome.message : ''
  }
}
