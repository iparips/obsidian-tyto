import { Dom } from './dom.mjs'
import { FolderTree } from './folder-tree.mjs'

// The selected node's size, under the report scope. Lines of code are non-blank lines, the
// measure that sizes the map's boxes.
export class SizeSection {
  static create(node) {
    const items = FolderTree.isFolder(node)
      ? SizeSection.describeFolder(node)
      : [`${node.lines} lines of code`]
    return [
      Dom.create('h2', { text: 'Size' }),
      Dom.create(
        'ul',
        {},
        items.map((text) => Dom.create('li', { text })),
      ),
    ]
  }

  static describeFolder(folder) {
    const files = FolderTree.listFiles(folder)
    const folders = FolderTree.listFolders(folder).length - 1
    const lines = files.reduce((sum, file) => sum + file.lines, 0)
    return [
      `Immediate children: ${SizeSection.count(folder.folders.length, 'folder', 'folders')}, ${SizeSection.count(folder.files.length, 'file', 'files')}`,
      `${SizeSection.count(files.length, 'file', 'files')} in ${SizeSection.count(folders, 'sub-directory', 'sub-directories')}`,
      `Total LOC: ${lines}`,
    ]
  }

  static count(n, one, many) {
    return `${n} ${n === 1 ? one : many}`
  }
}
