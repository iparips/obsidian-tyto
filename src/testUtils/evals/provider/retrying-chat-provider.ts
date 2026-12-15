import { ChatMessage } from '../../../model/providers/models/chat-message'
import { ChatProvider, ChatStreamListener, OfferedTools } from '../../../model'
import { ChatTurn } from '../../../model/providers/models/chat-turn'
import { Outcome } from '../../../shared/models/outcome'
import { RETRY_DELAYS_MS } from '../eval-config'
import { ProviderStatus } from './provider-status'

const TOO_MANY_REQUESTS = 429
const SERVER_ERROR = 500

const wait = (ms: number): Promise<void> => new Promise((resolveFn) => setTimeout(resolveFn, ms))

// Concurrent cases meet the provider's rate limit, which is the provider's
// failure rather than the model's, so a 429 or 5xx is retried on a back-off.
export class RetryingChatProvider implements ChatProvider {
  constructor(
    private provider: ChatProvider,
    private waitFn: (ms: number) => Promise<void> = wait,
  ) {}

  async complete(
    messages: ChatMessage[],
    offered: OfferedTools,
    signal?: AbortSignal,
    listener?: ChatStreamListener,
  ): Promise<Outcome<ChatTurn>> {
    let outcome = await this.provider.complete(messages, offered, signal, listener)
    /* eslint-disable no-restricted-syntax, max-depth -- Each retry waits for the one before; forEach would send them at once */
    for (const delay of RETRY_DELAYS_MS) {
      if (!RetryingChatProvider.isRetryable(outcome)) return outcome
      await this.waitFn(delay)
      outcome = await this.provider.complete(messages, offered, signal, listener)
    }
    /* eslint-enable no-restricted-syntax, max-depth -- end of the loop */
    return outcome
  }

  private static isRetryable(outcome: Outcome<ChatTurn>): boolean {
    const status = ProviderStatus.of(outcome)
    return status === TOO_MANY_REQUESTS || status >= SERVER_ERROR
  }
}
