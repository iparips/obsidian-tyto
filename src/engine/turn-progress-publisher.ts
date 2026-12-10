import { AgentsMdChain } from '../agents/agents-md-chain'
import { ProgressLine } from './progress-line'

// What a turn publishes as it runs. One way: nothing here returns anything the
// turn reads, and a silent publisher is a working engine. The plugin supplies
// the callbacks, so the engine narrates without knowing where any of it lands.
export class TurnProgressPublisher {
  constructor(
    readonly publishModelAnswerFn: (text: string, sources: string[]) => void,
    // The session's note moved, whoever moved it: the next turn starts there.
    readonly sessionRetargetedFn: (path: string | null) => void,
    readonly instructionsResolvedFn: (chain: AgentsMdChain) => void,
    readonly skillLoadedFn: (name: string) => void,
    // A tool moved the running turn's target, so the turn now writes there.
    // Null when the tool opened a file that is not markdown: the session unbinds.
    readonly turnRetargetedFn: (path: string | null) => void,
    // Said once, as the turn nears its cap, so a user watching a long turn can
    // stop it rather than waiting for it to fail.
    readonly runningLowFn: (text: string) => void = () => undefined,
    // Every step a turn takes, collapsed in the panel: the entries say what the
    // turn produced, and this says what it did to get there.
    readonly publishProgressLineFn: (step: ProgressLine) => void = () => undefined,
    // What the turn has spent of its allowance, said each time it is charged so
    // the panel can show the total climbing rather than only where it stopped.
    readonly spentFn: (used: number, budget: number) => void = () => undefined,
    // Either side of each provider call, so the panel can count the wait on
    // the provider apart from the harness's own work.
    readonly modelCallStartedFn: () => void = () => undefined,
    readonly modelCallEndedFn: (durationMs: number) => void = () => undefined,
  ) {}

  static silent(): TurnProgressPublisher {
    return new TurnProgressPublisher(
      () => undefined,
      () => undefined,
      () => undefined,
      () => undefined,
      () => undefined,
    )
  }
}
