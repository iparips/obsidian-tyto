---
created: 2026-12-10
updated: 2026-12-10
---

# Treemap View

The HTML view as pictured: a flat treemap of packages, in the style of Disk Inventory X, with each package's files as cells inside its box and a choice of overlays on the files. It is a 2D squarified treemap, so it needs no 3D engine and no Java.

## Layout

- Each package is a box, laid out side by side at one level. A package is a folder under src holding code, so engine/turn and engine/model are two boxes, each labelled with its path.
- Inside a package box, each file is a cell. Tests folders are left out, or shown as a toggle.
- Disk Inventory X nests folders inside folders and shades each cell as a cushion, so the nesting reads without borders. Cushion shading is a published technique, van Wijk and van de Wetering's cushion treemaps (1999), and can be drawn on a canvas. A flat view needs only a border per package, so cushions are a polish, not a need.
- A nested mode, folder inside folder, is the same layout run over the tree instead of the flat list. It can follow as a toggle.

## Sizing a package box

| Size by       | Box area                                   | Cell area           | Note                                                                |
| ------------- | ------------------------------------------ | ------------------- | ------------------------------------------------------------------- |
| File count    | number of non-test files                   | equal cells         | shows the 10-file package limit at a glance                         |
| Lines of code | total rloc of the package's files          | each file's rloc    | the Disk Inventory X default: area is weight                        |
| Churn         | commits touching the package in the window | each file's commits | a file with no commits in the window has no area; give it a minimum |

The window for churn is the same picker as the report's: week, month, quarter, year, since start.

## Overlays on a file

Colour carries one overlay at a time, picked from a list. A second overlay goes on a separate channel, so two never compete for the same colour.

| Overlay              | Colour scale                                    | Source                                                              |
| -------------------- | ----------------------------------------------- | ------------------------------------------------------------------- |
| Size                 | rloc against the 120-line limit                 | CodeCharta unifiedparser, or the ESLint config                      |
| Complexity           | worst function's cyclomatic or cognitive score  | fallow health                                                       |
| Change risk          | worst function's CRAP score                     | fallow health with Vitest coverage                                  |
| Coverage             | line or branch coverage                         | Vitest                                                              |
| Guideline compliance | count of size, block and naming flags           | ESLint report config, model judge                                   |
| Bugs                 | bug-fix commits touching the file in the window | git history; see [13-bugs-and-security.md](13-bugs-and-security.md) |
| Security             | security candidates in the file                 | see [13-bugs-and-security.md](13-bugs-and-security.md)              |

- The second channel is a corner marker or a hatched border: on where a file has any security candidate or any judged smell, off otherwise. These are yes-or-no facts that would wash out on a colour scale.
- A diverging scale centred on the limit suits the size and complexity overlays: under the limit shades one way, over it the other, so a break shows without reading numbers.
- A judged finding is drawn the same as a deterministic one, but the side panel marks it judged.

## Interaction

- Hover a cell: the file's path and every metric.
- Click a cell: a side panel listing the file's findings and its functions, worst first, each with its line.
- Click a package label: zoom into that package, with a breadcrumb back.
- The size picker, overlay picker and churn window sit above the map and change it without a reload.

## Drawing library

| Library      | Licence    | Version, last update | Fit                                                                               |
| ------------ | ---------- | -------------------- | --------------------------------------------------------------------------------- |
| d3-hierarchy | ISC        | 3.1.3, 2026-11-03    | layout only: squarified treemap, drawn by the tool on SVG or canvas; full control |
| ECharts      | Apache-2.0 | 6.1.0, 2026-05-19    | treemap with zoom, breadcrumb and tooltips built in; less control over cell marks |
| Plotly       | MIT        | 4.3.1, 2026-11-27    | treemap with drill-down; heavy, and styling cell markers is awkward               |

d3-hierarchy fits best: the corner markers and the diverging scale are custom drawing whichever library is used, and it keeps the page small. Bundle it with the data into one HTML file, which bun build can do.

## Open questions

1. Flat view only, or nested as a toggle from the start?
2. Is package size by file count, rloc and churn enough, or is complexity also wanted as an area?
3. Which overlay opens by default?
4. Cushion shading, or plain cells with borders?
