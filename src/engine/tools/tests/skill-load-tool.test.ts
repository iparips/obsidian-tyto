import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { Skill, SkillRepository } from '../../../skills'
import { aToolCall } from '../../../testUtils/builders'
import { aProgressPublisher } from '../../../testUtils/engine/progress-publisher-builder'
import { NoNoteBound } from '../../note-binding/target-resolution'
import { CurrentTurnRepository } from '../../turn/repositories/current-turn-repository'
import { SkillLoadTool } from '../skill-load-tool'

const JOURNAL = new Skill('journal', 'Writes the daily note.', 'Skills/journal/SKILL.md')
const BODY = 'Open today, then append under the heading.'

describe('SkillLoadTool', () => {
  let readBody: Mock<(skill: Skill) => Promise<string | null>>
  let loaded: string[]
  let repository: CurrentTurnRepository

  beforeEach(() => {
    readBody = vi.fn().mockResolvedValue(BODY)
    loaded = []
    repository = new CurrentTurnRepository(new NoNoteBound(), [JOURNAL])
  })

  const load = (name = 'journal') =>
    new SkillLoadTool(
      { readBody } as unknown as SkillRepository,
      repository,
      aProgressPublisher({ publishSkillLoaded: (skill) => loaded.push(skill) }),
    ).load(aToolCall('load_skill', { name }))

  describe('when no skill has the name', () => {
    it('answers that none exists', async () => {
      expect(await load('shopping')).toBe('no skill named shopping in this vault')
    })
  })

  describe('when the skill was loaded earlier this session', () => {
    it('answers without reading the body again', async () => {
      repository.recordSkillLoaded('journal')

      await load()

      expect(readBody).not.toHaveBeenCalled()
    })
  })

  describe('when the body cannot be read', () => {
    it('answers that it could not be read, publishing nothing', async () => {
      readBody.mockResolvedValue(null)

      const answer = await load()

      expect(loaded).toEqual([])
      expect(answer).toBe('skill journal could not be read')
    })
  })

  describe('when the skill reads', () => {
    it('returns its body and publishes its name', async () => {
      const answer = await load()

      expect(loaded).toEqual(['journal'])
      expect(answer).toBe(BODY)
    })
  })
})
