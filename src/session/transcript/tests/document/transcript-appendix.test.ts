import { describe, expect, it } from 'vitest'
import { ChatMessage } from '../../../../model/providers/models/chat-message'
import { ToolCall } from '../../../../model/providers/models/tool-call'
import { PanelEntry } from '../../../models/panel-state'
import { StepRange } from '../../models/record/step-range'
import { TranscriptPart } from '../../models/record/transcript-part'
import { aStep, documentOf } from '../../../../testUtils/transcript-documents'

// The format is what a failed session is filed as, so the cases assert on the
// document rather than on the classes that build it.
describe('Transcript', () => {
  describe('a skill body', () => {
    const aLoad = (id: string, name: string) => new ToolCall(id, 'load_skill', { name })

    const loadedSkill = (result: string) => ({
      entries: [{ kind: 'user', text: 'write it up' }] as PanelEntry[],
      history: [
        ChatMessage.user('write it up'),
        ChatMessage.modelToolCalls([aLoad('c1', 'journal')]),
        ChatMessage.toolCallResult('c1', result),
      ],
      steps: [
        aStep(0, new StepRange(0, 0), new StepRange(0, -1)),
        aStep(1, new StepRange(1, 2), new StepRange(0, -1)),
      ],
    })

    it('goes to the appendix, cited from the step that loaded it', () => {
      const document = documentOf(loadedSkill('# Journal\n\nFile daily notes under Weekly.'))

      expect(document).toContain('- tool result: skill journal, in the appendix')
      expect(document).toContain('## Appendix: skills loaded')
      expect(document).toContain('### Skill journal')
      expect(document).toContain('File daily notes under Weekly.')
    })

    it('is written once however many steps carry it through the history', () => {
      const document = documentOf(loadedSkill('# Journal\n\nFile daily notes under Weekly.'))

      expect(document.match(/File daily notes under Weekly\./g)).toHaveLength(1)
    })

    it('stays in the step when the load was refused, where the refusal is the point', () => {
      const document = documentOf(loadedSkill('no skill named journal in this vault'))

      expect(document).toContain('no skill named journal in this vault')
      expect(document).not.toContain('## Appendix: skills loaded')
    })
  })

  describe('the appendix', () => {
    it('writes a repeated part once and cites it from both steps', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'go' }],
        steps: [
          aStep(0, new StepRange(0, 0), new StepRange(0, -1)),
          aStep(1, new StepRange(1, 1), new StepRange(0, -1)),
        ],
        parts: [new TranscriptPart('systemPrompt', 1, 'prompt v1')],
      })

      expect(document.match(/### System prompt v1/g)).toHaveLength(1)
      expect(document.match(/- system prompt v1/g)).toHaveLength(2)
    })

    it('fences a part longer than the fences it holds, so a quoted note cannot break out', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'go' }],
        parts: [
          new TranscriptPart('sessionTarget', 1, 'Note content:\n```markdown\n# Wednesday\n```'),
        ],
      })

      expect(document).toContain('````text\nNote content:\n```markdown\n# Wednesday\n```\n````')
    })

    // The note context is re-read from the editor every step, so a session that
    // edits one line would otherwise write the whole note again.
    it('writes a changed part as a diff against the version before it', () => {
      const note = (extra: string) =>
        [
          'Note path: a.md',
          '# Wednesday',
          '',
          '## Morning',
          '- coffee',
          '- standup',
          '',
          '## Evening',
          '- dinner',
          extra,
        ].join('\n')
      const document = documentOf({
        entries: [{ kind: 'user', text: 'go' }],
        parts: [
          new TranscriptPart('sessionTarget', 1, note('- walk')),
          new TranscriptPart('sessionTarget', 2, note('- a great day')),
        ],
      })

      expect(document).toContain('### Note context v2\n\nChanged from v1:')
      expect(document).toContain('+ - a great day')
      expect(document.match(/# Wednesday/g)).toHaveLength(1)
      expect(document.match(/## Morning/g)).toHaveLength(1)
    })

    it('diffs against the same part, not whatever version was written last', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'go' }],
        parts: [
          new TranscriptPart('sessionTarget', 1, 'note one'),
          new TranscriptPart('systemPrompt', 1, 'prompt one'),
          new TranscriptPart('sessionTarget', 2, 'note two'),
        ],
      })

      expect(document).toContain('- note one')
      expect(document).toContain('+ note two')
      expect(document).not.toContain('- prompt one')
    })

    it('writes a part that changed mid-session again under a new version', () => {
      const document = documentOf({
        entries: [{ kind: 'user', text: 'go' }],
        steps: [
          aStep(0, new StepRange(0, 0), new StepRange(0, -1), 1),
          aStep(1, new StepRange(1, 1), new StepRange(0, -1), 2),
        ],
        parts: [
          new TranscriptPart('systemPrompt', 1, 'prompt v1'),
          new TranscriptPart('systemPrompt', 2, 'prompt v2'),
        ],
      })

      expect(document).toContain('### System prompt v1')
      expect(document).toContain('### System prompt v2')
      expect(document).toContain('+ prompt v2')
    })
  })
})
