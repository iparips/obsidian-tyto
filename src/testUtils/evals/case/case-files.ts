/// <reference types="vite/client" />
import { Attempt } from '../../../shared/models/outcome'
import { EvalCase } from './eval-case'
import { EvalCaseParser } from './parse/eval-case-parser'

const CASES_PREFIX = /^.*evals\/cases\//

// Every case file under evals/cases, keyed <group>/<id>.yaml.
export class CaseFiles {
  static load(): Attempt<EvalCase[]> {
    const files = import.meta.glob<string>('/evals/cases/**/*.yaml', {
      query: '?raw',
      import: 'default',
      eager: true,
    })
    return EvalCaseParser.parseAll(
      new Map(
        Object.entries(files).map(([path, source]) => [path.replace(CASES_PREFIX, ''), source]),
      ),
    )
  }
}
