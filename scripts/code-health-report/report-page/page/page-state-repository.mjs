// What the user chose, held for the page's life. Each pane subscribes and redraws from it.
export class PageStateRepository {
  constructor(initial) {
    this.state = initial
    this.listenerFns = []
  }

  get() {
    return this.state
  }

  update(change) {
    this.state = { ...this.state, ...change }
    this.listenerFns.forEach((listenerFn) => listenerFn(this.state))
  }

  // A folder selected in any pane also becomes the zoom. Either way the tree opens down to it.
  select(path, isFolder) {
    const segments = path.split('/')
    const opened = segments
      .slice(0, isFolder ? segments.length : -1)
      .map((_, index) => segments.slice(0, index + 1).join('/'))
    const expanded = new Set([...this.state.expanded, ...opened])
    this.update(isFolder ? { selected: path, zoom: path, expanded } : { selected: path, expanded })
  }

  toggleExpanded(path) {
    const expanded = new Set(this.state.expanded)
    if (!expanded.delete(path)) expanded.add(path)
    this.update({ expanded })
  }

  subscribe(listenerFn) {
    this.listenerFns.push(listenerFn)
  }
}
