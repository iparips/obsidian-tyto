import { createHash } from 'node:crypto'

export const JUDGE_INSTRUCTIONS = `You judge one file of a code change against the rubric below, the code-generation skill.

- Report a breach only on a line the change added or changed, as the prompt lists them. In an added file, every line counts.
- Leave out the rules under Checked elsewhere: a linter checks them. Leave out rules about how many files a folder holds: you see one file.
- Each rubric file opens with === and its path in the skill folder. A link in the rubric to that path refers to that file.
- Name each finding's rule by one of the rubric's headings, exactly as the schema lists them.
- Give the line, a one-sentence reason a reader can check against the code, and your confidence.
- Judge a test file at the rubric's limits for tests.
- Report a breach, not a preference. An empty list is the right answer for a file that keeps the rules.`

// What the judge sends: the system prompt every call shares, and each file's prompt on stdin.
export class JudgePrompt {
  static buildSystemPrompt(rubricFiles, skipRules) {
    const skipped = skipRules.length
      ? ['## Checked elsewhere', '', ...skipRules.map((rule) => `- ${rule}`), '']
      : []
    const rubric = rubricFiles.flatMap(({ path, text }) => [`=== ${path}`, '', text.trimEnd(), ''])
    return [JUDGE_INSTRUCTIONS, '', ...skipped, '## Rubric', '', ...rubric].join('\n')
  }

  // file is a changed file; an added one has every line changed and no change section.
  static buildFilePrompt(file, text, isTest) {
    const isAdded = file.status === 'added'
    const change = isAdded ? [] : ['', 'The change against the merge base:', file.diff.trimEnd()]
    return [
      `Path: ${file.path}`,
      `Kind: ${isTest ? 'test' : 'source'} file, ${file.status}`,
      `Changed lines: ${isAdded ? 'every line' : JudgePrompt.describeRanges(file.changedLines)}`,
      '',
      'The file, each line numbered:',
      JudgePrompt.numberLines(text),
      ...change,
      '',
    ].join('\n')
  }

  static numberLines(text) {
    const lines = JudgePrompt.splitLines(text)
    const width = String(lines.length).length
    return lines.map((line, index) => `${String(index + 1).padStart(width)}  ${line}`).join('\n')
  }

  // A final newline ends the last line rather than starting another.
  static splitLines(text) {
    return text.replace(/\n$/, '').split('\n')
  }

  // Consecutive lines collapse into ranges: 12-18, 40.
  static describeRanges(lines) {
    const ranges = lines.reduce((found, line) => {
      const last = found.at(-1)
      if (last && last[1] === line - 1) return [...found.slice(0, -1), [last[0], line]]
      return [...found, [line, line]]
    }, [])
    return ranges.map(([from, to]) => (from === to ? `${from}` : `${from}-${to}`)).join(', ')
  }

  static buildSchema(rules) {
    const finding = {
      type: 'object',
      additionalProperties: false,
      required: ['line', 'rule', 'reason', 'confidence'],
      properties: {
        line: { type: 'integer', minimum: 1 },
        rule: { enum: rules },
        reason: { type: 'string' },
        confidence: { enum: ['high', 'medium', 'low'] },
      },
    }
    return {
      type: 'object',
      additionalProperties: false,
      required: ['findings'],
      properties: { findings: { type: 'array', items: finding } },
    }
  }

  static hashSystemPrompt(systemPrompt) {
    return createHash('sha256').update(systemPrompt).digest('hex').slice(0, 12)
  }
}
