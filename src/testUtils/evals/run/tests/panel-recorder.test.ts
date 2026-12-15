import { describe, expect, it } from 'vitest'
import { PanelRecorder } from '../panel-recorder'
import { ProgressLine } from '../../../../engine/progress-line'
import { TranscriptRepository } from '../../../../session/transcript/transcript-repository'
import { AnswerRequest } from '../../../../engine/waiting/answer-request'
import { TurnEndingKind } from '../../../../model/history/turn-ending-kind'
import { Outcomes } from '../../../../shared/models/outcome'
import { aTurnResult } from '../../../builders'

const NOTE = 'note.md'

describe('PanelRecorder', () => {
  it('opens one turn on the utterance', () => {
    expect(new PanelRecorder('add milk', NOTE, new TranscriptRepository()).getItems()).toEqual([
      { kind: 'turn', target: NOTE, entries: [{ kind: 'user', text: 'add milk' }] },
    ])
  })

  it('joins each published progress line to the turn progress entry', () => {
    const recorder = new PanelRecorder('add milk', NOTE, new TranscriptRepository())
    const publisher = recorder.buildPublisher()

    publisher.publishProgressLine(ProgressLine.read('a.md'))
    publisher.publishProgressLine(ProgressLine.read('b.md'))

    const [turn] = recorder.getItems()
    expect(turn.kind === 'turn' && turn.entries[1]).toEqual({
      kind: 'progress',
      lines: [expect.objectContaining({ note: 'a.md' }), expect.objectContaining({ note: 'b.md' })],
    })
  })

  it('records the model answer as an answer entry with its sources', () => {
    const recorder = new PanelRecorder('which walk', NOTE, new TranscriptRepository())

    recorder.buildPublisher().publishModelAnswer('Saltmarsh Point', ['a.md'])

    const [turn] = recorder.getItems()
    expect(turn.kind === 'turn' && turn.entries[1]).toEqual({
      kind: 'answer',
      text: 'Saltmarsh Point',
      sources: ['a.md'],
    })
  })

  it('records a running-low warning as the panel shows it', () => {
    const recorder = new PanelRecorder('tidy them all', NOTE, new TranscriptRepository())

    recorder.buildPublisher().publishRunningLow('Two steps left.')

    expect(recorder.getItems()).toEqual([
      {
        kind: 'turn',
        target: NOTE,
        entries: [
          { kind: 'user', text: 'tidy them all' },
          { kind: 'warning', text: 'Two steps left.' },
        ],
      },
    ])
  })

  it('lands a recorded question in order with the progress', () => {
    const recorder = new PanelRecorder('add it', NOTE, new TranscriptRepository())
    const publisher = recorder.buildPublisher()

    publisher.publishProgressLine(ProgressLine.read('a.md'))
    recorder.recordQuestion(new AnswerRequest('which list?'))

    const [turn] = recorder.getItems()
    expect(turn.kind === 'turn' && turn.entries.map((entry) => entry.kind)).toEqual([
      'user',
      'progress',
      'question',
    ])
  })

  it('opens a second turn on a second utterance, holding the answers published after it', () => {
    const recorder = new PanelRecorder('which walk', NOTE, new TranscriptRepository())

    recorder.recordUtterance('tell me more')
    recorder.buildPublisher().publishModelAnswer('Saltmarsh Point', ['a.md'])

    expect(recorder.getItems()[1]).toEqual({
      kind: 'turn',
      target: NOTE,
      entries: [
        { kind: 'user', text: 'tell me more' },
        { kind: 'answer', text: 'Saltmarsh Point', sources: ['a.md'] },
      ],
    })
  })

  describe('when the turn comes back exhausted with a summary', () => {
    it('records the assistant entry and the error entry, as the panel does', () => {
      const recorder = new PanelRecorder('tidy them all', NOTE, new TranscriptRepository())

      recorder.recordResult(
        aTurnResult(
          Outcomes.failure('chat', 'Tyto ran out of steps for this turn after 20.'),
          TurnEndingKind.Exhausted,
          'Changed three notes.',
        ),
      )

      const [turn] = recorder.getItems()
      expect(turn.kind === 'turn' && turn.entries.slice(1)).toEqual([
        { kind: 'assistant', text: 'Changed three notes.' },
        { kind: 'error', step: 'chat', text: 'Tyto ran out of steps for this turn after 20.' },
      ])
    })
  })

  describe('when the note moves mid-turn', () => {
    it('relabels the open turn on a turn move', () => {
      const recorder = new PanelRecorder('add milk', NOTE, new TranscriptRepository())

      recorder.buildPublisher().publishTurnRetargeted('Lists/shopping.md')

      const [turn] = recorder.getItems()
      expect(turn.kind === 'turn' && turn.target).toBe('Lists/shopping.md')
    })

    it('leaves the open turn labelled on a session move', () => {
      const recorder = new PanelRecorder('add milk', NOTE, new TranscriptRepository())

      recorder.buildPublisher().publishSessionRetargeted('Lists/shopping.md')

      const [turn] = recorder.getItems()
      expect(turn.kind === 'turn' && turn.target).toBe(NOTE)
    })
  })
})
