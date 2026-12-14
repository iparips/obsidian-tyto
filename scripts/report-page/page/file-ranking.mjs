import { Band } from '../band.mjs'
import { FolderTree } from './folder-tree.mjs'

// A folder's files worst first for one category, each with the figures that set its colour.
// RankedFile: { file, cell, figures: [{ text, band }] }. A figure's band is the one it alone
// gives the file, when that equals the file's band; otherwise 'none', drawn plain.
export class FileRanking {
  static rank(files, category, window) {
    return files
      .map((file) => FileRanking.buildEntry(file, category, window))
      .filter((entry) => FileRanking.isWorthListing(entry, category, window))
      .sort((a, b) => FileRanking.compare(a, b, category))
  }

  static buildEntry(file, category, window) {
    const cell = FolderTree.getFileCell(file, category, window)
    return { file, cell, figures: FileRanking.buildFigures(file, cell, category) }
  }

  // Leaves out a file with a grey band, no findings and no commits.
  static isWorthListing({ file, cell }, category, window) {
    const hasCommits = category.id === 'changes' && cell.value > 0
    const hasFindings = FolderTree.listFindings(file, category, window).length > 0
    return cell.band !== 'none' || hasFindings || hasCommits
  }

  static compare(a, b, category) {
    const crapOf = (entry) => (category.id === 'complexity' ? (entry.file.crap?.max ?? 0) : 0)
    return (
      Band.compareWorstFirst(a.cell.band, b.cell.band) ||
      b.cell.value - a.cell.value ||
      crapOf(b) - crapOf(a) ||
      a.file.path.localeCompare(b.file.path)
    )
  }

  static buildFigures(file, cell, category) {
    if (category.id === 'complexity') return FileRanking.buildComplexityFigures(file, cell)
    const figure = (text) => ({ text, band: cell.band })
    if (category.id === 'hotspots') return [figure(`score ${cell.value}`)]
    if (category.id === 'changes') return [figure(`${cell.value} commits in the window`)]
    return [figure(FileRanking.describeFindingCount(cell.value))]
  }

  static buildComplexityFigures(file, cell) {
    const figure = (text, aloneBand) => ({
      text,
      band: aloneBand === cell.band ? cell.band : 'none',
    })
    const count = figure(
      FileRanking.describeFindingCount(cell.value),
      Band.ofComplexity(cell.value, null),
    )
    if (!file.crap) return [count]
    return [count, figure(`highest CRAP ${file.crap.max}`, Band.ofComplexity(0, file.crap.max))]
  }

  static describeFindingCount(count) {
    return count === 1 ? '1 finding' : `${count} findings`
  }
}
