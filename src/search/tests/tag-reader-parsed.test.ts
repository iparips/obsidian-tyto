import { describe, expect, it } from 'vitest'
import { TFile } from 'obsidian'
import { TagReader } from '../tag-reader'
import { TagCount } from '../models/tag-count'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'

const NOTE = 'Projects/garden.md'

const findTags = (vault: FakeVault) =>
  new TagReader(vault.asVault(), vault.asMetadataCache()).findTags(null).tags

describe('TagReader', () => {
  describe('over notes whose tags are parsed from their text', () => {
    it('counts once per tag a note carrying frontmatter and inline tags', () => {
      const vault = new FakeVault().withNote(NOTE, '---\ntags: [garden]\n---\n#idea and #garden')

      expect(findTags(vault)).toEqual([new TagCount('#garden', 1), new TagCount('#idea', 1)])
    })

    it('leaves a tag in a code block untallied', () => {
      const vault = new FakeVault().withNote(NOTE, '```\n#hidden\n```\n#shown')

      expect(findTags(vault)).toEqual([new TagCount('#shown', 1)])
    })

    it('tallies a nested tag whole', () => {
      const vault = new FakeVault().withNote(NOTE, 'see #health/massage')

      expect(findTags(vault)).toEqual([new TagCount('#health/massage', 1)])
    })

    it('tallies a note rewritten mid-test from its new text', async () => {
      const vault = new FakeVault().withNote(NOTE, '#before')

      await vault.process({ path: NOTE } as TFile, () => '#after')

      expect(findTags(vault)).toEqual([new TagCount('#after', 1)])
    })
  })
})
