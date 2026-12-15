import { Dom } from './dom.mjs'
import { FolderTree } from './folder-tree.mjs'
import { TreemapLayout } from './treemap-layout.mjs'

const MIN_LABEL = { width: 40, height: 14 }
const CHAR_WIDTH = 6.5
const HEADER = 16

// The zoomed folder's subtree as a squarified treemap: files filled by the colour category and
// hatched by the second, folders as frames. A breadcrumb above it zooms back out.
export class MapPane {
  static mount(element, data, stateRepository) {
    const breadcrumb = Dom.create('div', { class: 'breadcrumb' })
    const canvas = Dom.create('div', { class: 'map-canvas' })
    element.append(breadcrumb, canvas)
    const draw = () => {
      const state = stateRepository.get()
      breadcrumb.replaceChildren(...MapPane.createBreadcrumb(state, stateRepository))
      canvas.replaceChildren(
        MapPane.createSvg(data, state, stateRepository, canvas.getBoundingClientRect()),
      )
    }
    stateRepository.subscribe(draw)
    new ResizeObserver(draw).observe(canvas)
  }

  static createBreadcrumb(state, stateRepository) {
    const segments = state.zoom.split('/')
    return segments.flatMap((name, index) => {
      const path = segments.slice(0, index + 1).join('/')
      const button = Dom.create('button', {
        text: name,
        onclick: () => stateRepository.select(path, true),
      })
      return index === 0 ? [button] : [' / ', button]
    })
  }

  static createSvg(data, state, stateRepository, size) {
    const root = FolderTree.build(data.files, state.scope, data.sourceRoot)
    const zoomed = FolderTree.find(root, state.zoom) ?? root
    const rect = { x: 0, y: 0, width: Math.floor(size.width), height: Math.floor(size.height) }
    const boxes = TreemapLayout.layOut(zoomed, rect)
    const view = { state, stateRepository, root, ...MapPane.findCategories(data, state) }
    return Dom.createSvg('svg', { width: rect.width, height: rect.height }, [
      MapPane.createPatterns(),
      ...boxes.flatMap((box) => MapPane.createBox(box, view)),
      ...MapPane.createSelection(boxes.find((box) => box.path === state.selected)),
    ])
  }

  // Drawn last and inset, so neither children nor the map's edge hide it; the halo parts it from red.
  static createSelection(box) {
    if (!box) return []
    const inset = (by) => TreemapLayout.inset(MapPane.getShape(box), by)
    return [
      Dom.createSvg('rect', { ...inset(1.5), class: 'selection' }),
      Dom.createSvg('rect', { ...inset(3.5), class: 'selection-halo' }),
    ]
  }

  static findCategories(data, state) {
    const find = (id) => data.categories.find((category) => category.id === id) ?? null
    return { colour: find(state.colourBy), hatch: find(state.hatchBy) }
  }

  // Sparse is a 45-degree line every 8px; dense adds a 135-degree one, every 4px.
  static createPatterns() {
    const line = (x2, y2) => Dom.createSvg('line', { class: 'hatch-line', x1: 0, y1: 0, x2, y2 })
    const pattern = (id, step, lines) => {
      const props = { id, width: step, height: step, patternUnits: 'userSpaceOnUse' }
      return Dom.createSvg('pattern', { ...props, patternTransform: 'rotate(45)' }, lines)
    }
    return Dom.createSvg('defs', {}, [
      pattern('sparse', 8, [line(0, 8)]),
      pattern('dense', 4, [line(0, 4), line(4, 0)]),
    ])
  }

  static createBox(box, view) {
    const node = FolderTree.find(view.root, box.path)
    const cell = FolderTree.getCell(node, view.colour, view.state.window)
    const rect = (kind) => MapPane.createRect(box, cell, kind, view)
    if (box.isFolder)
      return [
        rect('frame'),
        MapPane.createFrameHead(box),
        ...MapPane.createLabel(box, `${node.name} ${Dom.formatValue(cell)}`, 12, 'folder'),
      ]
    return [
      rect(`box ${cell.band ?? 'absent'}`),
      ...MapPane.createHatch(box, node, view),
      ...MapPane.createLabel(box, node.path.split('/').pop(), box.height / 2 + 4),
    ]
  }

  // Selectable, with the path and colour value as its tooltip.
  static createRect(box, cell, kind, view) {
    const text = `${box.path}\n${view.colour.label}: ${Dom.formatValue(cell)}`
    const props = {
      ...MapPane.getShape(box),
      class: kind,
      onclick: () => view.stateRepository.select(box.path, box.isFolder),
    }
    return Dom.createSvg('rect', props, [Dom.createSvg('title', { text })])
  }

  static getShape({ x, y, width, height }) {
    return { x, y, width, height }
  }

  // No hatch below moderate, with no second category, or where its cell has no value.
  static createHatch(box, node, view) {
    if (!view.hatch) return []
    const band = FolderTree.getCell(node, view.hatch, view.state.window).band
    if (band !== 'moderate' && band !== 'high') return []
    const fill = `url(#${band === 'high' ? 'dense' : 'sparse'})`
    return [Dom.createSvg('rect', { ...MapPane.getShape(box), fill, 'pointer-events': 'none' })]
  }

  // The strip TreemapLayout leaves above a folder's children, filled so its label reads.
  static createFrameHead(box) {
    const height = Math.min(HEADER, box.height)
    return Dom.createSvg('rect', { ...MapPane.getShape(box), height, class: 'frame-head' })
  }

  static createLabel(box, text, baseline, kind = 'file') {
    if (box.width < MIN_LABEL.width || box.height < MIN_LABEL.height) return []
    const fits = Dom.truncate(text, Math.floor((box.width - 6) / CHAR_WIDTH))
    return [
      Dom.createSvg('text', {
        class: `map-label ${kind}`,
        x: box.x + 4,
        y: box.y + baseline,
        text: fits,
      }),
    ]
  }
}
