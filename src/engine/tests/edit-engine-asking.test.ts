import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AnswerRequest } from '../waiting/answer-request'
import { aToolCall, aToolTurn } from '../../testUtils/builders'
import {
  addsItem,
  findsTodo,
  ModelChosenEngineFixture,
  offersTodo,
  opensTodo,
  TODO,
} from '../../testUtils/engine/model-chosen-engine-fixture'

describe('EditEngine', () => {
  let f: ModelChosenEngineFixture

  beforeEach(() => {
    vi.clearAllMocks()
    f = new ModelChosenEngineFixture()
  })

  describe('when auto mode chooses without asking', () => {
    it('opens what the model found and edits it, end to end, in auto mode', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.todoEditor.content).toBe('# Todo\n\n- [ ] milk\n- [ ] toilet paper\n')
    })

    it('refuses an unseen path in auto mode, so a refusal holds in both modes', async () => {
      f.respondsWith(opensTodo())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.sessions.targetNote()).toBe('note.md')
    })

    it('refuses an open the model never offered in auto mode, so the guard holds in both modes', async () => {
      f.respondsWith(findsTodo(), opensTodo())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.sessions.targetNote()).toBe('note.md')
    })

    it('names the opened path in the steps, so a single match is visible after the fact', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.steps).toContain(`Opened: ${TODO}`)
    })

    // The resolve is recorded like a pick, so open_note's holds check passes and
    // a later edit in the same turn asks nothing.
    it('edits the opened note twice without asking again, since the resolve is consent', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem(), addsItem())

      await f.engineOf().processUtterance('add toilet paper twice')

      expect(f.todoEditor.content).toBe(
        '# Todo\n\n- [ ] milk\n- [ ] toilet paper\n- [ ] toilet paper\n',
      )
    })

    it('asks nothing when a single candidate opens in auto mode', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.asked).toEqual([])
    })
  })

  describe('when the model asks the user a question', () => {
    const asksWhich = () =>
      aToolTurn(
        aToolCall('ask_user', {
          question: 'Which shopping list?',
          suggestions: ['Lists/a.md', 'Lists/b.md'],
        }),
      )

    it('asks the question the model wrote when ask_user is called', async () => {
      f.respondsWith(asksWhich())

      await f.engineOf(undefined, 'the one in Lists').processUtterance('add milk to my list')

      expect(f.questions).toEqual([
        new AnswerRequest('Which shopping list?', ['Lists/a.md', 'Lists/b.md']),
      ])
    })

    it('feeds the answer back as the tool result when the user answers', async () => {
      f.respondsWith(asksWhich())

      await f.engineOf(undefined, 'the one in Lists').processUtterance('add milk to my list')

      expect(f.toolResultsOf(1)[0]).toMatchObject({
        content: 'the user answered: the one in Lists',
      })
    })

    it('tells the model nobody answered when the answer comes back empty', async () => {
      f.respondsWith(asksWhich())

      await f.engineOf(undefined, '').processUtterance('add milk to my list')

      expect(f.toolResultsOf(1)[0]).toMatchObject({
        content: 'the user did not answer; stop and say what you were waiting on',
      })
    })
  })

  describe('when the panel asks what the turn did', () => {
    it('reports a glob with its pattern and note count', async () => {
      f.respondsWith(findsTodo())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.steps).toEqual(['Globbed: Journal/Weekly/Week-36/*.md — 1 note'])
    })

    it('reports the choice as a step, naming how many notes were offered', async () => {
      f.respondsWith(findsTodo(), offersTodo())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.steps.at(-1)).toBe('Offered: 1 note to choose from')
    })

    it('reports the open when a model-chosen note opens', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.steps.at(-1)).toBe(`Opened: ${TODO}`)
    })

    it('reports a refusal when the user never chose the path, so a stuck turn says why', async () => {
      f.respondsWith(findsTodo(), opensTodo())

      await f.engineOf(f.picking(TODO)).processUtterance('add toilet paper to my todo')

      expect(f.steps.at(-1)).toBe(
        `Refused open_note: ${TODO} was not chosen by the user this turn; call choose_note with it now, then open it. Do not ask the user in prose`,
      )
    })

    it('reports a refusal when a path was never offered, so a stuck turn says why', async () => {
      f.respondsWith(opensTodo())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.steps.at(-1)).toContain('Refused open_note:')
    })

    it('names the note in the step when an edit lands', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.steps.at(-1)).toBe(`Edit: applied — ${TODO}`)
    })

    // The model's result names the operation and the note, which the step
    // already carries the path for: reusing it would name the note twice.
    it('keeps the step short where the model reads the longer result', async () => {
      f.respondsWith(findsTodo(), offersTodo(), opensTodo(), addsItem())

      await f.engineOf().processUtterance('add toilet paper to my todo')

      expect(f.steps.at(-1)).not.toContain('insert_text')
    })
  })
})
