import { PanelEntry, PanelItem } from './panel-state'

export class PanelItems {
  static entriesOf(item: PanelItem): PanelEntry[] {
    return item.kind === 'turn' ? item.entries : [item]
  }

  static mapAll(items: PanelItem[], change: (entry: PanelEntry) => PanelEntry): PanelItem[] {
    return items.map((item) => PanelItems.mapped(item, change))
  }

  private static mapped(item: PanelItem, change: (entry: PanelEntry) => PanelEntry): PanelItem {
    if (item.kind !== 'turn') return change(item)
    return { ...item, entries: item.entries.map(change) }
  }
}
