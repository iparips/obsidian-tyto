---
created: 2026-12-15
updated: 2026-12-15
---

# Panel Behaviour

The details panel only. The scope setting's effects, including CRAP leaving files outside coverage, are in [04-scope-setting.md](04-scope-setting.md).

## Behaviour Change

| Concern                   | Today                                               | New                                                                                      |
| ------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Folder's file order       | Path order                                          | Band, then the cell's figure, highest first, then highest CRAP for complexity, then path |
| Files listed              | Files with findings, or commits for Changes         | Files with a band above grey, findings, or commits                                       |
| File entry heading        | The path alone                                      | The path, then the figures that feed its colour, such as 0 findings, highest CRAP 12.7   |
| CRAP-only coloured file   | Missing: the panel says Nothing found               | Listed, its highest CRAP tinted                                                          |
| File's finding order      | Groups in the order the tool emitted them           | Groups worst first per D8, findings within a group by how far past the limit, then line  |
| Category heading colour   | Plain                                               | The worst band among the files listed beneath it, per D9                                 |
| File heading colour       | Plain                                               | The file's own band                                                                      |
| Figure colour             | Plain                                               | Tinted where the figure alone gives the file's band; plain otherwise                     |
| Finding group colour      | Plain                                               | The band that group alone sets in the file, per D8                                       |
| Coverage and Size heading | Plain                                               | Plain, unchanged                                                                         |

## Sequence

```mermaid
sequenceDiagram
    participant State as PageStateRepository [Report Page]
    participant Pane as DetailsPane [Report Page]
    participant Tree as FolderTree [Report Page]
    participant Files as FileRanking [Report Page, new]
    participant Findings as ViolationRanking [Report Page, new]
    participant Band as Band [Report Page]

    State->>Pane: draw
    Pane->>Tree: build
    Tree-->>Pane: node
    alt "Today"
        loop "each chosen category"
            Pane->>Tree: listFiles
            Tree-->>Pane: files in path order
            Note over Pane: files with no findings are skipped, so a CRAP-only file is missing
        end
    else "New"
        loop "each chosen category"
            Pane->>Tree: listFiles
            Tree-->>Pane: files
            Pane->>Files: rank
            Files->>Band: ofComplexity
            Band-->>Files: band CRAP alone gives
            Files-->>Pane: RankedFile list, worst first
            Note over Pane: category heading takes the first entry's band, or none
            loop "each RankedFile"
                Pane->>Findings: rank
                Findings->>Band: ofValue or ofSecurity
                Band-->>Findings: group band
                Findings-->>Pane: RankedFinding list
            end
        end
    end
```

Arrows: uses-relationship (client to supplier).
