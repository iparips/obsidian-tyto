const NOT_RUN = { state: 'notRun' }
const NOT_IN_SCOPE = { state: 'notInScope' }

// The report scope's three choices, as filters on a FileEntry.
export const SCOPES = {
  source: (file) => !file.isTest,
  test: (file) => file.isTest,
  all: () => true,
}

// The source root's folders and files, rebuilt when the report scope changes, so every sum and the map's
// layout see the same files. A file's size is its lines, minimum 1, so an empty file still shows.
export class FolderTree {
  static build(files, scope, sourceRoot) {
    return FolderTree.buildFolder(sourceRoot, files.filter(SCOPES[scope]))
  }

  static buildFolder(path, files) {
    const prefix = `${path}/`
    const isDirect = (file) => !file.path.slice(prefix.length).includes('/')
    const names = [
      ...new Set(
        files.filter((f) => !isDirect(f)).map((f) => f.path.slice(prefix.length).split('/')[0]),
      ),
    ]
    const folders = names.map((name) =>
      FolderTree.buildFolder(
        `${prefix}${name}`,
        files.filter((file) => file.path.startsWith(`${prefix}${name}/`)),
      ),
    )
    const direct = files.filter(isDirect)
    const size = [...folders, ...direct].reduce((sum, node) => sum + FolderTree.getSize(node), 0)
    return { path, name: path.split('/').pop(), size, folders, files: direct }
  }

  static getSize(node) {
    return FolderTree.isFolder(node) ? node.size : Math.max(1, node.lines)
  }

  static isFolder(node) {
    return 'folders' in node
  }

  // A folder's band is none, since the map colours files and frames folders.
  static getCell(node, category, window) {
    if (!FolderTree.isFolder(node)) return FolderTree.getFileCell(node, category, window)
    const cells = FolderTree.listFiles(node).map((file) =>
      FolderTree.getFileCell(file, category, window),
    )
    if (cells.some((cell) => cell.state === 'notRun')) return NOT_RUN
    const values = cells.filter((cell) => cell.state === undefined).map((cell) => cell.value)
    if (values.length === 0) return NOT_IN_SCOPE
    const value =
      category.folder === 'highest' ? Math.max(...values) : values.reduce((a, b) => a + b, 0)
    return { value, band: 'none' }
  }

  static getFileCell(file, category, window) {
    const cell = file.cells[category.id]
    return category.windowed ? cell[window] : cell
  }

  static listFindings(file, category, window) {
    const findings = file.findings[category.id]
    return (category.windowed ? findings?.[window] : findings) ?? []
  }

  static listFiles(node) {
    if (!FolderTree.isFolder(node)) return [node]
    return [...node.files, ...node.folders.flatMap((folder) => FolderTree.listFiles(folder))]
  }

  // The folder itself first, then every folder beneath it.
  static listFolders(folder) {
    return [folder, ...folder.folders.flatMap((child) => FolderTree.listFolders(child))]
  }

  static find(root, path) {
    if (root.path === path) return root
    const file = root.files.find((entry) => entry.path === path)
    if (file) return file
    const folder = root.folders.find(
      (entry) => path.startsWith(`${entry.path}/`) || entry.path === path,
    )
    return folder ? FolderTree.find(folder, path) : null
  }
}
