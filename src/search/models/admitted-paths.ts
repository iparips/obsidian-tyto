// The paths a grep will read, and whether any was a daily note whose year was assumed,
// worked out together so each path is dated once.
export class AdmittedPaths {
  private readonly admitted: ReadonlySet<string>

  constructor(
    paths: readonly string[],
    readonly yearAssumed: boolean = false,
  ) {
    this.admitted = new Set(paths)
  }

  includes(path: string): boolean {
    return this.admitted.has(path)
  }
}
