import { FolderTree } from './folder-tree.mjs'

const HEADER = 16
const PADDING = 2

// Squarified treemap (Bruls, Huijsing and van Wijk): the folder's frame, then its children laid
// largest first inside it, so the layout stays put whichever category colours it.
export class TreemapLayout {
  static layOut(folder, rect) {
    const children = [...folder.folders, ...folder.files].sort(
      (a, b) => FolderTree.getSize(b) - FolderTree.getSize(a),
    )
    const placed = TreemapLayout.squarify(children, TreemapLayout.getInnerRect(rect))
    return [
      { path: folder.path, isFolder: true, ...rect },
      ...placed.flatMap(({ node, box }) =>
        FolderTree.isFolder(node)
          ? TreemapLayout.layOut(node, box)
          : [{ path: node.path, isFolder: false, ...box }],
      ),
    ]
  }

  static getInnerRect({ x, y, width, height }) {
    return {
      x: x + PADDING,
      y: y + HEADER,
      width: Math.max(0, width - 2 * PADDING),
      height: Math.max(0, height - HEADER - PADDING),
    }
  }

  static inset({ x, y, width, height }, by) {
    return { x: x + by, y: y + by, width: width - 2 * by, height: height - 2 * by }
  }

  // Adds to the row while its worst aspect ratio improves, then lays the row on the short side.
  static squarify(nodes, rect) {
    const total = nodes.reduce((sum, node) => sum + FolderTree.getSize(node), 0)
    const scale = total > 0 ? (rect.width * rect.height) / total : 0
    const items = nodes.map((node) => ({ node, area: FolderTree.getSize(node) * scale }))
    if (scale === 0) return items.map(({ node }) => ({ node, box: { ...rect, height: 0 } }))
    const end = items.reduce(TreemapLayout.addToRow, { placed: [], rect, row: [] })
    return [...end.placed, ...TreemapLayout.placeRow(end.row, end.rect).placed]
  }

  static addToRow(state, item) {
    const side = Math.min(state.rect.width, state.rect.height)
    const worstNow = TreemapLayout.getWorst(state.row, side)
    if (state.row.length === 0 || TreemapLayout.getWorst([...state.row, item], side) <= worstNow)
      return { ...state, row: [...state.row, item] }
    const laid = TreemapLayout.placeRow(state.row, state.rect)
    return { placed: [...state.placed, ...laid.placed], rect: laid.rest, row: [item] }
  }

  static getWorst(row, side) {
    const sum = row.reduce((total, item) => total + item.area, 0)
    const areas = row.map((item) => item.area)
    const sideSquared = side * side
    return Math.max(
      (sideSquared * Math.max(...areas)) / (sum * sum),
      (sum * sum) / (sideSquared * Math.min(...areas)),
    )
  }

  // A wide rect takes the row as a column on its left; a tall one as a row along its top.
  static placeRow(row, rect) {
    const sum = row.reduce((total, item) => total + item.area, 0)
    const vertical = rect.width >= rect.height
    const thickness = sum / (vertical ? rect.height : rect.width)
    const placed = row.map((item, index) => {
      const offset =
        row.slice(0, index).reduce((total, before) => total + before.area, 0) / thickness
      const box = vertical
        ? { x: rect.x, y: rect.y + offset, width: thickness, height: item.area / thickness }
        : { x: rect.x + offset, y: rect.y, width: item.area / thickness, height: thickness }
      return { node: item.node, box }
    })
    const rest = vertical
      ? { ...rect, x: rect.x + thickness, width: rect.width - thickness }
      : { ...rect, y: rect.y + thickness, height: rect.height - thickness }
    return { placed, rest }
  }
}
