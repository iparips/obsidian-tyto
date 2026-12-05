import { describe, expect, it } from 'vitest'
import { GivenHtml } from '../given-html'
import { anEvalCase } from '../../eval-case-builder'

describe('GivenHtml', () => {
  describe('build', () => {
    it('lists the given fields, then each fenced note as a block', () => {
      const evalCase = anEvalCase({
        today: new Date(2026, 10, 19),
        target: 'Inbox.md',
        openMode: 'confirm',
        answers: { chooseNote: ['Shopping list.md'], askUser: [] },
        editorText: '- <b>\n- c',
      })

      expect(GivenHtml.build(evalCase).split('\n')).toEqual([
        '<ul>',
        '<li>Today: Thursday 2026-11-19</li>',
        '<li>Target: Inbox.md</li>',
        '<li>Open mode: confirm</li>',
        '<li>Note choices answered, in order: Shopping list.md</li>',
        '</ul>',
        '<p>Editor text, unsaved:</p>',
        '<pre>- &lt;b&gt;',
        '- c</pre>',
      ])
    })
  })
})
