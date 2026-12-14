import { Dom } from './dom.mjs'
import { FolderTree } from './folder-tree.mjs'

// The controls along the top, and the legend under them stating both categories' levels.
export class Toolbar {
  static mount(element, data, stateRepository) {
    element.append(
      Dom.create('span', { class: 'brand', text: 'Code health' }),
      ...Toolbar.createChoices(data, stateRepository),
      Toolbar.createTestToggle(data, stateRepository),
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
    const [colour, hatch, window] = element.querySelectorAll('select')
    colour.value = state.colourBy
    hatch.value = state.hatchBy ?? ''
    window.value = state.window
    element.querySelector('input[type="checkbox"]').checked = state.excludeTests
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

  static createTestToggle(data, stateRepository) {
    const checkbox = Dom.create('input', {
      type: 'checkbox',
      checked: '',
      onchange: (event) => Toolbar.setExcludeTests(data, stateRepository, event.target.checked),
    })
    return Dom.create('label', {}, [checkbox, ' Exclude test files'])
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
      `Generated ${data.generatedOn}`,
      ...(parts.length
        ? [Dom.create('span', { class: 'not-run', text: ` · Did not run: ${parts.join(', ')}` })]
        : []),
    ])
  }

  // A test file or folder that drops out moves the selection and zoom up to the nearest one left.
  static setExcludeTests(data, stateRepository, excludeTests) {
    const root = FolderTree.build(data.files, excludeTests)
    const { selected, zoom } = stateRepository.get()
    stateRepository.update({
      excludeTests,
      selected: Toolbar.findNearest(root, selected),
      zoom: Toolbar.findNearest(root, zoom, true),
    })
  }

  static findNearest(root, path, folderOnly = false) {
    const node = FolderTree.find(root, path)
    if (node && (!folderOnly || FolderTree.isFolder(node))) return path
    return path === 'src'
      ? 'src'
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
    if (!state.hatchBy) return colour
    const hatchSwatches = [...swatch('sparse', 'moderate'), ...swatch('dense', 'high')]
    return [
      ...colour,
      Toolbar.describeCategory(data, 'Hatch', state.hatchBy),
      Dom.create('span', {}, hatchSwatches),
    ]
  }

  static describeCategory(data, role, id) {
    const category = data.categories.find((entry) => entry.id === id)
    return Dom.create('span', {}, [`${role}: ${category.label}. ${category.legend}`])
  }
}
