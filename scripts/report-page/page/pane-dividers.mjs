const MIN_PANE = 160
const DIVIDER = 6

// Dragging a divider sets the two grid columns beside it, each at least 160px. The map's own
// ResizeObserver redraws it to fit.
export class PaneDividers {
  static mount(element) {
    let widths = { tree: 0, details: 0 }
    element.querySelectorAll('.divider').forEach((divider, index) => {
      divider.addEventListener('pointerdown', (event) => {
        divider.setPointerCapture(event.pointerId)
        widths = PaneDividers.measure(element)
      })
      divider.addEventListener('pointermove', (event) => {
        if (!divider.hasPointerCapture(event.pointerId)) return
        widths = PaneDividers.resize(element.getBoundingClientRect(), widths, index, event.clientX)
        element.style.gridTemplateColumns = PaneDividers.buildColumns(widths)
      })
    })
  }

  static measure(element) {
    const [tree, , , , details] = [...element.children].map(
      (child) => child.getBoundingClientRect().width,
    )
    return { tree, details }
  }

  // Divider 0 sits between the tree and the map, divider 1 between the map and the details.
  static resize(bounds, widths, index, clientX) {
    const room = bounds.width - 2 * DIVIDER - MIN_PANE
    const clamp = (width, other) => Math.max(MIN_PANE, Math.min(width, room - other))
    if (index === 0) return { ...widths, tree: clamp(clientX - bounds.left, widths.details) }
    return { ...widths, details: clamp(bounds.right - clientX, widths.tree) }
  }

  static buildColumns({ tree, details }) {
    return `${tree}px ${DIVIDER}px minmax(${MIN_PANE}px, 1fr) ${DIVIDER}px ${details}px`
  }
}
