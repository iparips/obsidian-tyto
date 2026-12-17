import { beforeEach, describe, expect, it } from 'vitest'
import { MAX_GREP_TAGS, MAX_TAG_RESULTS, TagReader } from '../tag-reader'
import { TagCount } from '../models/tag-count'
import { TagListing } from '../models/tag-listing'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'

const JOURNAL = '1 - Journal/Weekly/Week-35/04-09-Fri.md'
const QUOTE = 'Quotes/roofing.md'

describe('TagReader', () => {
  let vault: FakeVault

  beforeEach(() => {
    vault = new FakeVault().withNote(JOURNAL, 'friday').withNote(QUOTE, 'roofing')
  })

  const findTags = (filter: string | null = null) =>
    new TagReader(vault.asVault(), vault.asMetadataCache()).findTags(filter)

  describe('when notes carry tags', () => {
    it('returns each tag with the number of notes carrying it', () => {
      vault.withTags(JOURNAL, ['#health']).withTags(QUOTE, ['#health', '#roofing'])

      expect(findTags().tags).toEqual([new TagCount('#health', 2), new TagCount('#roofing', 1)])
    })

    it('counts a tag once for a note carrying it several times', () => {
      vault.withTags(JOURNAL, ['#health', '#health'])

      expect(findTags().tags).toEqual([new TagCount('#health', 1)])
    })

    it('counts a frontmatter tag and an inline tag as one tag', () => {
      vault.withTags(JOURNAL, ['health']).withTags(QUOTE, ['#health'])

      expect(findTags().tags).toEqual([new TagCount('#health', 2)])
    })

    it('returns a nested tag as its own row', () => {
      vault.withTags(JOURNAL, ['#project/tyto'])

      expect(findTags().tags).toEqual([new TagCount('#project/tyto', 1)])
    })

    it('leaves a nested tag out of its parent count', () => {
      vault.withTags(JOURNAL, ['#project/tyto']).withTags(QUOTE, ['#project'])

      expect(findTags().tags).toEqual([
        new TagCount('#project', 1),
        new TagCount('#project/tyto', 1),
      ])
    })

    it('orders the rows by count, most-used first', () => {
      vault.withTags(JOURNAL, ['#health', '#roofing']).withTags(QUOTE, ['#roofing'])

      expect(findTags().tags.map((row) => row.tag)).toEqual(['#roofing', '#health'])
    })

    it('orders equally used tags by name, so the order is stable', () => {
      vault.withTags(JOURNAL, ['#roofing']).withTags(QUOTE, ['#health'])

      expect(findTags().tags.map((row) => row.tag)).toEqual(['#health', '#roofing'])
    })

    it('reads no note contents, so a listing costs no read', () => {
      vault.withTags(JOURNAL, ['#health'])

      findTags()

      expect(vault.reads).toEqual([])
    })

    it('says nothing was trimmed when the rows fit', () => {
      vault.withTags(JOURNAL, ['#health'])

      expect(findTags().wasTrimmed()).toBe(false)
    })
  })

  describe('when a filter is given', () => {
    beforeEach(() => {
      vault.withTags(JOURNAL, ['#health', '#roofing']).withTags(QUOTE, ['#health'])
    })

    it('returns only the tags whose name contains the filter', () => {
      expect(findTags('roof').tags).toEqual([new TagCount('#roofing', 1)])
    })

    it('matches the filter without regard to case', () => {
      expect(findTags('ROOF').tags).toEqual([new TagCount('#roofing', 1)])
    })

    it('counts a filtered tag across the whole vault, not the filtered set', () => {
      expect(findTags('health').tags).toEqual([new TagCount('#health', 2)])
    })

    it('returns nothing when no tag contains the filter', () => {
      expect(findTags('gardening').tags).toEqual([])
    })

    it('counts the filtered rows as the total, so the trimmed line reads against them', () => {
      expect(findTags('roof').total).toBe(1)
    })
  })

  describe('when the vault has no tags', () => {
    it('returns no rows', () => {
      expect(findTags().tags).toEqual([])
    })

    it('counts nothing as the total', () => {
      expect(findTags().total).toBe(0)
    })
  })

  describe('when a note has no cache entry', () => {
    beforeEach(() => {
      vault.withUnindexedNote('Inbox/unindexed.md').withTags(QUOTE, ['#roofing'])
    })

    it('skips it rather than failing', () => {
      expect(() => findTags()).not.toThrow()
    })

    it('still counts the tags of the notes around it', () => {
      expect(findTags().tags).toEqual([new TagCount('#roofing', 1)])
    })
  })

  describe('when more tags exist than the cap', () => {
    beforeEach(() => {
      vault.withTags(JOURNAL, ['#health'])
      Array.from({ length: MAX_TAG_RESULTS }, (_, index) => index).forEach((index) =>
        vault.withNote(`Notes/${index}.md`, '').withTags(`Notes/${index}.md`, [`#tag-${index}`]),
      )
      vault.withTags(QUOTE, ['#health'])
    })

    it('caps the rows at the maximum', () => {
      expect(findTags().tags).toHaveLength(MAX_TAG_RESULTS)
    })

    it('says the cap trimmed the rows when it did', () => {
      expect(findTags().wasTrimmed()).toBe(true)
    })

    it('counts every matching tag as the total', () => {
      expect(findTags().total).toBe(MAX_TAG_RESULTS + 1)
    })

    it('keeps the most-used tags, since the cap follows the sort', () => {
      expect(findTags().tags[0]).toEqual(new TagCount('#health', 2))
    })
  })

  describe('findTagsMatching', () => {
    const findTagsMatching = (pattern: string) =>
      new TagReader(vault.asVault(), vault.asMetadataCache()).findTagsMatching(pattern)

    describe('when tags match the pattern', () => {
      it('returns each with its whole-vault note count', () => {
        vault.withTags(JOURNAL, ['#hikes/otway']).withTags(QUOTE, ['#hikes/otway', '#roofing'])

        expect(findTagsMatching('otway').tags).toEqual([new TagCount('#hikes/otway', 2)])
      })

      it('matches case-insensitively', () => {
        vault.withTags(JOURNAL, ['#roofing'])

        expect(findTagsMatching('ROOF').tags).toEqual([new TagCount('#roofing', 1)])
      })

      it('matches an alternation against either branch', () => {
        vault.withTags(JOURNAL, ['#hikes/otway/cape-loop'])

        expect(findTagsMatching('hiking|otway').tags).toEqual([
          new TagCount('#hikes/otway/cape-loop', 1),
        ])
      })

      it('matches against the name without its #', () => {
        vault.withTags(JOURNAL, ['#walk'])

        expect(findTagsMatching('^walk').tags).toEqual([new TagCount('#walk', 1)])
      })

      it('matches a tag and every tag beneath it when the pattern begins with #', () => {
        vault.withTags(JOURNAL, ['#reflection', '#reflection/gratitude'])

        expect(findTagsMatching('#reflection').tags).toEqual([
          new TagCount('#reflection', 1),
          new TagCount('#reflection/gratitude', 1),
        ])
      })

      it('matches a pattern anchored before the #', () => {
        vault.withTags(JOURNAL, ['#reflection'])

        expect(findTagsMatching('^#reflection').tags).toEqual([new TagCount('#reflection', 1)])
      })

      it('matches every tag in a row, not every other one', () => {
        vault.withTags(JOURNAL, ['#walk/a', '#walk/b', '#walk/c'])

        expect(findTagsMatching('walk').total).toBe(3)
      })
    })

    describe('when more than ten tags match', () => {
      const tags = Array.from(
        { length: MAX_GREP_TAGS + 2 },
        (_unused, index) => `#walk/${index + 10}`,
      )

      beforeEach(() => {
        vault.withTags(JOURNAL, [...tags, '#walk/99']).withTags(QUOTE, ['#walk/99'])
      })

      it('returns the ten most-used', () => {
        expect(findTagsMatching('walk').tags.map((row) => row.tag)).toEqual([
          '#walk/99',
          ...tags.slice(0, MAX_GREP_TAGS - 1),
        ])
      })

      it('reports the full count as the total', () => {
        expect(findTagsMatching('walk').total).toBe(MAX_GREP_TAGS + 3)
      })
    })

    it('returns an empty result when no tag matches', () => {
      vault.withTags(JOURNAL, ['#roofing'])

      expect(findTagsMatching('walk')).toEqual(new TagListing([], 0))
    })

    it('returns an empty result, in under a second, for a shape the check refuses', () => {
      vault.withTags(JOURNAL, [`#${'a'.repeat(26)}`])
      const started = performance.now()

      const listing = findTagsMatching('(a+)+b')

      expect(performance.now() - started).toBeLessThan(1000)
      expect(listing).toEqual(new TagListing([], 0))
    })

    it('lists no tag for a refused shape that RegExp would match', () => {
      vault.withTags(JOURNAL, ['#ab'])

      expect(findTagsMatching('(a)+b')).toEqual(new TagListing([], 0))
    })

    it('returns an empty result when the expression will not compile', () => {
      vault.withTags(JOURNAL, ['#roofing'])

      expect(findTagsMatching('roof(')).toEqual(new TagListing([], 0))
    })
  })
})
