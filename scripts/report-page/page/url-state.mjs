import { FolderTree } from './folder-tree.mjs'
import { Toolbar } from './toolbar.mjs'

// Keeps the address in step with the page's choices and selection, so back, forward and an
// edited address all work. Each choice the page makes pushes a history entry.
export class UrlState {
  static mount(data, stateRepository) {
    let restoring = false
    const restore = () => {
      restoring = true
      UrlState.restore(UrlState.read(location.search, data), data, stateRepository)
      restoring = false
    }
    stateRepository.subscribe((state) => {
      const search = `?${UrlState.write(state)}`
      if (search === location.search) return
      history[restoring ? 'replaceState' : 'pushState'](null, '', search)
    })
    window.addEventListener('popstate', restore)
    restore()
  }

  // Unknown values are dropped, so a mistyped address falls back to the page's own defaults.
  static read(search, data) {
    const params = new URLSearchParams(search)
    const categories = data.categories.map((category) => category.id)
    const windows = data.windows.map((window) => window.name)
    const pick = (key, allowed) => (allowed.includes(params.get(key)) ? params.get(key) : undefined)
    const choices = {
      colourBy: pick('colourBy', categories),
      hatchBy: params.get('hatchBy') === 'none' ? null : pick('hatchBy', categories),
      window: pick('window', windows),
      excludeTests: { true: true, false: false }[params.get('excludeTests')],
    }
    const defined = Object.entries(choices).filter(([, value]) => value !== undefined)
    return { choices: Object.fromEntries(defined), path: params.get('path') ?? 'src' }
  }

  // Slashes stay literal so the path reads, and edits, as it does in the tree.
  static write(state) {
    const params = new URLSearchParams({
      path: state.selected,
      colourBy: state.colourBy,
      hatchBy: state.hatchBy ?? 'none',
      window: state.window,
      excludeTests: String(state.excludeTests),
    })
    return params.toString().replaceAll('%2F', '/')
  }

  // A path the tree lacks moves up to the nearest folder it has; a file zooms to its folder.
  static restore({ choices, path }, data, stateRepository) {
    const excludeTests = choices.excludeTests ?? stateRepository.get().excludeTests
    const root = FolderTree.build(data.files, excludeTests)
    const selected = Toolbar.findNearest(root, path)
    const zoom = Toolbar.findNearest(root, selected, true)
    stateRepository.update({ ...choices, zoom })
    stateRepository.select(selected, selected === zoom)
  }
}
