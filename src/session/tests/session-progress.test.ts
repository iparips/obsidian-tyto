import { beforeEach, describe, expect, it } from 'vitest'
import { SessionProgress } from '../session-progress'
import {
  ModelCallReport,
  RetargetReport,
  SessionListeners,
  ProgressLineReport,
} from '../session-listeners'
import { AgentsMdChain, AgentsMdFile } from '../../agents'
import { ProgressLine } from '../../engine'

// A skill and a resolved chain are things the turn did, so they belong in the
// numbered list. Published on their own channels they landed beside it, and a
// skill loaded before an edit read as though it came after.
describe('SessionProgress', () => {
  let listeners: SessionListeners
  let steps: ProgressLineReport[]

  beforeEach(() => {
    listeners = new SessionListeners()
    steps = []
    listeners.steps.subscribe((step) => steps.push(step))
  })

  const publisherOf = () => new SessionProgress(listeners)

  describe('when a skill is loaded', () => {
    it('reports the skill as a step, so it is numbered with the rest', () => {
      publisherOf().publishSkillLoaded('shopping-list')

      expect(steps).toEqual([
        {
          label: 'Loaded skill',
          detail: 'shopping-list',
          refused: false,
          note: null,
          wroteDirect: false,
        },
      ])
    })

    it('keeps a skill in the order it was loaded, before a later edit', () => {
      const publisher = publisherOf()

      publisher.publishSkillLoaded('shopping-list')
      publisher.publishProgressLine(ProgressLine.edited('applied', 'Lists/todo.md'))

      expect(steps.map((step) => step.label)).toEqual(['Loaded skill', 'Edit'])
    })
  })

  describe('when the session moves', () => {
    it('publishes the path as a move the running turn ignores', () => {
      const retargets: RetargetReport[] = []
      listeners.retargets.subscribe((report) => retargets.push(report))

      publisherOf().publishSessionRetargeted('Lists/todo.md')

      expect(retargets).toEqual([{ path: 'Lists/todo.md', movesTurn: false }])
    })

    // Not a step: a retarget belongs to the moment it happened, and the note it
    // moved to is what the next turn names as its target.
    it('publishes no step, since a session move belongs to no turn', () => {
      publisherOf().publishSessionRetargeted('Lists/todo.md')

      expect(steps).toEqual([])
    })
  })

  describe('when a tool moves the turn', () => {
    it('publishes the path as a move of the running turn', () => {
      const retargets: RetargetReport[] = []
      listeners.retargets.subscribe((report) => retargets.push(report))

      publisherOf().publishTurnRetargeted('Lists/todo.md')

      expect(retargets).toEqual([{ path: 'Lists/todo.md', movesTurn: true }])
    })

    // The tool already said so in its own step.
    it('publishes no step for the move', () => {
      publisherOf().publishTurnRetargeted('Lists/todo.md')

      expect(steps).toEqual([])
    })
  })

  describe('when a chain of instructions resolves', () => {
    const chainOf = () => new AgentsMdChain([new AgentsMdFile('AGENTS.md', '', 'be brief')])

    it('reports the instructions as a step, so they are numbered with the rest', () => {
      publisherOf().publishInstructionsResolved(chainOf())

      expect(steps.map((step) => step.label)).toEqual(['Loaded agent instructions'])
    })

    it('names what applied without repeating the label', () => {
      publisherOf().publishInstructionsResolved(chainOf())

      expect(steps[0].detail).not.toContain('Instructions applied')
    })

    it('reports an unchanged chain once, since a retarget resolves it again', () => {
      const publisher = publisherOf()

      publisher.publishInstructionsResolved(chainOf())
      publisher.publishInstructionsResolved(chainOf())

      expect(steps).toHaveLength(1)
    })

    it('reports nothing when the chain is empty', () => {
      publisherOf().publishInstructionsResolved(new AgentsMdChain())

      expect(steps).toEqual([])
    })
  })

  describe('when a provider call runs', () => {
    let modelCalls: ModelCallReport[]

    beforeEach(() => {
      modelCalls = []
      listeners.modelCalls.subscribe((report) => modelCalls.push(report))
    })

    it('publishes a call in flight with no duration when it starts', () => {
      publisherOf().publishModelCallStarted()

      expect(modelCalls).toEqual([{ inFlight: true, durationMs: null }])
    })

    it('publishes no call in flight, with the call duration, when it ends', () => {
      publisherOf().publishModelCallEnded(4200)

      expect(modelCalls).toEqual([{ inFlight: false, durationMs: 4200 }])
    })
  })

  describe('when the turn runs low', () => {
    it('publishes the warning', () => {
      const warnings: string[] = []
      listeners.warnings.subscribe((text) => warnings.push(text))

      publisherOf().publishRunningLow('Tyto is near its step limit.')

      expect(warnings).toEqual(['Tyto is near its step limit.'])
    })
  })
})
