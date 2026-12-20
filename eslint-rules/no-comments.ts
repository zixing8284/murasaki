import type { AST, Rule } from 'eslint'

const TOOLING_DIRECTIVE = /^\s*(?:@ts-expect-error\b|@vite-ignore\b|webpackIgnore\b|[#@]__PURE__|@jsxImportSource\b|\/\s*<reference\b)/
const DISABLE_DIRECTIVE = /^\s*eslint-(?:disable|enable)\b/

function lineBounds(text: string, start: number, end: number): { lineStart: number, lineEnd: number } {
  let lineStart = start
  while (lineStart > 0 && text[lineStart - 1] !== '\n')
    lineStart -= 1
  let lineEnd = end
  while (lineEnd < text.length && text[lineEnd] !== '\n')
    lineEnd += 1
  return { lineStart, lineEnd }
}

function removalRange(text: string, start: number, end: number): [number, number] {
  const { lineStart, lineEnd } = lineBounds(text, start, end)
  const aloneOnLine = /^\s*$/.test(text.slice(lineStart, start)) && /^\s*$/.test(text.slice(end, lineEnd))
  if (aloneOnLine) {
    return [
      lineStart,
      Math.min(lineEnd + 1, text.length),
    ]
  }

  let from = start
  while (from > lineStart && /[ \t]/.test(text[from - 1] ?? ''))
    from -= 1
  let to = end
  if (from === start) {
    while (to < lineEnd && /[ \t]/.test(text[to] ?? ''))
      to += 1
  }
  return [from, to]
}

const rule: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    fixable: 'whitespace',
    schema: [],
    messages: {
      explanatory: 'Comments are not allowed in product code. Make the code self-explanatory (names, structure, types), enforce the invariant with a lint rule or test, or record the decision in docs/adr. See docs/adr/0016-mechanical-guardrails.md.',
      disableDirective: 'eslint-disable is not allowed in product code. Fix the root cause the rule points at. See docs/adr/0016-mechanical-guardrails.md.',
    },
  },
  create(context) {
    const { sourceCode } = context
    const text = sourceCode.getText()

    return {
      Program() {
        for (const comment of sourceCode.getAllComments()) {
          if (String(comment.type) === 'Shebang')
            continue

          if (DISABLE_DIRECTIVE.test(comment.value)) {
            context.report({ loc: comment.loc as AST.SourceLocation, messageId: 'disableDirective' })
            continue
          }

          if (TOOLING_DIRECTIVE.test(comment.value))
            continue

          const [commentStart, commentEnd] = comment.range as [number, number]
          const host = sourceCode.getNodeByRangeIndex(commentStart)
          const parent = host && 'parent' in host
            ? host.parent
            : null
          const target: [number, number] = String(host?.type) === 'JSXEmptyExpression'
            && parent && typeof parent === 'object' && 'range' in parent && Array.isArray(parent.range)
            ? [parent.range[0], parent.range[1]]
            : [commentStart, commentEnd]

          context.report({
            loc: comment.loc as AST.SourceLocation,
            messageId: 'explanatory',
            fix: fixer => fixer.removeRange(removalRange(text, target[0], target[1])),
          })
        }
      },
    }
  },
}

export default rule
