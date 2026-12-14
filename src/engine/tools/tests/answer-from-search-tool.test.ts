import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { aSession, aToolCall } from '../../../testUtils/builders'
import { aHarness } from '../../../testUtils/engine/harness-builder'
import { aProgressPublisher } from '../../../testUtils/engine/progress-publisher-builder'
import { NoNoteBound } from '../../note-binding/target-resolution'
import { CurrentTurnRepository } from '../../turn/repositories/current-turn-repository'
import { AnswerFromSearchTool } from '../answer-from-search-tool'

const FOUND = 'Projects/roof.md'
const OPEN = 'note.md'

describe('AnswerFromSearchTool', () => {
  let publishModelAnswer: Mock<(text: string, sources: string[]) => void>
  let repository: CurrentTurnRepository

  beforeEach(() => {
    publishModelAnswer = vi.fn()
    repository = new CurrentTurnRepository(new NoNoteBound())
    repository.pathsReturnedByVault.recordPaths([FOUND])
  })

  const aTool = (searchEnabled = true): AnswerFromSearchTool =>
    new AnswerFromSearchTool(
      aHarness({ searchEnabled }),
      aSession(OPEN),
      repository,
      aProgressPublisher({ publishModelAnswer }),
    )

  const answering = (sources: unknown) =>
    aToolCall('answer_from_search', { answer: 'It came to 12k.', sources })

  describe('when search is off', () => {
    it('refuses without publishing', () => {
      const outcome = aTool(false).answer(answering([FOUND]))

      expect(publishModelAnswer).not.toHaveBeenCalled()
      expect(outcome.refusal).toBe('searching the vault is turned off in settings')
    })
  })

  describe('when sources is not a list of strings', () => {
    it('refuses, naming the shape', () => {
      const outcome = aTool().answer(answering(FOUND))

      expect(outcome.refusal).toMatch(/^sources must be a list of note paths/)
    })
  })

  describe('when a source is one no tool returned', () => {
    it('refuses, naming the source', () => {
      const outcome = aTool().answer(answering(['Projects/garage.md']))

      expect(outcome.refusal).toMatch(
        /^no note a search or read returned .* Projects\/garage\.md\./,
      )
    })
  })

  describe('when every source was returned or is the open note', () => {
    it('publishes the answer with each source spelled as returned', () => {
      aTool().answer(answering(['Projects/roof', OPEN]))

      expect(publishModelAnswer).toHaveBeenCalledExactlyOnceWith('It came to 12k.', [FOUND, OPEN])
    })
  })
})
