import { DetailsPane } from './details-pane.mjs'
import { MapPane } from './map-pane.mjs'
import { PageStateRepository } from './page-state-repository.mjs'
import { PaneDividers } from './pane-dividers.mjs'
import { Toolbar } from './toolbar.mjs'
import { TreePane } from './tree-pane.mjs'
import { UrlState } from './url-state.mjs'

const data = JSON.parse(document.getElementById('report-data').textContent)
const stateRepository = new PageStateRepository({
  colourBy: 'complexity',
  hatchBy: null,
  window: 'month',
  scope: 'source',
  selected: data.sourceRoot,
  zoom: data.sourceRoot,
  sortByValue: false,
  expanded: new Set([data.sourceRoot]),
})
UrlState.mount(data, stateRepository)
const panes = [
  ['toolbar', Toolbar],
  ['tree', TreePane],
  ['map', MapPane],
  ['details', DetailsPane],
  ['panes', PaneDividers],
]
panes.forEach(([id, pane]) => pane.mount(document.getElementById(id), data, stateRepository))
