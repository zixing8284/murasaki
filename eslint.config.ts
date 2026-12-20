import antfu from '@antfu/eslint-config'
import { playgroundGuardrails } from './eslint-rules/playground-guardrails.ts'

export default antfu({
  type: 'lib',
  react: true,
  ignores: [
    'node_modules/',
    '**/node_modules/',
    '**/dist/',
    '**/.next/',
    '**/next-env.d.ts',
    '**/public/',
    '*.css',
    '.github/',
    '**/*.md',
    '**/*.mdx',
  ],
}, {
  // Next.js App Router files legitimately co-export `metadata`, `viewport`, etc.
  files: ['packages/docs/app/**/*.{ts,tsx}'],
  rules: {
    'react-refresh/only-export-components': 'off',
  },
}, {
  files: ['eslint-rules/tests/**/*.ts'],
  rules: {
    'test/no-import-node-test': 'off',
  },
}, ...playgroundGuardrails())
