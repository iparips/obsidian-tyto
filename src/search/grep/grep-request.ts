import { PathPattern } from '../models/path-pattern'
import { DailyNoteSpan } from '../daily-notes/daily-note-span'
import { AdmittedPaths } from './admitted-paths'
import { DailyNoteDating } from '../daily-notes/daily-note-dating'

// What HarnessToolsService builds from the tool call: the expression, the two
// narrowings, and whether paths alone are wanted. A value rather than four
// arguments, because nothing else constructs one.
export class GrepRequest {
  private readonly compiled: PathPattern | null
  private readonly excluded: PathPattern | null

  constructor(
    readonly pattern: string,
    readonly pathPattern: string | null,
    readonly paths: readonly string[],
    readonly pathsOnly: boolean,
    readonly span: DailyNoteSpan | null = null,
    private readonly dating: DailyNoteDating | null = null,
    readonly excludePathPattern: string | null = null,
  ) {
    this.compiled = pathPattern === null ? null : PathPattern.compile(pathPattern)
    this.excluded = excludePathPattern === null ? null : PathPattern.compile(excludePathPattern)
  }

  // Both narrowings apply where both are given, so a model that passes each
  // gets the intersection. One silently overriding the other is how a search
  // returns a confident answer to a question it did not ask.
  admits(path: string): boolean {
    return this.admitsByPattern(path) && this.admitsByList(path) && !this.isExcluded(path)
  }

  // The span applies last, over what the two narrowings left, since dating a path costs a parse.
  selectAdmitted(paths: readonly string[]): AdmittedPaths {
    const narrowed = paths.filter((path) => this.admits(path))
    if (this.span === null) return this.selectDated(narrowed)
    const dated = this.span.findDatedIn(narrowed)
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
    return (
      this.compiled !== null ||
      this.paths.length > 0 ||
      this.span !== null ||
      this.excluded !== null
    )
  }

  searchesASpan(): boolean {
    return this.span !== null
  }

  // Where the search looked, for the panel. A grep that found nothing under one
  // folder reads as a vault with nothing in it unless the line says which folder
  // was asked, so this names the narrowing rather than leaving it implied.
  scopeDescription(): string {
    if (this.excludePathPattern === null) return this.describeNarrowing()
    return `${this.describeNarrowing()} excluding ${this.excludePathPattern}`
  }

  private describeNarrowing(): string {
    if (this.span !== null) return this.span.describe() + this.describeNarrowingWithinSpan()
    if (this.compiled !== null) return this.pathPattern as string
    if (this.paths.length > 0) return `${this.paths.length} named notes`
    return 'the whole vault'
  }

  private describeNarrowingWithinSpan(): string {
    if (this.compiled !== null) return ` under ${this.pathPattern as string}`
    if (this.paths.length > 0) return ` among ${this.paths.length} named notes`
    return ''
  }

  // A pattern that will not compile matches nothing, so it excludes nothing.
  private isExcluded(path: string): boolean {
    return this.excluded !== null && this.excluded.matches(path)
  }

  private admitsByPattern(path: string): boolean {
    return this.compiled === null || this.compiled.matches(path)
  }

  // An empty list is no filter rather than no notes. A model sending one almost
  // certainly has no list to offer, and reading it literally returns "no notes
  // contain X" for a search that never looked at one.
  private admitsByList(path: string): boolean {
    return this.paths.length === 0 || this.paths.includes(path)
  }
}
