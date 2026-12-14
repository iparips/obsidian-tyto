import { AgentsMdChain } from '../agents'
import { ProgressLine } from './progress-line'

// What a turn publishes as it runs. One way: nothing here returns anything the
// turn reads, and a silent publisher is a working engine. The plugin implements
// it, so the engine narrates without knowing where any of it lands.
export interface TurnProgressPublisher {
  publishModelAnswer(text: string, sources: string[]): void
  // The session's note moved, whoever moved it: the next turn starts there.
  publishSessionRetargeted(path: string | null): void
  publishInstructionsResolved(chain: AgentsMdChain): void
  publishSkillLoaded(name: string): void
  // A tool moved the running turn's target, so the turn now writes there.
  // Null when the tool opened a file that is not markdown: the session unbinds.
  publishTurnRetargeted(path: string | null): void
  // Said once, as the turn nears its cap, so a user watching a long turn can
  // stop it rather than waiting for it to fail.
  publishRunningLow(text: string): void
  // Every step a turn takes, collapsed in the panel: the entries say what the
  // turn produced, and this says what it did to get there.
  publishProgressLine(step: ProgressLine): void
  // What the turn has spent of its allowance, said each time it is charged so
  // the panel can show the total climbing rather than only where it stopped.
  publishSpend(used: number, budget: number): void
  // Either side of each provider call, so the panel can count the wait on
  // the provider apart from the harness's own work.
  publishModelCallStarted(): void
  publishModelCallEnded(durationMs: number): void
}
