import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NOTICES } from '../../testUtils/__mocks__/obsidian'
import { LeafPresence, SessionChannels } from '../session-channels'
import { TranscriptRepository } from '../../session'
import {
  ChoiceRequest,
  EditEngine,
  NotesChosenByUserRepository,
  ProgressLine,
  TurnCancellationController,
} from '../../engine'

describe('SessionChannels', () => {
  let leaf: LeafPresence
  let channels: SessionChannels

  beforeEach(() => {
    NOTICES.length = 0
    leaf = { isVisible: () => false, reveal: vi.fn() }
    channels = SessionChannels.forLeaf(leaf, 'confirm')
  })

  // A service the panel calls through, so a stub of its two methods is enough.
  const anEngine = () =>
    ({ processUtterance: vi.fn(), cancelTurn: vi.fn() }) as unknown as EditEngine

  const propsOf = () => channels.buildEnginePanelProps(anEngine())

  const progress = () => channels.buildSessionProgress(new TranscriptRepository())

  describe('buildEnginePanelProps', () => {
    describe('when the panel subscribes to each session channel', () => {
      it("hands a published warning to onWarning's listener", () => {
        const listenerFn = vi.fn()
        propsOf().onWarning?.(listenerFn)

        progress().publishRunningLow('two steps left')

        expect(listenerFn).toHaveBeenCalledWith('two steps left')
      })

      it("hands a published progress line to onProgressLine's listener", () => {
        const listenerFn = vi.fn()
        propsOf().onProgressLine?.(listenerFn)

        progress().publishProgressLine(ProgressLine.globbed('*.md', 2))

        expect(listenerFn).toHaveBeenCalledWith({
          label: 'Globbed',
          detail: '*.md — 2 notes',
          refused: false,
          note: null,
          wroteDirect: false,
        })
      })

      it("hands a published spend to onTurnSpent's listener", () => {
        const listenerFn = vi.fn()
        propsOf().onTurnSpent?.(listenerFn)

        progress().publishSpend(3, 10)

        expect(listenerFn).toHaveBeenCalledWith({ used: 3, budget: 10 })
      })

      it("hands a published model call to onModelCall's listener", () => {
        const listenerFn = vi.fn()
        propsOf().onModelCall?.(listenerFn)

        progress().publishModelCallEnded(120)

        expect(listenerFn).toHaveBeenCalledWith({ inFlight: false, durationMs: 120 })
      })

      it("hands a published answer to onAnswer's listener", () => {
        const listenerFn = vi.fn()
        propsOf().onAnswer?.(listenerFn)

        progress().publishModelAnswer('Tuesday', ['day.md'])

        expect(listenerFn).toHaveBeenCalledWith({ text: 'Tuesday', sources: ['day.md'] })
      })

      it("hands a published retarget to onTargetNoteChanged's listener", () => {
        const listenerFn = vi.fn()
        propsOf().onTargetNoteChanged?.(listenerFn)

        progress().publishSessionRetargeted('day.md')

        expect(listenerFn).toHaveBeenCalledWith({ path: 'day.md', movesTurn: false })
      })
    })

    describe('when the panel sends an utterance', () => {
      it('asks the engine to process it', () => {
        const engine = anEngine()

        channels.buildEnginePanelProps(engine).processUtterance('add a heading')

        expect(engine.processUtterance).toHaveBeenCalledWith('add a heading')
      })
    })

    describe('when the panel cancels', () => {
      it('asks the engine to cancel the turn', () => {
        const engine = anEngine()

        channels.buildEnginePanelProps(engine).cancelTurn?.()

        expect(engine.cancelTurn).toHaveBeenCalledOnce()
      })
    })

    describe('when a turn finishes while the leaf is hidden', () => {
      it('shows a notice that reveals the leaf when tapped', () => {
        propsOf().notifySucceeded?.('Added a heading.')

        NOTICES[0].messageEl.click()

        expect(leaf.reveal).toHaveBeenCalledOnce()
      })
    })

    describe('when a turn fails while the leaf is hidden', () => {
      it('shows the failure notice', () => {
        propsOf().notifyFailed?.('the key was rejected')

        expect(NOTICES.map((notice) => notice.message)).toEqual([
          'Tyto failed: the key was rejected Tap to view.',
        ])
      })
    })
  })

  describe('buildEngineAskers', () => {
    describe('when the engine asks the user to choose a note', () => {
      it("hands the choice to onChoiceRequested's listener", async () => {
        const listenerFn = vi.fn(() => Promise.resolve('a.md'))
        propsOf().onChoiceRequested?.(listenerFn)
        const request = new ChoiceRequest(['a.md', 'b.md'], 'add an item')

        await channels
          .buildEngineAskers()
          .noteChoiceService?.(new TurnCancellationController(), new NotesChosenByUserRepository())
          .choose(request)

        expect(listenerFn).toHaveBeenCalledWith(request)
      })
    })

    describe('when the engine asks the user a question', () => {
      it("hands the question to onQuestionAsked's listener", async () => {
        const listenerFn = vi.fn(() => Promise.resolve('the blue one'))
        propsOf().onQuestionAsked?.(listenerFn)
        const request = { question: 'Which shirt?', suggestions: [] }

        await channels
          .buildEngineAskers()
          .userQuestionService?.(new TurnCancellationController())
          .answerTo(request)

        expect(listenerFn).toHaveBeenCalledWith(request)
      })
    })
  })
})
