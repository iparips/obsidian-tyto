import { TurnEndingKind } from '../../../engine/turn/ending/turn-ending-kind'
import { describe, expect, it } from 'vitest'
import { AbridgedText } from '../abridged-text'

describe('AbridgedText', () => {
  describe('clipResult', () => {
    it('leaves a result of 500 characters unchanged', () => {
      const content = 'a'.repeat(500)

      expect(AbridgedText.clipResult(content)).toBe(content)
    })

    it('keeps the first 500 characters of a longer result and says how many more were clipped', () => {
      expect(AbridgedText.clipResult('a'.repeat(500) + 'b'.repeat(5500))).toBe(
        `${'a'.repeat(500)}\n[clipped: 5,500 more characters]`,
      )
    })
  })

  describe('describeArgument', () => {
    it('names the length, grouped by thousands', () => {
      expect(AbridgedText.describeArgument('x'.repeat(2345))).toBe('[2,345 characters, not resent]')
    })
  })

  describe('buildEndingLine', () => {
    it('names each ending that stores no reply, and says only not done without one', () => {
      expect(
        [TurnEndingKind.Exhausted, TurnEndingKind.Stuck, TurnEndingKind.Failed, null].map((kind) =>
          AbridgedText.buildEndingLine(kind),
        ),
      ).toEqual([
        'Not done: the turn ran out of steps.',
        'Not done: the turn was refused the same way twice.',
        'Not done: the turn failed before it replied.',
        'Not done.',
      ])
    })
  })

  describe('buildSourcesLine', () => {
    it('links each source without its .md', () => {
      expect(AbridgedText.buildSourcesLine(['Week-44/10-27-Tue.md', 'Week-44/10-29-Thu'])).toBe(
        'Sources: [[Week-44/10-27-Tue]], [[Week-44/10-29-Thu]]',
      )
    })
  })
})
