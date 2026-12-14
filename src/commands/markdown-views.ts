import { MarkdownView, Workspace } from 'obsidian'

// instanceof rather than a cast, so a deferred leaf reads as absent rather than
// throwing on the missing file.
export class MarkdownViews {
  static findShowing(workspace: Workspace, path: string): MarkdownView[] {
    return workspace
      .getLeavesOfType('markdown')
      .map((leaf) => leaf.view)
      .filter((view): view is MarkdownView => view instanceof MarkdownView)
      .filter((view) => view.file?.path === path)
  }
}
