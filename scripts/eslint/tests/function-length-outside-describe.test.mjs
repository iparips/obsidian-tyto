import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'
import { FunctionLengthOutsideDescribe } from '../function-length-outside-describe.mjs'

RuleTester.describe = describe
RuleTester.it = it

const OPTIONS = [{ max: 2 }]
const longBody = 'const a = 1\n  const b = 2\n  const c = 3'
const tooLong = [{ messageId: 'exceed' }]

new RuleTester().run('function-length-outside-describe', FunctionLengthOutsideDescribe.rule, {
  valid: [
    { code: `describe('x', () => {\n  ${longBody}\n})`, options: OPTIONS },
    { code: `describe.skip('x', () => {\n  ${longBody}\n})`, options: OPTIONS },
    { code: `describe.each([1])('x %s', () => {\n  ${longBody}\n})`, options: OPTIONS },
  ],
  invalid: [
    { code: `it('x', () => {\n  ${longBody}\n})`, options: OPTIONS, errors: tooLong },
    { code: `beforeEach(() => {\n  ${longBody}\n})`, options: OPTIONS, errors: tooLong },
    { code: `const build = () => {\n  ${longBody}\n}`, options: OPTIONS, errors: tooLong },
  ],
})
