import { beforeEach, describe, expect, it } from 'vitest'
import { Skill } from '../../skills'
import { aToolCall } from '../../testUtils/builders'
import { aHarness } from '../../testUtils/engine/harness-builder'
import { aProgressPublisher } from '../../testUtils/engine/progress-publisher-builder'
import { NoNoteBound } from '../note-binding/target-resolution'
import { CurrentTurnRepository } from '../turn/repositories/current-turn-repository'
import { ProgressLine } from '../progress-line'
import { ToolCallGate } from '../tool-call-gate'

const JOURNAL = new Skill('journal', 'Writes the daily note.', 'Skills/journal.md')

describe('ToolCallGate', () => {
  let published: ProgressLine[]

  beforeEach(() => {
    published = []
  })

  const aGate = (skills: readonly Skill[] = []): ToolCallGate =>
    new ToolCallGate(
      aHarness(),
      new CurrentTurnRepository(new NoNoteBound(), skills),
      aProgressPublisher({ publishProgressLine: (line) => published.push(line) }),
    )

  describe('findCallRefusal', () => {
    describe('when the call names a defined tool with every argument', () => {
      it('lets it run', () => {
        const refusal = aGate().findCallRefusal(aToolCall('glob_notes', { pattern: '*.md' }))

        expect(refusal).toBeNull()
      })
    })

    describe('when the call names no defined tool', () => {
      it('refuses, listing the tools this turn offers', () => {
        const refusal = aGate().findCallRefusal(aToolCall('frobnicate', {}))

        expect(refusal?.refusal).toMatch(
          /^no tool named "frobnicate"; the tools you may call are replace_text, /,
        )
      })

      it('quotes only the first 40 characters of a long name', () => {
        const refusal = aGate().findCallRefusal(aToolCall('a'.repeat(50), {}))

        expect(refusal?.refusal).toContain(`no tool named "${'a'.repeat(40)}..."`)
      })
    })

    describe('when a required argument is missing', () => {
      it('refuses, naming the call', () => {
        const refusal = aGate().findCallRefusal(aToolCall('glob_notes', {}))

        expect(published).toEqual([ProgressLine.refused('glob_notes', refusal?.refusal ?? '')])
      })
    })
  })

  describe('findSkillsRefusal', () => {
    describe('when the vault defines no skills', () => {
      it('lets a guarded call run', () => {
        const refusal = aGate().findSkillsRefusal(aToolCall('glob_notes', { pattern: '*.md' }))

        expect(refusal).toBeNull()
      })
    })

    describe('when the call declares a skill this session has not read', () => {
      it('refuses and publishes the refusal', () => {
        const call = aToolCall('glob_notes', { pattern: '*.md', applicable_skills: ['journal'] })

        const refusal = aGate([JOURNAL]).findSkillsRefusal(call)

        expect(published).toEqual([ProgressLine.refused('glob_notes', refusal?.refusal ?? '')])
      })
    })
  })
})
