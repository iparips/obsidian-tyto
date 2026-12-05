import { CaseFieldError } from './case-field-error'
import { CaseGroups } from './case-groups'

// One YAML mapping of a case, read field by field. Every key must be one the
// mapping allows, so a misspelt expectation fails rather than passing silently.
export class CaseFields {
  private constructor(
    private readonly values: Record<string, unknown>,
    readonly path: string,
  ) {}

  static of(value: unknown, path: string, allowed: readonly string[]): CaseFields {
    if (!CaseFields.isMapping(value)) throw new CaseFieldError(path, 'must be a mapping')
    const fields = new CaseFields(value, path)
    Object.keys(value).forEach((key) => fields.requireAllowed(key, allowed))
    return fields
  }

  private static isMapping(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
  }

  private requireAllowed(key: string, allowed: readonly string[]): void {
    if (allowed.includes(key)) return
    const home = CaseGroups.findGroupOf(key)
    const reason = home ? `belongs in ${home}` : 'is not a known key'
    throw new CaseFieldError(this.fieldOf(key), reason)
  }

  fieldOf(key: string): string {
    return this.path === '' ? key : `${this.path}.${key}`
  }

  hasKey(key: string): boolean {
    return key in this.values
  }

  has(key: string): boolean {
    return this.values[key] !== undefined && this.values[key] !== null
  }

  // Present but empty is an error, so a section the author opened says something.
  readMapping(key: string, allowed: readonly string[]): CaseFields | null {
    if (!this.hasKey(key)) return null
    const fields = CaseFields.of(this.values[key], this.fieldOf(key), allowed)
    if (Object.keys(fields.values).length === 0)
      throw new CaseFieldError(this.fieldOf(key), 'is empty')
    return fields
  }

  readRequiredString(key: string): string {
    const value = this.readString(key)
    if (value === null) throw new CaseFieldError(this.fieldOf(key), 'is required')
    return value
  }

  readString(key: string): string | null {
    if (!this.has(key)) return null
    const value = this.values[key]
    if (typeof value !== 'string') throw new CaseFieldError(this.fieldOf(key), 'must be text')
    return value
  }

  // One string or a list of them, read as a list.
  readStrings(key: string): string[] {
    if (!this.has(key)) return []
    const value = this.values[key]
    const list = Array.isArray(value) ? value : [value]
    if (!list.every((entry) => typeof entry === 'string'))
      throw new CaseFieldError(this.fieldOf(key), 'must be text or a list of text')
    return list as string[]
  }

  readNumber(key: string, fallback: number): number {
    if (!this.has(key)) return fallback
    const value = this.values[key]
    if (typeof value !== 'number') throw new CaseFieldError(this.fieldOf(key), 'must be a number')
    return value
  }

  readBoolean(key: string): boolean {
    if (!this.has(key)) return false
    const value = this.values[key]
    if (typeof value !== 'boolean')
      throw new CaseFieldError(this.fieldOf(key), 'must be true or false')
    return value
  }

  readList(key: string): unknown[] {
    if (!this.has(key)) return []
    const value = this.values[key]
    if (!Array.isArray(value)) throw new CaseFieldError(this.fieldOf(key), 'must be a list')
    return value
  }

  // Null when absent, so a default can tell left out from given empty.
  readListOrNull(key: string): unknown[] | null {
    return this.hasKey(key) ? this.readList(key) : null
  }

  readEntries(key: string): [string, unknown][] {
    if (!this.has(key)) return []
    const value = this.values[key]
    if (!CaseFields.isMapping(value))
      throw new CaseFieldError(this.fieldOf(key), 'must be a mapping')
    return Object.entries(value)
  }
}
