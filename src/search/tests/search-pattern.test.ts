import { describe, expect, it } from 'vitest'
import { RE2JS } from 're2js'
import { SearchPattern } from '../search-pattern'

const REFUSED_SHAPES =
  'Search refuses backreferences such as \\1, lookaheads such as (?=x), lookbehinds, and repeat counts above 1000, including nested ones that multiply past it. Rewrite the pattern without them.'

const compiledOf = (pattern: string): RE2JS => {
  const outcome = SearchPattern.compile(pattern)
  if (outcome.hasFailed()) throw new Error(outcome.message)
  return outcome.value
}

const messageOf = (pattern: string): string => {
  const outcome = SearchPattern.compile(pattern)
  return outcome.hasFailed() ? outcome.message : ''
}

describe('SearchPattern', () => {
  describe('compile', () => {
    describe('when the pattern compiles', () => {
      it('matches a plain word whatever its case', () => {
        expect(compiledOf('dentist').test('Dentist')).toBe(true)
      })

      it('matches a no-break space with \\s, as JavaScript does', () => {
        expect(compiledOf('a\\sb').test('a b')).toBe(true)
      })

      it('does not match a carriage return with ., as JavaScript does not', () => {
        expect(compiledOf('a.b').test('a\rb')).toBe(false)
      })
    })

    describe('when the pattern is not JavaScript syntax', () => {
      it('refuses with the text naming it invalid', () => {
        expect(messageOf('roofing(')).toBe('roofing( is not a valid regular expression')
      })
    })

    describe('when RE2 cannot run the pattern', () => {
      it('refuses a backreference, giving the reason and the shapes search refuses', () => {
        expect(messageOf('(dent)ist\\1')).toBe(
          `(dent)ist\\1 is a pattern search cannot run (error parsing regexp: invalid escape sequence: \`\\1\`). ${REFUSED_SHAPES}`,
        )
      })

      it('refuses a lookahead', () => {
        expect(messageOf('dent(?=ist)')).toContain('dent(?=ist) is a pattern search cannot run')
      })

      it('refuses a named backreference', () => {
        expect(messageOf('(?<w>dent)\\k<w>')).toContain(
          '(?<w>dent)\\k<w> is a pattern search cannot run',
        )
      })

      it('refuses a repeat count over 1000', () => {
        expect(messageOf('a{1001}')).toContain('a{1001} is a pattern search cannot run')
      })
    })
  })
})
