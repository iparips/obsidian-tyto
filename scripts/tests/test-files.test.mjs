import { describe, expect, it } from 'vitest'
import eslintReportConfig from '../../eslint.report.config.mjs'
import reportConfig from '../../report.config.mjs'
import { TEST_FILES } from '../../test-files.mjs'
import viteConfig from '../../vite.config.mts'

// Globs a config adds for another reason than marking test code.
const NON_TEST_GLOBS = ['**/*.d.ts', 'src/**/*.d.ts']

const withoutNonTestGlobs = (globs) => globs.filter((glob) => !NON_TEST_GLOBS.includes(glob))

const findTestBlock = () =>
  eslintReportConfig.find((block) => block.rules?.['tests/max-lines-per-function'] !== undefined)

const findSourceBlock = () =>
  eslintReportConfig.find((block) => block.files?.includes('src/**/*.{ts,tsx}'))

describe('TEST_FILES', () => {
  describe('vite.config.mts', () => {
    it('excludes exactly the test globs from coverage', () => {
      const exclude = withoutNonTestGlobs(viteConfig.test.coverage.exclude)

      expect(exclude).toEqual(TEST_FILES)
    })
  })

  describe('eslint.report.config.mjs', () => {
    it('holds exactly the test globs to test limits', () => {
      expect(findTestBlock().files).toEqual(TEST_FILES)
    })

    it('ignores exactly the test globs in the source block', () => {
      const ignores = withoutNonTestGlobs(findSourceBlock().ignores)

      expect(ignores).toEqual(TEST_FILES)
    })
  })

  describe('report.config.mjs', () => {
    it('names exactly the test globs as test files', () => {
      expect(reportConfig.testFiles).toEqual(TEST_FILES)
    })
  })
})
