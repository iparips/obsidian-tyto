import { vi, Mock } from 'vitest'
import { App } from 'obsidian'
import { AgentsMdRepository } from '../../agents'
import { EditEngine } from '../../engine/edit-engine'
import { SessionRepository } from '../../engine/session-repository'
import { ChatProvider } from '../../model'
import { Outcomes } from '../../shared/models/outcome'
import { aSession, aTextTurn, aToolCall, aToolTurn, stepTextOf } from '../builders'
import { FakeCommandRegistry } from '../fake-command-registry'
import { FakeNoteLocator } from '../fake-note-locator'
import { FakeEditor } from '../obsidian/fake-editor'
import { FakeVault } from '../obsidian/fake-vault'
import { FakeWorkspace } from '../obsidian/fake-workspace'
import { anEngine } from './engine-builders'
import { aHarness } from './harness-builder'
import { aProgressPublisher } from './progress-publisher-builder'

export const DAILY = 'Journal/2026-09-02.md'
export const SHOPPING = 'Lists/shopping.md'

// A session on note.md beside two notes a command can open, with every event
// the turn publishes recorded. Built fresh per test, so the split files that
// exercise commands, retargets and search answers share one setup.
export class HarnessEngineFixture {
  readonly editor = new FakeEditor('# Budget\n\nbody')
  readonly dailyEditor = new FakeEditor('# Today\n\n## Meetings\n')
  readonly completeFn: Mock<ChatProvider['complete']> = vi.fn()
  readonly registry = new FakeCommandRegistry()
    .withCommand('daily-notes:goto-today', 'Open today')
    .withCommand('daily-notes:goto-shopping', 'Open shopping')
  readonly workspace = new FakeWorkspace('note.md')
  readonly vault = new FakeVault()
  readonly instructionVault = new FakeVault()
  readonly sessions: SessionRepository = aSession()
  readonly noteLocator = new FakeNoteLocator()
    .withOpenNote('note.md', this.editor)
    .withOpenNote(DAILY, this.dailyEditor)
    .withOpenNote(SHOPPING, new FakeEditor('# Shopping\n\n- milk\n'))
  readonly steps: string[] = []
  readonly answers: { text: string; sources: string[] }[] = []
  readonly sessionMoves: (string | null)[] = []
  readonly turnMoves: (string | null)[] = []

  opensDailyNote(): void {
    this.registry.executeCommandById = (id: string) => {
      this.registry.executed.push(id)
      this.workspace.finishesOpening(DAILY)
      return true
    }
  }

  // A note per command, so a batch of two commands moves the target twice where
  // the single-note helper would move it once and then find it already there.
  opensANotePerCommand(notesByCommandId: Record<string, string>): void {
    this.registry.executeCommandById = (id: string) => {
      this.registry.executed.push(id)
      this.workspace.finishesOpening(notesByCommandId[id])
      return true
    }
  }

  engineOf(allowed: string[] = ['daily-notes:*'], searchEnabled = true): EditEngine {
    return anEngine(
      { complete: this.completeFn },
      {
        sessions: this.sessions,
        noteLocator: this.noteLocator,
        vault: this.vault,
        agentsMdRepository: new AgentsMdRepository(this.instructionVault.asVault()),
        harnessToolsService: aHarness({
          vault: this.vault,
          app: this.appOf(),
          allowList: allowed,
          searchEnabled,
        }),
        progress: this.recordingPublisher(),
      },
    )
  }

  respondsWith(...turns: ReturnType<typeof aToolTurn>[]): void {
    turns.forEach((turn) => this.completeFn.mockResolvedValueOnce(Outcomes.success(turn)))
    this.completeFn.mockResolvedValue(Outcomes.success(aTextTurn('done')))
  }

  runCommand(): ReturnType<typeof aToolTurn> {
    return aToolTurn(this.commandOpening('daily-notes:goto-today'))
  }

  commandOpening(commandId: string): ReturnType<typeof aToolCall> {
    return aToolCall('run_command', { command_id: commandId })
  }

  private appOf(): App {
    return { ...this.registry.asApp(), workspace: this.workspace.asWorkspace() } as unknown as App
  }

  private recordingPublisher() {
    return aProgressPublisher({
      publishModelAnswer: (text, sources) => this.answers.push({ text, sources }),
      publishSessionRetargeted: (path) => this.sessionMoves.push(path),
      publishSkillLoaded: (name) => this.steps.push(`Loaded skill: ${name}`),
      publishTurnRetargeted: (path) => this.turnMoves.push(path),
      publishProgressLine: (step) => this.steps.push(stepTextOf(step)),
    })
  }
}
