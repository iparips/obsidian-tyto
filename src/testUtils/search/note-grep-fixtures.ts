import { NoteGrep } from '../../search/grep/note-grep'
import { GrepRequest } from '../../search/grep/grep-request'
import { GrepNarrowing } from '../../search/grep/grep-narrowing'
import { GrepHits } from '../../search/grep/grep-hits'
import { ResultOrder } from '../../search/models/result-order'
import { Attempt } from '../../shared/models/outcome'
import { FakeVault } from '../obsidian/fake-vault'

export const QUOTE = 'Quotes/roofing.md'
export const JOURNAL = '1 - Journal/Weekly/Week-35/04-09-Fri.md'

export const valueOf = (outcome: Attempt<GrepHits>): GrepHits => {
  if (outcome.hasFailed()) throw new Error(outcome.message)
  return outcome.value
}

// Two notes that match roofing, at different modified times, and one that does not.
export const aGrepVault = (): FakeVault =>
  new FakeVault()
    .withNote(QUOTE, 'the roofing quote came to 12k', 100)
    .withNote(JOURNAL, 'called the roofing people, then the roofing supplier', 200)
    .withNote('Lists/shopping.md', 'milk and bread', 300)

export const findIn = (vault: FakeVault, request: GrepRequest, sort?: string, order?: string) =>
  new NoteGrep(vault.asVault()).find(request, ResultOrder.of(sort, order))

export const aRequest = (
  pattern: string,
  pathPattern: string | null = null,
  paths: readonly string[] = [],
  pathsOnly = false,
) => new GrepRequest(pattern, new GrepNarrowing(pathPattern, paths, null), pathsOnly)
