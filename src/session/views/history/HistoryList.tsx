import { EntryPorts, HistoryEntry } from './HistoryEntry'
import { HistoryTurn } from './HistoryTurn'
import { PendingEntry } from './PendingEntry'
import { PanelItem, Phase } from '../../models/panel-state'
import { ModelCallsSeen } from '../hooks/useModelCalls'

interface HistoryListProps {
  entries: PanelItem[]
  phase: Phase
  modelCalls: ModelCallsSeen
  ports?: EntryPorts
}

export const HistoryList = ({ entries, phase, modelCalls, ports }: HistoryListProps) => (
  <div className="tyto-history">
    {entries.map((item, index) =>
      item.kind === 'turn' ? (
        <HistoryTurn key={index} turn={item} ports={ports} />
      ) : (
        <HistoryEntry key={index} entry={item} ports={ports} />
      ),
    )}
    <PendingEntry phase={phase} modelCalls={modelCalls} />
  </div>
)
