import { RecordedToolCall } from '../run/run-record'
import { REFUSAL_KINDS, RefusalKind, RefusalKinds } from './refusal-kinds'

// Only marked calls are sorted, so an ordinary result that reads like a refusal never counts.
export class RefusalCounts {
  private constructor(private readonly byKind: ReadonlyMap<RefusalKind, number>) {}

  static of(calls: readonly RecordedToolCall[]): RefusalCounts {
    const kinds = calls
      .filter((call) => call.refused)
      .map((call) => RefusalKinds.getKindOf(call.result))
    return new RefusalCounts(
      new Map(REFUSAL_KINDS.map((kind) => [kind, kinds.filter((found) => found === kind).length])),
    )
  }

  static sum(counts: readonly RefusalCounts[]): RefusalCounts {
    return new RefusalCounts(
      new Map(
        REFUSAL_KINDS.map((kind) => [
          kind,
          counts.reduce((total, count) => total + count.getCount(kind), 0),
        ]),
      ),
    )
  }

  getCount(kind: RefusalKind): number {
    return this.byKind.get(kind) ?? 0
  }

  getTotal(): number {
    return REFUSAL_KINDS.reduce((total, kind) => total + this.getCount(kind), 0)
  }
}
