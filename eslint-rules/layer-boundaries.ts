import type { Rule } from 'eslint'
import path from 'node:path'

export interface LayerBoundariesOptions {
  root: string
  allow: Record<string, string[]>
  exceptions?: Record<string, string[]>
  isolate?: string
}

function stripExtension(relativePath: string): string {
  return relativePath.replace(/\.(?:tsx?|css|json)$/, '')
}

function layerOf(relativePath: string): string {
  const [first = '', second] = relativePath.split('/')
  return second === undefined
    ? 'root'
    : first
}

function isUnder(relativePath: string, prefix: string): boolean {
  const target = stripExtension(relativePath)
  return target === prefix || target.startsWith(`${prefix}/`)
}

function isolationScope(relativePath: string, isolated: string): string | null {
  const parts = stripExtension(relativePath).split('/')
  if (parts[0] !== isolated)
    return null
  if (parts[1] === 'shared')
    return `${isolated}/shared`
  return parts.slice(0, 3).join('/')
}

const rule: Rule.RuleModule = {
  meta: {
    type: 'problem',
    schema: [
      {
        type: 'object',
        properties: {
          root: { type: 'string' },
          allow: { type: 'object' },
          exceptions: { type: 'object' },
          isolate: { type: 'string' },
        },
        required: ['root', 'allow'],
        additionalProperties: false,
      },
    ],
    messages: {
      crossLayer: 'Layer "{{from}}" must not import "{{to}}" ({{source}}). It may import: {{allowed}}. Move shared code down to an allowed layer instead of reaching up or sideways. See docs/adr/0016-mechanical-guardrails.md.',
      crossApp: 'App "{{from}}" must not import app "{{to}}" ({{source}}). Share code through directory/shared. See docs/adr/0016-mechanical-guardrails.md.',
    },
  },
  create(context) {
    const options = context.options[0] as LayerBoundariesOptions
    const root = path.resolve(options.root)
    const filename = context.filename
    const fileRelative = path.relative(root, filename).split(path.sep).join('/')
    if (fileRelative.startsWith('..') || path.isAbsolute(fileRelative))
      return {}

    const fromLayer = layerOf(fileRelative)
    const allowed = [
      ...(options.allow[fromLayer] ?? []),
      ...(options.exceptions?.[fileRelative] ?? []),
    ]
    const fromScope = options.isolate
      ? isolationScope(fileRelative, options.isolate)
      : null

    function check(node: Rule.Node, source: unknown): void {
      if (typeof source !== 'string' || !source.startsWith('.'))
        return

      const specifier = source.split('?')[0] ?? source
      const targetRelative = path
        .relative(root, path.resolve(path.dirname(filename), specifier))
        .split(path.sep)
        .join('/')
      if (targetRelative.startsWith('..'))
        return

      if (options.isolate && fromScope) {
        const toScope = isolationScope(targetRelative, options.isolate)
        if (toScope && toScope !== fromScope && toScope !== `${options.isolate}/shared`) {
          context.report({
            node,
            messageId: 'crossApp',
            data: { from: fromScope, to: toScope, source },
          })
          return
        }
      }

      const toLayer = layerOf(targetRelative)
      if (toLayer === fromLayer || allowed.some(prefix => isUnder(targetRelative, prefix)))
        return

      context.report({
        node,
        messageId: 'crossLayer',
        data: {
          from: fromLayer,
          to: toLayer,
          source,
          allowed: allowed.join(', ') || 'nothing outside itself',
        },
      })
    }

    return {
      ImportDeclaration: node => check(node, node.source.value),
      ExportNamedDeclaration: node => check(node, node.source?.value),
      ExportAllDeclaration: node => check(node, node.source.value),
      ImportExpression: node => check(node, node.source.type === 'Literal'
        ? node.source.value
        : undefined),
    }
  },
}

export default rule
