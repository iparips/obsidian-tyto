import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, screen } from '@testing-library/preact'
import userEvent from '@testing-library/user-event'
import { TurnResult } from '../../../engine'
import { SessionPanelHarness } from '../../../testUtils/session-panel-harness'

describe('SessionPanel', () => {
  let harness: SessionPanelHarness

  beforeEach(() => {
    vi.clearAllMocks()
    harness = new SessionPanelHarness()
  })

  describe('when the model asks which note it should open', () => {
    let askPanel: (request: {
      candidates: readonly string[]
      purpose: string
    }) => Promise<string | null>
    const onChoiceRequested = (
      listenerFn: (request: {
        candidates: readonly string[]
        purpose: string
      }) => Promise<string | null>,
    ) => {
      askPanel = listenerFn
      return () => undefined
    }

    // The turn is parked on this promise, so the test holds it the way the
    // engine does and asserts what the panel does while it waits.
    const requestChoice = (candidates = ['Lists/todo.md', 'Lists/shopping.md']) => {
      let answer: Promise<string | null> = Promise.resolve(null)
      act(() => {
        answer = askPanel({ candidates, purpose: 'add toilet paper' })
      })
      return answer
    }

    // The turn never settles, so the panel stays in a running phase the way it
    // does while the engine waits on the model.
    beforeEach(() => {
      harness.processUtteranceFn.mockReturnValue(new Promise<TurnResult>(() => undefined))
      harness.render({ onChoiceRequested })
    })

    it('says what the pick is for when a shortlist is offered', async () => {
      requestChoice()

      expect(screen.getByText('add toilet paper')).toBeTruthy()
    })

    it('names every candidate with its full path when a shortlist is offered', async () => {
      requestChoice()

      expect(screen.getByRole('button', { name: 'Choose Lists/todo.md' })).toBeTruthy()
      expect(screen.getByRole('button', { name: 'Choose Lists/shopping.md' })).toBeTruthy()
    })

    it('offers a decline beside the candidates when a shortlist is offered', async () => {
      requestChoice()

      expect(screen.getByRole('button', { name: 'Decline every note' })).toBeTruthy()
    })

    it('offers the one candidate as a row when the shortlist holds one note', async () => {
      requestChoice(['Lists/todo.md'])

      expect(screen.getByRole('button', { name: 'Choose Lists/todo.md' })).toBeTruthy()
    })

    it('answers the picked path when a candidate is clicked', async () => {
      const answer = requestChoice()

      await userEvent.click(screen.getByRole('button', { name: 'Choose Lists/shopping.md' }))

      expect(await answer).toBe('Lists/shopping.md')
    })

    it('answers null when the decline is clicked', async () => {
      const answer = requestChoice()

      await userEvent.click(screen.getByRole('button', { name: 'Decline every note' }))

      expect(await answer).toBeNull()
    })

    it('replaces the rows with the outcome once answered', async () => {
      requestChoice()

      await userEvent.click(screen.getByRole('button', { name: 'Choose Lists/todo.md' }))

      expect(screen.queryByRole('button', { name: 'Choose Lists/todo.md' })).toBeNull()
    })

    it('names the note the user picked once answered', async () => {
      requestChoice()

      await userEvent.click(screen.getByRole('button', { name: 'Choose Lists/todo.md' }))

      expect(screen.getByText('Chose Lists/todo.md')).toBeTruthy()
    })

    it('says the shortlist was declined once declined', async () => {
      requestChoice()

      await userEvent.click(screen.getByRole('button', { name: 'Decline every note' }))

      expect(screen.getByText('Declined every note offered')).toBeTruthy()
    })

    it('disables the input row while choosing, so no utterance queues behind it', async () => {
      requestChoice()

      expect(screen.getByLabelText('Instruction').hasAttribute('disabled')).toBe(true)
    })

    it('answers null when the turn is cancelled while choosing', async () => {
      const answer = requestChoice()

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(await answer).toBeNull()
    })
  })

  describe('when the model asks the user a question', () => {
    let askPanel: (request: { question: string; suggestions: readonly string[] }) => Promise<string>
    const onQuestionAsked = (
      listenerFn: (request: {
        question: string
        suggestions: readonly string[]
      }) => Promise<string>,
    ) => {
      askPanel = listenerFn
      return () => undefined
    }

    // The turn is parked on this promise, so the test holds it the way the
    // engine does and asserts what the panel does while it waits.
    const askQuestion = (suggestions: readonly string[] = ['Lists/a.md', 'Lists/b.md']) => {
      let answer: Promise<string> = Promise.resolve('')
      act(() => {
        answer = askPanel({ question: 'Which shopping list?', suggestions })
      })
      return answer
    }

    beforeEach(() => {
      harness.processUtteranceFn.mockReturnValue(new Promise<TurnResult>(() => undefined))
      harness.render({ onQuestionAsked })
    })

    it('renders the question text when a question is asked', () => {
      askQuestion()

      expect(screen.getByText('Which shopping list?')).toBeTruthy()
    })

    it('renders a button per suggestion when suggestions are offered', () => {
      askQuestion()

      expect(screen.getByLabelText('Suggested answers').querySelectorAll('button')).toHaveLength(2)
    })

    it('renders no suggestion buttons when none are offered', () => {
      askQuestion([])

      expect(screen.getByLabelText('Suggested answers').querySelectorAll('button')).toHaveLength(0)
    })

    it('leaves the input live while asking, unlike while thinking', () => {
      askQuestion()

      expect(screen.getByLabelText('Instruction').hasAttribute('disabled')).toBe(false)
    })

    // A suggestion is a whole answer and FR19 is that the user picks one
    // without typing. Filling the box still asks them to press send, which is
    // typing-adjacent work to confirm a choice they already made.
    it('answers the question when a suggestion is clicked', async () => {
      const answer = askQuestion()

      await userEvent.click(screen.getByRole('button', { name: 'Lists/a.md' }))

      expect(await answer).toBe('Lists/a.md')
    })

    it('leaves the input empty when a suggestion is clicked, since it was sent', async () => {
      askQuestion()

      await userEvent.click(screen.getByRole('button', { name: 'Lists/a.md' }))

      expect(screen.getByLabelText<HTMLInputElement>('Instruction').value).toBe('')
    })

    it('answers with the typed text when the user sends while asking', async () => {
      const answer = askQuestion()

      await userEvent.type(screen.getByLabelText('Instruction'), 'the one in Lists{Enter}')

      expect(await answer).toBe('the one in Lists')
    })

    it('starts no new turn when the user sends while asking', async () => {
      askQuestion()

      await userEvent.type(screen.getByLabelText('Instruction'), 'the one in Lists{Enter}')

      expect(harness.processUtteranceFn).not.toHaveBeenCalled()
    })

    it('answers with an empty answer when the turn is cancelled while asking', async () => {
      const answer = askQuestion()

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(await answer).toBe('')
    })

    it('keeps the question text on screen when the turn is cancelled while asking', async () => {
      askQuestion()

      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(screen.getByText('Which shopping list?')).toBeTruthy()
    })
  })
})
