import { createTwoFilesPatch } from 'diff'

// What a run changed in the vault, as the paths and the patch a log prints.
export class VaultDiff {
  private constructor(
    private readonly before: ReadonlyMap<string, string>,
    private readonly after: ReadonlyMap<string, string>,
  ) {}

  static between(
    before: ReadonlyMap<string, string>,
    after: ReadonlyMap<string, string>,
  ): VaultDiff {
    return new VaultDiff(before, after)
  }

  getChangedPaths(): readonly string[] {
    const paths = new Set([...this.before.keys(), ...this.after.keys()])
    return [...paths].filter((path) => this.before.get(path) !== this.after.get(path)).sort()
  }

  buildPatch(): string {
    return this.getChangedPaths()
      .map((path) =>
        createTwoFilesPatch(path, path, this.before.get(path) ?? '', this.after.get(path) ?? ''),
      )
      .join('\n')
  }
}
