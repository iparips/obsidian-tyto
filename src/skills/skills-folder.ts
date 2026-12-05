// The skills folder setting as a test on note paths. An empty setting contains
// nothing, as SkillRepository treats it as skills off.
export class SkillsFolder {
  private constructor(private readonly folder: string) {}

  static at(skillsPath: string): SkillsFolder {
    return new SkillsFolder(skillsPath.trim().replace(/^\/+|\/+$/g, ''))
  }

  // Whole folder segments only, so "Skills" does not contain "Skills Old/a.md"
  contains(notePath: string): boolean {
    if (!this.folder) return false
    return notePath.startsWith(`${this.folder}/`)
  }
}
