import type { ESLint } from 'eslint'
import layerBoundaries from './layer-boundaries.ts'
import noComments from './no-comments.ts'

const plugin: ESLint.Plugin = {
  meta: { name: 'murasaki' },
  rules: {
    'layer-boundaries': layerBoundaries,
    'no-comments': noComments,
  },
}

export default plugin
