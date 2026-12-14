import { CoverageSection } from './coverage-section.mjs'
import { Dom } from './dom.mjs'
import { FolderTree } from './folder-tree.mjs'
import { SizeSection } from './size-section.mjs'

// The selected folder or file: each chosen category's findings by file, its coverage and its size.
export class DetailsPane {
  static mount(element, data, stateRepository) {
    const draw = (state) =>
      element.replaceChildren(...DetailsPane.createContent(data, state, stateRepository))
    draw(stateRepository.get())
    stateRepository.subscribe(draw)
  }

  static createContent(data, state, stateRepository) {
    const root = FolderTree.build(data.files, state.excludeTests)
    const node = FolderTree.find(root, state.selected) ?? root
    const ids = [...new Set([state.colourBy, state.hatchBy].filter(Boolean))]
    const files = FolderTree.listFiles(node)
    const view = { data, state, stateRepository }
    return [
      Dom.create('h1', { text: node.path }),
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

  static createCategory(category, node, files, view) {
    const cell = FolderTree.getCell(node, category, view.state.window)
    const heading = Dom.create('h2', { text: `${category.label}: ${Dom.formatValue(cell)}` })
    if (cell.state === 'notRun')
      return [heading, Dom.createNotRun(DetailsPane.getInput(category, view))]
    if (cell.state === 'notInScope')
      return [heading, Dom.createNote(`${category.label} does not cover test files: not in scope.`)]
    const sections = files.flatMap((file) => DetailsPane.createFileFindings(file, category, view))
    return [heading, ...(sections.length ? sections : [Dom.createNote('Nothing found.')])]
  }

  static getInput(category, view) {
    const key = category.windowed ? `${category.input}-${view.state.window}` : category.input
    return view.data.inputs[key] ?? { step: key, outcome: 'did not run', note: '' }
  }

  // Changes has no findings, so each file lists its commit count instead.
  static createFileFindings(file, category, view) {
    const cell = FolderTree.getCell(file, category, view.state.window)
    const findings = DetailsPane.listFindings(file, category, view.state.window)
    const isChanges = category.id === 'changes' && cell.value > 0
    if (findings.length === 0 && !isChanges) return []
    const link = Dom.create('button', {
      class: 'link',
      text: file.path,
      onclick: () => view.stateRepository.select(file.path, false),
    })
    const items = isChanges
      ? [`${cell.value} commits in the window`]
      : DetailsPane.groupFindings(findings)
    return [Dom.create('h3', {}, [link]), Dom.create('ul', {}, items.map(DetailsPane.createItem))]
  }

  static listFindings(file, category, window) {
    const findings = file.findings[category.id]
    return (category.windowed ? findings?.[window] : findings) ?? []
  }

  // Grouped as the tool groups them, such as by ESLint rule, each with its line and message.
  static groupFindings(findings) {
    const groups = [...new Set(findings.map((finding) => finding.group))]
    return groups.flatMap((group) =>
      findings.filter((finding) => finding.group === group).map(DetailsPane.describeFinding),
    )
  }

  // ESLint's title is its rule, which the group already names.
  static describeFinding({ line, group, title, message }) {
    const parts = [
      line === null ? '' : `line ${line}`,
      group,
      title === group ? '' : title,
      message,
    ]
    return parts.filter(Boolean).join(' · ')
  }

  static createItem(text) {
    return Dom.create('li', { text })
  }
}
