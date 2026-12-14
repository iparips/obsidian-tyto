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
  static build(files: FileEntry[], scope: 'source' | 'test' | 'all'): FolderNode // rooted at src
  static getCell(node: FolderNode | FileEntry, category: Category, window: WindowName): Cell
  static find(root: FolderNode, path: string): FolderNode | FileEntry | null
  static listFiles(node: FolderNode | FileEntry): FileEntry[]
  static listFolders(folder: FolderNode): FolderNode[] // the folder itself, then every one beneath
  static getSize(node: FolderNode | FileEntry): number // a file's lines, minimum 1
  static isFolder(node: FolderNode | FileEntry): node is FolderNode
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
  scope: 'source' | 'test' | 'all'
  selected: string
  zoom: string
  sortByValue: boolean
  expanded: Set<string>
}
export class PageStateRepository {
  constructor(initial: PageState)
  get(): PageState
  update(change: Partial<PageState>): void
  // A folder also becomes the zoom; either way its ancestors expand. Every pane selects through it.
  select(path: string, isFolder: boolean): void
  toggleExpanded(path: string): void
  subscribe(listenerFn: (state: PageState) => void): void
}
// toolbar.mjs, tree-pane.mjs, map-pane.mjs, details-pane.mjs, pane-dividers.mjs (new): one each.
export class TreePane {
  static mount(element: HTMLElement, data: ReportData, stateRepository: PageStateRepository): void
}
// coverage-section.mjs (new): the details pane's Coverage section, create(node, data), a folder's
// combined with CoverageSummary.combine, which the bundle takes from scripts/report-page.
// url-state.mjs (new): mount(data, stateRepository) keeps the address and the state in step;
// read(search, data) and write(state) are the pure halves.
// size-section.mjs (new): the details pane's Size section, create(node) returning its elements.
// dom.mjs (new): createElement and textContent helpers the panes share, the not-run and note
// paragraphs, and a cell's display value.
// main.mjs (new): parses report-data, builds the initial state, mounts each pane. No exports.
```

The other four panes take the same mount signature. A pane's private helpers are the builder's to name.
