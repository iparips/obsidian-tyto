import { EVAL_GROUP_ORDER } from '../eval-config'

// How a group folder reads in a report, and where it sorts.
export class GroupTitles {
  // questions-about-my-notes reads as Questions about my notes.
  static titleOf(group: string): string {
    const words = group.replace(/-/g, ' ')
    return words.charAt(0).toUpperCase() + words.slice(1)
  }

  static sort(groups: readonly string[]): string[] {
    return [...groups].sort(
      (left, right) =>
        GroupTitles.rank(left) - GroupTitles.rank(right) || left.localeCompare(right),
    )
  }

  private static rank(group: string): number {
    const at = EVAL_GROUP_ORDER.indexOf(group)
    return at === -1 ? EVAL_GROUP_ORDER.length : at
  }
}
