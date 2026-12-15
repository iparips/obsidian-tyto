import { CoverageSection } from './coverage-section.mjs'
import { Dom } from './dom.mjs'
import { FileRanking } from './file-ranking.mjs'
import { FolderTree } from './folder-tree.mjs'
import { SizeSection } from './size-section.mjs'
import { ViolationRanking } from './violation-ranking.mjs'

// The selected folder or file: each chosen category's findings by file, its coverage and its size.
export class DetailsPane {
  static mount(element, data, stateRepository) {
    const draw = (state) =>
      element.replaceChildren(...DetailsPane.createContent(data, state, stateRepository))
    draw(stateRepository.get())
    stateRepository.subscribe(draw)
  }

  static createContent(data, state, stateRepository) {
    const root = FolderTree.build(data.files, state.scope, data.sourceRoot)
    const node = FolderTree.find(root, state.selected) ?? root
    const ids = [...new Set([state.colourBy, state.hatchBy].filter(Boolean))]
    const files = FolderTree.listFiles(node)
    const view = { data, state, stateRepository }
    return [
      DetailsPane.createTitle(node),
      ...ids.flatMap((id) =>
        DetailsPane.createCategory(
          data.categories.find((c) => c.id === id),
          node,
          files,
          view,
        ),
      ),
      ...CoverageSection.create(node, data),
      ...SizeSection.create(node),
    ]
  }

  // Only a file's path is worth copying, to open it in an IDE.
  static createTitle(node) {
    if (FolderTree.isFolder(node)) return Dom.create('h1', { text: node.path })
    return Dom.create('h1', { class: 'path-head' }, [
      Dom.create('span', { text: node.path }),
      Dom.createCopyButton(node.path),
    ])
  }

  // The heading takes the worst band listed beneath it, a folder's cell having none (D9).
  static createCategory(category, node, files, view) {
    const cell = FolderTree.getCell(node, category, view.state.window)
    const ranked = cell.state ? [] : FileRanking.rank(files, category, view.state.window)
    const heading = Dom.create('h2', {
      class: `tint ${ranked[0]?.cell.band ?? 'none'}`,
      text: `${category.label}: ${Dom.formatValue(cell)}`,
    })
    if (cell.state === 'notRun')
      return [heading, Dom.createNotRun(DetailsPane.getInput(category, view))]
    if (cell.state === 'notInScope')
      return [heading, Dom.createNote(DetailsPane.getNotInScopeNote(category, node, files, view))]
    const sections = ranked.flatMap((entry) => DetailsPane.createFileEntry(entry, category, view))
    return [heading, ...(sections.length ? sections : [Dom.createNote('Nothing found.')])]
  }

  // A folder's cell carries no note, so it takes its files' when every one has one.
  static getNotInScopeNote(category, node, files, view) {
    const cells = FolderTree.isFolder(node)
      ? files.map((file) => FolderTree.getFileCell(file, category, view.state.window))
      : [FolderTree.getCell(node, category, view.state.window)]
    if (cells.every((cell) => cell.note)) return cells[0].note
    return `${category.label} does not cover test files: not in scope.`
  }

  static getInput(category, view) {
    const key = category.windowed ? `${category.input}-${view.state.window}` : category.input
    return view.data.inputs[key] ?? { step: key, outcome: 'did not run', note: '' }
  }

  // Changes has no findings, so its commit count, the heading's figure, is the whole entry.
  static createFileEntry({ file, cell, figures }, category, view) {
    const link = Dom.create('button', {
      class: 'link',
      text: file.path,
      onclick: () => view.stateRepository.select(file.path, false),
    })
    const heading = Dom.create('h3', { class: `tint ${cell.band}` }, [
      link,
      ...DetailsPane.createFigures(figures),
    ])
    if (category.id === 'changes') return [heading]
    const findings = FolderTree.listFindings(file, category, view.state.window)
    const ranked = ViolationRanking.rank(findings, category, cell.band)
    return [heading, Dom.create('ul', {}, ranked.map(DetailsPane.createFindingItem))]
  }

  static createFigures(figures) {
    return figures.flatMap(({ text, band }, index) => [
      index === 0 ? ' ' : ', ',
      Dom.create('span', { class: `figure tint ${band}`, text }),
    ])
  }

  // ESLint's title is its rule, which the group already names.
  static createFindingItem({ finding: { line, group, title, message }, band }) {
    const span = (kind, text) => Dom.create('span', { class: `finding-${kind}`, text })
    const parts = [
      line === null ? null : span('line', String(line)),
      Dom.create('span', { class: `finding-group tint ${band}`, text: group }),
      title && title !== group ? span('title', title) : null,
      message,
    ]
    return Dom.create('li', {}, parts.filter(Boolean))
  }
}
