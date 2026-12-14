export interface FileStats {
  mtime: number
}

export interface TAbstractFile {
  path: string
}

export interface TFile extends TAbstractFile {
  basename: string
  stat: FileStats
}

// A class rather than an interface, because SkillRepository narrows a folder's
// children with instanceof.
export class TFolder implements TAbstractFile {
  constructor(
    public path: string,
    public children: TAbstractFile[] = [],
  ) {}
}

// Obsidian's collapses duplicate and trailing slashes and strips a leading one.
export function normalizePath(path: string): string {
  return path.replace(/\/+/g, '/').replace(/^\/+|\/+$/g, '')
}
