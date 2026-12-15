import { stringify } from 'yaml'
import { EvalCaseParser } from '../eval-case-parser'
import { EvalCase } from '../../eval-case'

export const PATH = 'editing-a-note/grandma-visit.yaml'
export const TARGET = '1 - Journal/Weekly/Week-47/11-19-Thu.md'

export const minimal = (): Record<string, unknown> => ({
  test_intent: 'A heading lands in today note',
  rationale: '- Only the target holds the heading',
  given: { today: '2026-11-19' },
  when: { utterances: ['add a heading'] },
  then: { conversation: { ending: 'replied' } },
})

export const parsed = (document: Record<string, unknown>, path = PATH): EvalCase => {
  const attempt = EvalCaseParser.parse(path, stringify(document))
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

export const failureOf = (document: Record<string, unknown> | string): string => {
  const source = typeof document === 'string' ? document : stringify(document)
  const attempt = EvalCaseParser.parse(PATH, source)
  return attempt.hasFailed() ? attempt.message : 'parsed'
}

export const withThen = (then: Record<string, unknown>) => ({ ...minimal(), then })
export const withGiven = (given: Record<string, unknown>) => ({
  ...minimal(),
  given: { today: '2026-11-19', ...given },
})
