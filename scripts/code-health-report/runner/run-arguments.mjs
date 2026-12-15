const ARGUMENTS = 'the arguments are --doctor and --base <revision>'

// The bin's arguments, each problem a line to print before the config loads.
export class RunArguments {
  // { doctor: boolean, baseRevision: string | null, problems: string[] }
  static parse(argv) {
    return RunArguments.readFrom(argv, 0, { doctor: false, baseRevision: null, problems: [] })
  }

  static readFrom(argv, index, parsed) {
    if (index >= argv.length) return parsed
    const [next, consumed] = RunArguments.readOne(argv, index, parsed)
    return RunArguments.readFrom(argv, index + consumed, next)
  }

  // [the arguments read so far, how many of argv this one took]
  static readOne(argv, index, parsed) {
    const arg = argv[index]
    if (arg === '--doctor') return [{ ...parsed, doctor: true }, 1]
    if (arg.startsWith('--base=')) return [RunArguments.takeBase(parsed, arg.slice(7)), 1]
    if (arg !== '--base')
      return [RunArguments.addProblem(parsed, `unknown argument ${arg}; ${ARGUMENTS}`), 1]
    const value = argv[index + 1] ?? ''
    const isRevision = RunArguments.isRevision(value)
    return [RunArguments.takeBase(parsed, isRevision ? value : ''), isRevision ? 2 : 1]
  }

  static takeBase(parsed, revision) {
    if (!RunArguments.isRevision(revision))
      return RunArguments.addProblem(parsed, '--base needs a revision, such as --base origin/main')
    if (parsed.baseRevision !== null)
      return RunArguments.addProblem(parsed, '--base is given twice')
    return { ...parsed, baseRevision: revision }
  }

  // A leading dash would reach git as an option.
  static isRevision(value) {
    return value !== '' && !value.startsWith('-')
  }

  static addProblem(parsed, problem) {
    return { ...parsed, problems: [...parsed.problems, problem] }
  }
}
