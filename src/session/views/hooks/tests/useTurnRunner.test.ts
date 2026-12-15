import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { renderHook } from '@testing-library/preact'
import { useTurnRunner, TurnRunnerPorts } from '../useTurnRunner'
import { PanelAction } from '../../../models/panel-action'
import { Outcomes } from '../../../../shared/models/outcome'
import { TurnEnding } from '../../../../engine'
import { TurnEndingKind } from '../../../../model'
import { aTurnEnding } from '../../../../testUtils/builders'

describe('useTurnRunner', () => {
  let dispatchFn: Mock<(action: PanelAction) => void>
  let processUtteranceFn: Mock<(text: string) => Promise<TurnEnding>>
  let notifySucceededFn: Mock<(summary: string) => void>
  let notifyFailedFn: Mock<(message: string) => void>

  beforeEach(() => {
    dispatchFn = vi.fn()
    processUtteranceFn = vi.fn()
    notifySucceededFn = vi.fn()
    notifyFailedFn = vi.fn()
  })

  const runTurn = async (text = 'add milk', transcriptionMs?: number) => {
    const ports: TurnRunnerPorts = {
      processUtterance: processUtteranceFn,
      notifySucceeded: notifySucceededFn,
      notifyFailed: notifyFailedFn,
    }
    const { result } = renderHook(() => useTurnRunner(ports, 'todo.md', dispatchFn))
    await result.current(text, transcriptionMs)
  }

  const endingAfter = async (turn: TurnEnding) => {
    processUtteranceFn.mockResolvedValue(turn)
    await runTurn()
    return dispatchFn.mock.lastCall?.[0]
  }

  it('dispatches the transcript with the target note before the turn runs', () => {
    processUtteranceFn.mockReturnValue(new Promise(() => undefined))

    void runTurn('add milk', 1800)

    expect(dispatchFn.mock.calls).toEqual([
      [{ type: 'transcript', text: 'add milk', target: 'todo.md', transcriptionMs: 1800 }],
    ])
  })

  it('dispatches turnAnswered and notifies success when the turn ended on its answer', async () => {
    const turn = aTurnEnding(Outcomes.success('It was 12k.'), TurnEndingKind.Answered)

    const ending = await endingAfter(turn)

    expect(notifySucceededFn).toHaveBeenCalledWith('It was 12k.')
    expect(ending).toEqual({ type: 'turnAnswered' })
  })

  it('dispatches the summary and notifies success when the turn succeeded', async () => {
    const ending = await endingAfter(aTurnEnding(Outcomes.success('made the edit')))

    expect(notifySucceededFn).toHaveBeenCalledWith('made the edit')
    expect(ending).toEqual({ type: 'summary', text: 'made the edit' })
  })

  it('dispatches turnCancelled and notifies nobody when the user cancelled', async () => {
    const ending = await endingAfter(aTurnEnding(Outcomes.cancelled('chat', ['todo.md'])))

    expect(notifySucceededFn).not.toHaveBeenCalled()
    expect(notifyFailedFn).not.toHaveBeenCalled()
    expect(ending).toEqual({ type: 'turnCancelled', notesWritten: ['todo.md'] })
  })

  it('dispatches turnExhausted with the closing summary when the turn ran out of steps', async () => {
    const turn = aTurnEnding(
      Outcomes.failure('chat', 'Tyto ran out of steps'),
      TurnEndingKind.Exhausted,
      'Changed three notes.',
    )

    const ending = await endingAfter(turn)

    expect(notifyFailedFn).toHaveBeenCalledWith('Tyto ran out of steps')
    expect(ending).toEqual({
      type: 'turnExhausted',
      summary: 'Changed three notes.',
      message: 'Tyto ran out of steps',
    })
  })

  it('dispatches failed and notifies the failure when the turn failed', async () => {
    const ending = await endingAfter(aTurnEnding(Outcomes.failure('chat', 'it broke')))

    expect(notifyFailedFn).toHaveBeenCalledWith('it broke')
    expect(ending).toEqual({ type: 'failed', step: 'chat', message: 'it broke' })
  })
})
