---
created: 2026-12-14
updated: 2026-12-14
---

# New Interfaces: The Page's Modules

scripts/report-page/page/, run by the browser and bundled by PageHtml. FileEntry, Cell and Category are in [5-data-shape.md](5-data-shape.md).

```ts
// folder-tree.mjs (new)
type FolderNode = {
  path: string
  name: string
  size: number
  folders: FolderNode[]
  files: FileEntry[]
}
export class FolderTree {
  static build(files: FileEntry[], excludeTests: boolean): FolderNode // rooted at src
  static getCell(node: FolderNode | FileEntry, category: Category, window: WindowName): Cell
  static find(root: FolderNode, path: string): FolderNode | FileEntry | null
}
// treemap-layout.mjs (new)
type Box = { path: string; isFolder: boolean; x: number; y: number; width: number; height: number }
export class TreemapLayout {
  static layOut(
    folder: FolderNode,
    rect: { x: number; y: number; width: number; height: number },
  ): Box[]
}
// page-state-repository.mjs (new)
type PageState = {
  colourBy: CategoryId
  hatchBy: CategoryId | null
  window: WindowName
  excludeTests: boolean
  selected: string
  zoom: string
  sortByValue: boolean
  expanded: Set<string>
}
export class PageStateRepository {
  constructor(initial: PageState)
  get(): PageState
  update(change: Partial<PageState>): void
  subscribe(listenerFn: (state: PageState) => void): void
}
// toolbar.mjs, tree-pane.mjs, map-pane.mjs, details-pane.mjs, pane-dividers.mjs (new): one each.
export class TreePane {
  static mount(element: HTMLElement, data: ReportData, stateRepository: PageStateRepository): void
}
// main.mjs (new): parses report-data, builds the initial state, mounts each pane. No exports.
```

The other four panes take the same mount signature. A pane's private helpers are the builder's to name.
