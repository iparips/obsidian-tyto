import { Dom } from './dom.mjs'
import { FolderTree } from './folder-tree.mjs'

// The controls along the top, and the legend under them stating both categories' levels.
export class Toolbar {
  static mount(element, data, stateRepository) {
    element.append(
      Dom.create('span', { class: 'brand', text: 'Code health' }),
      ...Toolbar.createChoices(data, stateRepository),
      Toolbar.createScope(data, stateRepository),
      Toolbar.createStatus(data),
    )
    const legend = document.getElementById('legend')
    const draw = (state) => {
      legend.replaceChildren(...Toolbar.createLegend(data, state))
      Toolbar.syncControls(element, state)
    }
    draw(stateRepository.get())
    stateRepository.subscribe(draw)
  }

  // The address can change the choices too, by back, forward or an edit, so the controls follow.
  static syncControls(element, state) {
    const [colour, hatch, window, scope] = element.querySelectorAll('select')
    colour.value = state.colourBy
    hatch.value = state.hatchBy ?? ''
    window.value = state.window
    scope.value = state.scope
  }

  static createChoices(data, stateRepository) {
    const state = stateRepository.get()
    const choose = (label, value, options, changeFn) =>
      Dom.create('label', { text: `${label} ` }, [
        Toolbar.createSelect(value, options, (event) =>
          stateRepository.update(changeFn(event.target.value)),
        ),
      ])
    const categories = data.categories.map((category) => [category.id, category.label])
    return [
      choose('Colour by', state.colourBy, categories, (colourBy) => ({ colourBy })),
      choose('Hatch by', '', [['', 'None'], ...categories], (id) => ({ hatchBy: id || null })),
      choose('Window', state.window, Toolbar.listWindows(data), (window) => ({ window })),
    ]
  }

  static createScope(data, stateRepository) {
    const options = [
      ['source', 'Source files'],
      ['test', 'Test files'],
      ['all', 'All files'],
    ]
    const onchange = (event) => Toolbar.setScope(data, stateRepository, event.target.value)
    const select = Toolbar.createSelect(stateRepository.get().scope, options, onchange)
    return Dom.create('label', { text: 'Report scope ' }, [select])
  }

  static createSelect(value, options, onchange) {
    const select = Dom.create(
      'select',
      { onchange },
      options.map(([id, label]) => Dom.create('option', { value: id, text: label })),
    )
    select.value = value
    return select
  }

  static listWindows(data) {
    return data.windows.map((w) => [w.name, `${w.name}, since ${w.since}`])
  }

  static createStatus(data) {
    const notRun = Object.values(data.inputs).filter((input) => !input.ran)
    const parts = notRun.map((input) => `${input.step} ${input.outcome}`)
    return Dom.create('span', { class: 'status' }, [
      [
        `Generated ${data.generatedOn}`,
        ...Toolbar.describeChangeSet(data),
        ...Toolbar.describeJudge(data),
      ].join(' · '),
      ...(parts.length
        ? [Dom.create('span', { class: 'not-run', text: ` · Did not run: ${parts.join(', ')}` })]
        : []),
    ])
  }

  static describeChangeSet({ changeSet }) {
    if (!changeSet) return []
    const { baseRevision, mergeBase, fileCount } = changeSet
    return [
      `Against ${baseRevision} at ${mergeBase.slice(0, 7)}, ${fileCount} file${fileCount === 1 ? '' : 's'}`,
    ]
  }

  static describeJudge({ judge }) {
    return judge ? [`judged by ${judge.model}, rubric ${judge.rubricHash}`] : []
  }

  // A test file or folder that drops out moves the selection and zoom up to the nearest one left.
  static setScope(data, stateRepository, scope) {
    const root = FolderTree.build(data.files, scope, data.sourceRoot)
    const { selected, zoom } = stateRepository.get()
    stateRepository.update({
      scope,
      selected: Toolbar.findNearest(root, selected),
      zoom: Toolbar.findNearest(root, zoom, true),
    })
  }

  static findNearest(root, path, folderOnly = false) {
    const node = FolderTree.find(root, path)
    if (node && (!folderOnly || FolderTree.isFolder(node))) return path
    return path === root.path
      ? root.path
      : Toolbar.findNearest(root, path.split('/').slice(0, -1).join('/'), folderOnly)
  }

  static createLegend(data, state) {
    const swatch = (kind, label) => [Dom.create('span', { class: `swatch ${kind}` }), label]
    const colour = [
      Toolbar.describeCategory(data, 'Colour', state.colourBy),
      Dom.create('span', {}, [
        ...swatch('none', 'below'),
        ...swatch('moderate', 'moderate'),
        ...swatch('high', 'high'),
      ]),
    ]
    const hatchSwatches = [...swatch('sparse', 'moderate'), ...swatch('dense', 'high')]
    const hatch = state.hatchBy
      ? [
          Toolbar.describeCategory(data, 'Hatch', state.hatchBy),
          Dom.create('span', {}, hatchSwatches),
        ]
      : []
    return [...colour, ...hatch, ...Toolbar.describeScope(state.scope)]
  }

  // In Test files every coverage cell reads not in scope, which needs saying.
  static describeScope(scope) {
    if (scope !== 'test') return []
    return [Dom.create('span', { text: 'Coverage does not cover test files: tests produce it.' })]
  }

  static describeCategory(data, role, id) {
    const category = data.categories.find((entry) => entry.id === id)
    return Dom.create('span', {}, [`${role}: ${category.label}. ${category.legend}`])
  }
}
