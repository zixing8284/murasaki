import { describe, it } from 'node:test'
import { RuleTester } from 'eslint'
import layerBoundaries from '../layer-boundaries.ts'
import noComments from '../no-comments.ts'

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    parserOptions: {
      ecmaFeatures: { jsx: true },
    },
  },
})

tester.run('no-comments', noComments, {
  valid: [
    'const a = 1',
    '#!/usr/bin/env node\nconst a = 1',
    '// @ts-expect-error intentional\nconst a = 1',
    '/// <reference types="vite/client" />\nconst a = 1',
    'const a = /* @__PURE__ */ create()',
    'const load = () => import(/* @vite-ignore */ path)',
  ],
  invalid: [
    {
      code: '// explains\nconst a = 1\n',
      output: 'const a = 1\n',
      errors: [
        { messageId: 'explanatory' },
      ],
    },
    {
      code: 'const a = 1 // why\n',
      output: 'const a = 1\n',
      errors: [
        { messageId: 'explanatory' },
      ],
    },
    {
      code: '/**\n * doc\n */\nexport const a = 1\n',
      output: 'export const a = 1\n',
      errors: [
        { messageId: 'explanatory' },
      ],
    },
    {
      code: 'const a = <div>{/* note */}</div>',
      output: 'const a = <div></div>',
      errors: [
        { messageId: 'explanatory' },
      ],
    },
    {
      code: '// eslint-disable-next-line no-console\nconsole.log(1)\n',
      output: null,
      errors: [
        { messageId: 'disableDirective' },
      ],
    },
  ],
})

const layerOptions = [
  {
    root: '/repo/src',
    allow: {
      lib: [],
      contexts: ['lib'],
      hooks: ['lib'],
      shell: ['lib', 'contexts', 'hooks'],
      directory: [
        'lib',
        'contexts',
        'hooks',
        'shell/window',
      ],
    },
    exceptions: {
      'contexts/process/directory.ts': ['directory'],
    },
    isolate: 'directory',
  },
]

tester.run('layer-boundaries', layerBoundaries, {
  valid: [
    { code: 'import a from "../lib/a"', filename: '/repo/src/shell/s.ts', options: layerOptions },
    { code: 'import a from "./b"', filename: '/repo/src/shell/s.ts', options: layerOptions },
    { code: 'import a from "../../shared/dialog"', filename: '/repo/src/directory/apps/x/a.ts', options: layerOptions },
    { code: 'import a from "../../../shell/window/modal"', filename: '/repo/src/directory/apps/x/a.ts', options: layerOptions },
    { code: 'const a = () => import("../../directory/apps/x")', filename: '/repo/src/contexts/process/directory.ts', options: layerOptions },
    { code: 'import a from "react"', filename: '/repo/src/lib/a.ts', options: layerOptions },
  ],
  invalid: [
    {
      code: 'import a from "../shell/s"',
      filename: '/repo/src/lib/a.ts',
      options: layerOptions,
      errors: [
        { messageId: 'crossLayer' },
      ],
    },
    {
      code: 'export { a } from "../contexts/c"',
      filename: '/repo/src/hooks/h.ts',
      options: layerOptions,
      errors: [
        { messageId: 'crossLayer' },
      ],
    },
    {
      code: 'import a from "../../../shell/startup/s"',
      filename: '/repo/src/directory/apps/x/a.ts',
      options: layerOptions,
      errors: [
        { messageId: 'crossLayer' },
      ],
    },
    {
      code: 'import a from "../y/b"',
      filename: '/repo/src/directory/apps/x/a.ts',
      options: layerOptions,
      errors: [
        { messageId: 'crossApp' },
      ],
    },
    {
      code: 'const a = () => import("../directory/apps/x")',
      filename: '/repo/src/contexts/other.ts',
      options: layerOptions,
      errors: [
        { messageId: 'crossLayer' },
      ],
    },
  ],
})
