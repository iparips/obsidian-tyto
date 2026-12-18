import { describe, expect, it } from 'vitest'
import { CaseFiles } from '../case-files'
import { EvalCase } from '../eval-case'
import { SampleVault } from '../../vault/sample-vault'
import { anEvalCase } from '../../eval-case-builder'

const loadCases = (): EvalCase[] => {
  const attempt = CaseFiles.load()
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return attempt.value
}

const vaultPaths = (): Set<string> => {
  const attempt = SampleVault.load()
  if (attempt.hasFailed()) throw new Error(attempt.message)
  return new Set(attempt.value.getNotesFor(anEvalCase()).keys())
}

const pathsNamedBy = (evalCase: EvalCase): string[] => [
  ...(evalCase.target === null ? [] : [evalCase.target]),
  ...(evalCase.expectations.vault?.note ? [evalCase.expectations.vault.note.path] : []),
  ...(evalCase.expectations.vault?.changedOnly ?? []),
  ...(evalCase.expectations.conversation?.answer?.sources ?? []),
  ...evalCase.answers.chooseNote.filter((path): path is string => path !== null),
]

describe('the seed cases', () => {
  // eslint-disable-next-line tests/max-lines-per-function -- The function's length is the literal it asserts or arranges, kept beside the act it belongs to
  it('parse with no id repeated', () => {
    expect(
      loadCases()
        .map((evalCase) => evalCase.id)
        .sort(),
    ).toEqual([
      'challenges-last-month',
      'grandma-visit-checklist',
      'heading-level-two',
      'highlights-last-month',
      'last-mornington-walk',
      'massage-therapist',
      'mornington-walk',
      'plan-call-grandma',
      'recovery-by-tag',
      'reflections-summary',
      'search-off-heading-edit',
      'search-off-list-question',
      'search-off-walk-question',
      'shopping-oat-milk',
      'too-big-for-the-budget',
      'walk-reflection',
      'which-notes-swim',
    ])
  })

  it('name only notes in the sample vault', () => {
    const inVault = vaultPaths()

    const missing = loadCases().flatMap((evalCase) =>
      pathsNamedBy(evalCase)
        .filter((path) => !inVault.has(path))
        .map((path) => `${evalCase.id}: ${path}`),
    )

    expect(missing).toEqual([])
  })
})
