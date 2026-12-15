import { parse } from 'yaml'
import { Attempt, Failure, Outcomes } from '../../../../shared/models/outcome'
import { CaseFieldError } from './case-field-error'
import { CaseFields } from './case-fields'
import { TOP_KEYS, WHEN_KEYS } from './case-groups'
import { EvalCase } from '../eval-case'
import { GivenParser } from './given-parser'
import { ThenParser } from './then-parser'

// Turns a case file into an EvalCase. A malformed case is the author's error,
// not the model's, so it fails naming the file and the field.
export class EvalCaseParser {
  // path is <group>/<id>.yaml under evals/cases.
  static parse(path: string, source: string): Attempt<EvalCase> {
    try {
      return Outcomes.success(EvalCaseParser.build(path, EvalCaseParser.parseYaml(source)))
    } catch (error) {
      return Outcomes.failure('apply', `${path}: ${(error as Error).message}`)
    }
  }

  // Every case file at once, since an id must be unique across groups.
  static parseAll(sources: ReadonlyMap<string, string>): Attempt<EvalCase[]> {
    const attempts = [...sources].map(([path, source]) => EvalCaseParser.parse(path, source))
    const failed = attempts.find((attempt): attempt is Failure<EvalCase> => attempt.hasFailed())
    if (failed) return Outcomes.failure('apply', failed.message)
    const cases = attempts.flatMap((attempt) => (attempt.hasFailed() ? [] : [attempt.value]))
    const repeat = EvalCaseParser.findRepeatedId(cases, [...sources.keys()])
    return repeat ? Outcomes.failure('apply', repeat) : Outcomes.success(cases)
  }

  private static findRepeatedId(
    cases: readonly EvalCase[],
    paths: readonly string[],
  ): string | null {
    const firstOf = (id: string) => cases.findIndex((evalCase) => evalCase.id === id)
    const at = cases.findIndex((evalCase, index) => firstOf(evalCase.id) !== index)
    if (at === -1) return null
    return `${paths[firstOf(cases[at].id)]} and ${paths[at]}: both have the id ${cases[at].id}`
  }

  private static parseYaml(source: string): unknown {
    try {
      return parse(source)
    } catch (error) {
      throw new CaseFieldError('yaml', (error as Error).message.split('\n')[0])
    }
  }

  private static build(path: string, document: unknown): EvalCase {
    const top = CaseFields.of(document, '', [...TOP_KEYS])
    const given = GivenParser.parse(top)
    const utterances = EvalCaseParser.parseUtterances(top)
    const then = ThenParser.parse(top, given.target, utterances.length)
    return {
      ...EvalCaseParser.identify(path),
      testIntent: top.readRequiredString('test_intent'),
      rationale: EvalCaseParser.parseRationale(top),
      utterances,
      ...given,
      ...then,
    }
  }

  private static identify(path: string): { id: string; group: string } {
    const parts = path.split('/')
    return {
      id: parts[parts.length - 1].replace(/\.yaml$/, ''),
      group: parts[parts.length - 2] ?? '',
    }
  }

  // Required and not blank: an assertion nobody can justify is one the model may be failed on wrongly.
  private static parseRationale(top: CaseFields): string {
    const rationale = top.readRequiredString('rationale').trim()
    if (rationale === '') throw new CaseFieldError('rationale', 'is blank')
    return rationale
  }

  // Always a list, even of one, so a case has one way to write it.
  private static parseUtterances(top: CaseFields): string[] {
    const when = top.readMapping('when', WHEN_KEYS)
    const list = when?.readList('utterances') ?? []
    if (list.length === 0) throw new CaseFieldError('when.utterances', 'is required')
    const at = list.findIndex((entry) => typeof entry !== 'string')
    if (at !== -1) throw new CaseFieldError(`when.utterances.${at}`, 'must be text')
    return list as string[]
  }
}
