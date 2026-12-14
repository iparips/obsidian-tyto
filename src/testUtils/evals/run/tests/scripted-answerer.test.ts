import { describe, expect, it } from 'vitest'
import { ScriptedAnswerer } from '../scripted-answerer'
import { PanelRecorder } from '../panel-recorder'
import { ChoiceRequest } from '../../../../engine/waiting/choice-request'
import { AnswerRequest } from '../../../../engine/waiting/answer-request'
import { TurnCancellationController } from '../../../../engine/turn/turn-cancellation-controller'
import { NotesChosenByUserRepository } from '../../../../engine/turn/repositories/notes-chosen-by-user-repository'
import { TranscriptRepository } from '../../../../session/transcript/transcript-repository'
import { OpenMode } from '../../../../settings/settings'
import { ScriptedAnswerLists } from '../../case/eval-case'

const answererOf = (lists: Partial<ScriptedAnswerLists>, mode: OpenMode = 'confirm') => {
  const panel = new PanelRecorder('add it', null, new TranscriptRepository())
  const answerer = new ScriptedAnswerer({ chooseNote: [], askUser: [], ...lists }, mode, panel)
  const askers = answerer.buildAskers()
  const cancellation = new TurnCancellationController()
  return {
    panel,
    answerer,
    choices: askers.noteChoiceService!(cancellation, new NotesChosenByUserRepository()),
    questions: askers.userQuestionService!(cancellation),
  }
}

const pick = (...candidates: string[]) => new ChoiceRequest(candidates, 'add to the list')

describe('ScriptedAnswerer', () => {
  describe('buildAskers', () => {
    it('answers choices in the order the case lists them', async () => {
      const { choices } = answererOf({ chooseNote: ['b.md', 'a.md'] })

      expect([
        await choices.choose(pick('a.md', 'b.md')),
        await choices.choose(pick('a.md', 'b.md')),
      ]).toEqual(['b.md', 'a.md'])
    })

    it('answers a decline as none of these', async () => {
      const { choices } = answererOf({ chooseNote: [null] })

      expect(await choices.choose(pick('a.md', 'b.md'))).toBeNull()
    })

    it('consumes a choose_note entry for a write_note confirmation', async () => {
      const { choices } = answererOf({ chooseNote: ['a.md'] })

      expect(await choices.confirmsWrite('a.md')).toBe(true)
    })

    it('answers questions in order', async () => {
      const { questions } = answererOf({ askUser: ['yes', 'no'] })

      expect([
        await questions.answerTo(new AnswerRequest('first?')),
        await questions.answerTo(new AnswerRequest('second?')),
      ]).toEqual(['yes', 'no'])
    })

    describe('when a question has no answer left', () => {
      it('answers empty', async () => {
        const { questions } = answererOf({})

        expect(await questions.answerTo(new AnswerRequest('which list?'))).toBe('')
      })

      it('lists it by its text as unscripted', async () => {
        const { questions, answerer } = answererOf({})

        await questions.answerTo(new AnswerRequest('which list?'))

        expect(answerer.getUnscriptedAsks()).toEqual(['ask_user: which list?'])
      })
    })

    it('lists a choice with no entry left as unscripted', async () => {
      const { choices, answerer } = answererOf({})

      await choices.choose(pick('a.md', 'b.md'))

      expect(answerer.getUnscriptedAsks()).toEqual(['choose_note: add to the list (a.md, b.md)'])
    })

    it('resolves a single candidate in auto mode without consuming an entry', async () => {
      const { choices } = answererOf({ chooseNote: ['b.md'] }, 'auto')

      expect([
        await choices.choose(pick('a.md')),
        await choices.choose(pick('a.md', 'b.md')),
      ]).toEqual(['a.md', 'b.md'])
    })

    it('records each answer on the panel as a settled entry', async () => {
      const { choices, panel } = answererOf({ chooseNote: ['a.md'] })

      await choices.choose(pick('a.md', 'b.md'))

      expect(panel.getItems()).toEqual([
        {
          kind: 'turn',
          target: null,
          entries: [
            { kind: 'user', text: 'add it' },
            expect.objectContaining({ kind: 'choice', pending: false }),
          ],
        },
      ])
    })
  })
})
