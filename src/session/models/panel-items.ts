import { PanelEntry, PanelItem } from './panel-state'

export class PanelItems {
  static entriesOf(item: PanelItem): PanelEntry[] {
    return item.kind === 'turn' ? item.entries : [item]
  }

  static mapAll(items: PanelItem[], changeFn: (entry: PanelEntry) => PanelEntry): PanelItem[] {
    return items.map((item) => PanelItems.mapped(item, changeFn))
  }

  private static mapped(item: PanelItem, changeFn: (entry: PanelEntry) => PanelEntry): PanelItem {
    if (item.kind !== 'turn') return changeFn(item)
    return { ...item, entries: item.entries.map(changeFn) }
  }
}
