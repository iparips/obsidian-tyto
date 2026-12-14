const ZERO = { value: 0, band: 'none' }

// A FileEntry as PageData writes it, with every cell 0 unless given.
export const aFileEntry = ({ path, lines = 10, isTest = false, cells = {} }) => ({
  path,
  isTest,
  lines,
  coverage: { statements: 100, branches: 100, functions: 100, lines: 100 },
  coverageHref: null,
  crap: null,
  cells: {
    complexity: ZERO,
    duplication: ZERO,
    unused: ZERO,
    security: ZERO,
    eslint: ZERO,
    hotspots: { week: ZERO },
    changes: { week: ZERO },
    ...cells,
  },
  findings: {},
})
