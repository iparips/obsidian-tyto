import { Dom } from './dom.mjs'
import { FolderTree } from './folder-tree.mjs'

// One row per folder or file down the expanded folders, each with its value in the colour category.
export class TreePane {
  static mount(element, data, stateRepository) {
    const draw = (state) =>
      element.replaceChildren(...TreePane.createRows(data, state, stateRepository))
    draw(stateRepository.get())
    stateRepository.subscribe(draw)
  }

  static createRows(data, state, stateRepository) {
    const root = FolderTree.build(data.files, state.scope, data.sourceRoot)
    const category = data.categories.find((entry) => entry.id === state.colourBy)
    const view = { state, category, stateRepository }
    const sort = Dom.create('button', {
      class: 'link',
      text: state.sortByValue ? 'Sort by name' : 'Sort by value',
      onclick: () => stateRepository.update({ sortByValue: !state.sortByValue }),
    })
    const head = Dom.create('div', { class: 'tree-head' }, [category.label, sort])
    return [head, ...TreePane.createBranch(root, 0, view)]
  }

  static createBranch(node, depth, view) {
    const row = TreePane.createRow(node, depth, view)
    if (!FolderTree.isFolder(node) || !view.state.expanded.has(node.path)) return [row]
    const children = TreePane.sortChildren([...node.folders, ...node.files], view)
    return [row, ...children.flatMap((child) => TreePane.createBranch(child, depth + 1, view))]
  }

  // By value, highest first, with cells that have no value last; by name, folders first.
  static sortChildren(children, view) {
    const valueOf = (node) => FolderTree.getCell(node, view.category, view.state.window).value ?? -1
    const byName = (a, b) =>
      Number(FolderTree.isFolder(b)) - Number(FolderTree.isFolder(a)) ||
      a.path.localeCompare(b.path)
    if (!view.state.sortByValue) return children.sort(byName)
    return children.sort((a, b) => valueOf(b) - valueOf(a) || byName(a, b))
  }

  static createRow(node, depth, { state, category, stateRepository }) {
    const isFolder = FolderTree.isFolder(node)
    const cell = FolderTree.getCell(node, category, state.window)
    return Dom.create(
      'div',
      {
        class: node.path === state.selected ? 'row selected' : 'row',
        style: `padding-left: ${8 + depth * 14}px`,
        title: node.path,
        onclick: () => stateRepository.select(node.path, isFolder),
      },
      [
        TreePane.createArrow(node, state, stateRepository),
        Dom.create('span', { class: 'name', text: node.path.split('/').pop() }),
        Dom.create('span', { class: `value ${cell.band ?? ''}`, text: Dom.formatValue(cell) }),
      ],
    )
  }

  // Only the arrow opens and closes a folder; the rest of the row selects it.
  static createArrow(node, state, stateRepository) {
    if (!FolderTree.isFolder(node)) return Dom.create('span', { class: 'arrow' })
    const toggle = (event) => {
      event.stopPropagation()
      stateRepository.toggleExpanded(node.path)
    }
    const text = state.expanded.has(node.path) ? '▾' : '▸'
    return Dom.create('span', { class: 'arrow', text, onclick: toggle })
  }
}
