import { ChatMessage } from './providers/types'
import { AgentsMdChain } from '../agents'
import { ModelCapabilities } from './model-capabilities'
import { StepContext } from './step-context'

// What the messages of one call are made of. A value, so the arguments travel
// together rather than as a signature every caller has to keep in order.
// The abort signal is not here: it is what the provider call takes alongside
// the messages, not what the messages say.
export class ModelRequest {
  constructor(
    readonly capabilities: ModelCapabilities,
    readonly agentsMdChain: AgentsMdChain,
    readonly step: StepContext,
    readonly chatHistory: readonly ChatMessage[],
  ) {}
}
