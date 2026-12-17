import { describe, expect, it } from 'vitest'
import { PatternShapeChecker } from '../pattern-shape-checker'

const getRefusalReason = (pattern: string) => PatternShapeChecker.findRefusalReason(pattern) ?? ''

describe('PatternShapeChecker', () => {
  describe('findRefusalReason', () => {
    describe('when the pattern has no repeated group and few choices', () => {
      it.each([
        ['a plain word', 'dentist'],
        ['one unbounded repeat, at the limit', 'meeting.*john'],
        ['one range under the limit', '.{0,20}dentist'],
        ['two ranges whose product is under the limit', '.{0,20}\\d{1,2}dentist'],
        ['fixed counts', '\\d{4}-\\d{2}-\\d{2}'],
        ['fixed counts above twenty', 'a{21}b{21}'],
        ['a lookahead holding the only repeat', '(?=.*a)b'],
        ['quantifier characters inside a class', 'a[.*+]b'],
        ['an empty class, then one star', '[]a*'],
        ['escaped quantifier characters', '\\.\\*'],
        ['a group with no repeat after it', '(?:Jon|John) smith'],
        ['a named group with no repeat after it', '(?<name>Jon) smith'],
        ['a lookbehind with no repeat after it, then one star', '(?<=x).*a'],
        ['an inline modifier group, then one star', '(?i:jon) smith.*'],
        ['a brace that opens no count, then one star', 'x{,5}*'],
      ])('allows %s', (_shape, pattern) => {
        expect(PatternShapeChecker.findRefusalReason(pattern)).toBeNull()
      })
    })

    describe('when a repeat follows a group', () => {
      it('names the pattern, the rule and what to send instead', () => {
        expect(getRefusalReason('(\\w+\\s?)+$')).toBe(
          '(\\w+\\s?)+$ repeats a group (a group followed by *, +, ? or {...}), which can freeze the search. Drop the repeat after the group, or search for the plain words.',
        )
      })

      it.each([
        ['a group counted past any limit', '(\\w+\\s?){1000}$'],
        ['a non-capturing group with a fixed count', '(?:ab){2}'],
        ['an optional group', '(Jon)?'],
        ['a quantified lookahead', '(?=a)*'],
        ['a quantified named group', '(?<name>a)+'],
      ])('refuses %s', (_shape, pattern) => {
        expect(getRefusalReason(pattern)).toContain('repeats a group')
      })
    })

    describe('when the choices multiply past the limit', () => {
      it('names the pattern, the rule and what to send instead', () => {
        expect(getRefusalReason('.*\\s.*dentist')).toBe(
          '.*\\s.*dentist has repeats whose choices multiply to 2500, past 50, which can freeze the search: *, + and {n,} count 50, {n,m} counts m-n+1, ? counts 2 and {n} counts 1. Keep one *, + or range and no other repeat with a choice, use fixed counts such as \\d{4}, which count 1, or search for the plain words.',
        )
      })

      it.each([
        ['three unbounded repeats', '.*.*.*z'],
        ['three unbounded repeats between words', '.*\\s.*\\s.*dentist'],
        ['two wide ranges', '.{0,100}.{0,100}z'],
        ['two short ranges', '.{0,20}.{0,20}z'],
        ['one range above the limit', '.{0,100}dentist'],
        ['an open count and a plus', 'x{2,}y+'],
        ['lazy repeats', '.*?a.*?'],
        ['an optional atom beside a star', 'colou?r.*'],
        ['a repeat in a lookahead beside one outside it', '(?=.*a).*b'],
        ['repeats in separate alternation branches', 'a.*|b.*'],
      ])('refuses %s', (_shape, pattern) => {
        expect(getRefusalReason(pattern)).toContain(', past 50,')
      })
    })
  })
})
