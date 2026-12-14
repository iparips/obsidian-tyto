import { PathPattern } from '../models/path-pattern'
import { DailyNoteSpan } from '../daily-notes/daily-note-span'

// Where a grep may look: a path pattern, a list of paths, a span of daily notes
// and an exclusion. Each given narrowing applies, so the model gets the intersection.
export class GrepNarrowing {
  private readonly compiled: PathPattern | null
  private readonly excluded: PathPattern | null

  constructor(
    private readonly pathPattern: string | null,
    private readonly paths: readonly string[],
    private readonly excludePathPattern: string | null,
    readonly span: DailyNoteSpan | null = null,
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
  describe(): string {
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
