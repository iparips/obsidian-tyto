// fallow-ignore-file unused-class-member
// Production calls these members through the DataAdapter this fake is cast to (D14).
import { DataAdapter } from 'obsidian'

// Mirrors the adapter contract SessionFileStore relies on: read() throws on a
// missing file, and remove() throws on one too, which is what the store
// swallows. The vault-backed repositories use FakeVault instead.
export class FakeAdapter {
  readonly reads: string[] = []
  private unwritable = false

  constructor(private files: Record<string, string> = {}) {}

  asAdapter(): DataAdapter {
    return this as unknown as DataAdapter
  }

  withFile(path: string, source: string): this {
    this.files[path] = source
    return this
  }

  // Every write fails, as a full disk or a read-only vault does.
  withFailingWrites(): this {
    this.unwritable = true
    return this
  }

  contentsOf(path: string): string | undefined {
    return this.files[path]
  }

  read(path: string): Promise<string> {
    this.reads.push(path)
    const source = this.files[path]
    if (source === undefined) return Promise.reject(new Error(`ENOENT: ${path}`))
    return Promise.resolve(source)
  }

  write(path: string, source: string): Promise<void> {
    if (this.unwritable) return Promise.reject(new Error(`EACCES: ${path}`))
    this.files[path] = source
    return Promise.resolve()
  }

  remove(path: string): Promise<void> {
    if (this.files[path] === undefined) return Promise.reject(new Error(`ENOENT: ${path}`))
    delete this.files[path]
    return Promise.resolve()
  }
}
