import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const RUBRIC_DIR_VARIABLE = 'CODE_HEALTH_RUBRIC_DIR'

// The code-generation skill the judge reads, from the folder a variable names, since its path is one machine's.
export class Rubric {
  // { dir, files: [{ path, text }] }, SKILL.md first, then references by name. Throws naming the variable.
  static read(env) {
    const dir = env[RUBRIC_DIR_VARIABLE]
    if (!dir)
      throw new Error(
        `${RUBRIC_DIR_VARIABLE} is not set; point it at the code-generation skill's folder`,
      )
    if (!existsSync(join(dir, 'SKILL.md')))
      throw new Error(`${RUBRIC_DIR_VARIABLE} ${dir} holds no SKILL.md`)
    const paths = ['SKILL.md', ...Rubric.listReferences(dir)]
    return {
      dir,
      files: paths.map((path) => ({ path, text: readFileSync(join(dir, path), 'utf8') })),
    }
  }

  static listReferences(dir) {
    const folder = join(dir, 'references')
    if (!existsSync(folder)) return []
    return readdirSync(folder)
      .filter((name) => name.endsWith('.md'))
      .sort()
      .map((name) => `references/${name}`)
  }

  // Every ## and ### heading, as '<# title>: <heading>', once each.
  static listRules(files) {
    return [...new Set(files.flatMap((file) => Rubric.listFileRules(file.text)))]
  }

  static listFileRules(text) {
    const headings = Rubric.findHeadings(text)
    const title = headings.find((heading) => heading.level === 1)?.text ?? ''
    return headings
      .filter((heading) => heading.level > 1)
      .map((heading) => `${title}: ${heading.text}`)
  }

  static findHeadings(text) {
    return text.split('\n').reduce(Rubric.readLine, { inFence: false, headings: [] }).headings
  }

  // A fence's opening and closing lines toggle inFence; a # line inside one is code, not a heading.
  static readLine({ inFence, headings }, line) {
    if (/^\s*(```|~~~)/.test(line)) return { inFence: !inFence, headings }
    const match = inFence ? null : line.match(/^(#{1,3}) (.+)$/)
    if (!match) return { inFence, headings }
    return { inFence, headings: [...headings, { level: match[1].length, text: match[2].trim() }] }
  }
}
