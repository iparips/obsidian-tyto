import { EvalCase } from '../case/eval-case'
import { RunRecord } from '../run/run-record'
import { CheckedAssertion } from './checked-assertion'
import { NoteCheck } from './note-check'
import { VaultDiff } from './vault-diff'

// The vault section, read from the copied vault and its diff.
export class VaultCheck {
  // Takes the case, not the section: the target is the default note and the default changed_only.
  static check(evalCase: EvalCase, record: RunRecord): CheckedAssertion[] {
    const note = evalCase.expectations.vault?.note
    return [
      ...(note ? NoteCheck.check(note, record.notesAfter) : []),
      VaultCheck.checkChangedOnly(evalCase, record),
    ]
  }

  private static checkChangedOnly(evalCase: EvalCase, record: RunRecord): CheckedAssertion {
    const allowed = VaultCheck.getAllowedPaths(evalCase, record)
    const changed = VaultDiff.between(record.notesBefore, record.notesAfter).getChangedPaths()
    const outside = changed.filter((path) => !allowed.includes(path))
    const expected = allowed.length === 0 ? 'nothing changed' : `only ${allowed.join(', ')} changed`
    const actual = changed.length === 0 ? 'nothing changed' : `changed ${changed.join(', ')}`
    return CheckedAssertion.of(outside.length === 0, 'vault', 'changed_only', expected, actual)
  }

  private static getAllowedPaths(evalCase: EvalCase, record: RunRecord): string[] {
    const stated = evalCase.expectations.vault?.changedOnly
    if (stated) return [...stated]
    const target = evalCase.target === null ? [] : [evalCase.target]
    return [...target, ...record.createdByCommands]
  }
}
