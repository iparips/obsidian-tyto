import { Vault } from 'obsidian'
import { VaultFiles } from '../shared'
import { AgentsMdFile } from './agents-md-file'
import { AgentsMdChain } from './agents-md-chain'
import { AncestorFolders } from './ancestor-folders'
import { AgentsMdChainFactory } from './agents-md-chain-factory'

const AGENTS_MD = 'AGENTS.md'
const CLAUDE_MD = 'CLAUDE.md'

// Any root-level path resolves the root chain, since only its folder is read.
const ROOT_NOTE = 'note.md'

// An absent, unreadable or blank file is an empty result rather than a failure,
// so a vault with neither name behaves exactly as one built before them (FR11).
export class AgentsMdRepository {
  // Keyed by folder, since every note in a folder shares a chain. Never
  // invalidated: editing an instruction file mid-session keeps the stale chain.
  private readonly chains = new Map<string, AgentsMdChain>()

  constructor(private vault: Vault) {}

  // The vault root alone, for a session bound to no note. A note at the root
  // has no folder above it, so the walk reads the root and stops; the name is
  // never read, only the folder it sits in.
  async resolveVaultWide(): Promise<AgentsMdChain> {
    return this.resolveFor(ROOT_NOTE)
  }

  async resolveFor(notePath: string): Promise<AgentsMdChain> {
    const folder = AgentsMdRepository.folderOf(notePath)
    const cached = this.chains.get(folder)
    if (cached) return cached
    const chain = await this.walk(notePath)
    this.chains.set(folder, chain)
    return chain
  }

  private async walk(notePath: string): Promise<AgentsMdChain> {
    const folders = AncestorFolders.of(notePath)
    const found = await Promise.all(folders.map((folder) => this.readFolder(folder)))
    return AgentsMdChainFactory.apply(found.filter((file): file is AgentsMdFile => file !== null))
  }

  // One file per folder: an AGENTS.md that reads at all suppresses the
  // CLAUDE.md, so a symlinked pair never duplicates instructions (FR2).
  private async readFolder(folder: string): Promise<AgentsMdFile | null> {
    const agents = await this.readFile(folder, AGENTS_MD)
    if (agents !== null) return AgentsMdRepository.fileOf(folder, AGENTS_MD, agents)
    const claude = await this.readFile(folder, CLAUDE_MD)
    return claude === null ? null : AgentsMdRepository.fileOf(folder, CLAUDE_MD, claude)
  }

  // Blank contents drop the file rather than emitting a labelled empty block,
  // which would cost tokens and give the model nothing to read (FR12).
  private static fileOf(folder: string, fileName: string, contents: string): AgentsMdFile | null {
    return contents.trim() ? new AgentsMdFile(folder, fileName, contents) : null
  }

  private static pathOf(folder: string, fileName: string): string {
    return folder === '' ? fileName : `${folder}/${fileName}`
  }

  private readFile(folder: string, fileName: string): Promise<string | null> {
    return VaultFiles.readCached(this.vault, AgentsMdRepository.pathOf(folder, fileName))
  }

  private static folderOf(notePath: string): string {
    const cut = notePath.lastIndexOf('/')
    return cut === -1 ? '' : notePath.slice(0, cut)
  }
}
