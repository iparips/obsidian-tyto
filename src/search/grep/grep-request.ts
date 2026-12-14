import { AdmittedPaths } from './admitted-paths'
import { DailyNoteDating } from '../daily-notes/daily-note-dating'
import { GrepNarrowing } from './grep-narrowing'

// What HarnessToolsService builds from the tool call: the expression, the
// narrowings, and whether paths alone are wanted. A value rather than four
// arguments, because nothing else constructs one.
export class GrepRequest {
  constructor(
    readonly pattern: string,
    readonly narrowing: GrepNarrowing,
    readonly pathsOnly: boolean,
    private readonly dating: DailyNoteDating | null = null,
  ) {}

  // The span applies last, over what the two narrowings left, since dating a path costs a parse.
  selectAdmitted(paths: readonly string[]): AdmittedPaths {
    const narrowed = paths.filter((path) => this.narrowing.admits(path))
    const span = this.narrowing.span
    if (span === null) return this.selectDated(narrowed)
    const dated = span.findDatedIn(narrowed)
    return new AdmittedPaths(
      dated.map((date) => date.path),
      dated.some((date) => date.yearAssumed),
      dated,
    )
  }

  // No span, so every narrowed path is read and the dates only label and order the hits.
  private selectDated(narrowed: readonly string[]): AdmittedPaths {
    return new AdmittedPaths(narrowed, false, this.dating?.findDatesIn(narrowed) ?? [])
  }

  // False where the vault dates no notes, so a date order cannot be honoured.
  datesNotes(): boolean {
    return this.dating !== null
  }

  narrows(): boolean {
    return this.narrowing.narrows()
  }

  searchesASpan(): boolean {
    return this.narrowing.searchesASpan()
  }

  scopeDescription(): string {
    return this.narrowing.describe()
  }
}
