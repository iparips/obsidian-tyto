import { ChatMessage, ChatProvider, ChatTurn, ToolSchema } from '../../../model/providers/types'
import { Outcome } from '../../../shared/models/outcome'
import { RETRY_DELAYS_MS } from '../eval-config'

// MistralProvider's wording for a response that was not ok.
const STATUS = /^API responded (\d{3})/
const TOO_MANY_REQUESTS = 429
const SERVER_ERROR = 500

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

// Concurrent cases meet the provider's rate limit, which is the provider's
// failure rather than the model's, so a 429 or 5xx is retried on a back-off.
export class RetryingChatProvider implements ChatProvider {
  constructor(
    private provider: ChatProvider,
    private waitFn: (ms: number) => Promise<void> = wait,
  ) {}

  async complete(
    messages: ChatMessage[],
    tools: ToolSchema[],
    signal?: AbortSignal,
  ): Promise<Outcome<ChatTurn>> {
    let outcome = await this.provider.complete(messages, tools, signal)
    for (const delay of RETRY_DELAYS_MS) {
      if (!RetryingChatProvider.isRetryable(outcome)) return outcome
      await this.waitFn(delay)
      outcome = await this.provider.complete(messages, tools, signal)
    }
    return outcome
  }

  private static isRetryable(outcome: Outcome<ChatTurn>): boolean {
    if (!outcome.hasFailed()) return false
    const status = Number(STATUS.exec(outcome.message)?.[1] ?? 0)
    return status === TOO_MANY_REQUESTS || status >= SERVER_ERROR
  }
}
