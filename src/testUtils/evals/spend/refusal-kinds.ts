export type RefusalKind = 'skills' | 'noteNotChosen' | 'repeatedLookup' | 'anchor' | 'other'
// The order every page lists them in.
export const REFUSAL_KINDS: readonly RefusalKind[] = [
  'skills',
  'noteNotChosen',
  'repeatedLookup',
  'anchor',
  'other',
]

const SKILLS_PREFIXES = [
  'this vault defines skills, so every call',
  'no skill in this vault is named',
  'call load_skill for',
]

const LABELS: Readonly<Record<RefusalKind, string>> = {
  skills: 'skills',
  noteNotChosen: 'note not chosen',
  repeatedLookup: 'repeated lookup',
  anchor: 'anchor',
  other: 'other',
}

// Sorted by the reason text the engine sends, since the engine keeps those texts
// private; each kind's test pins the literal its engine test pins.
export class RefusalKinds {
  static getKindOf(reason: string): RefusalKind {
    if (RefusalKinds.isSkills(reason)) return 'skills'
    if (reason.includes(' was not chosen by the user this turn')) return 'noteNotChosen'
    if (reason.startsWith('You sent this call already this turn')) return 'repeatedLookup'
    if (RefusalKinds.isAnchor(reason)) return 'anchor'
    return 'other'
  }

  static describe(kind: RefusalKind): string {
    return LABELS[kind]
  }

  private static isSkills(reason: string): boolean {
    return SKILLS_PREFIXES.some((prefix) => reason.startsWith(prefix))
  }

  private static isAnchor(reason: string): boolean {
    const failed =
      reason.includes(' not found in ') || reason.includes(' matches multiple places in ')
    return reason.startsWith('anchor ') && failed
  }
}
