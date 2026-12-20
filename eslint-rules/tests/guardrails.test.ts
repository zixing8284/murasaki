import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'

const repoRoot = fileURLToPath(new URL('../..', import.meta.url))
const eslint = new ESLint({ cwd: repoRoot })

async function lint(code: string, filePath: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: `${repoRoot}${filePath}` })
  return result?.messages
    .filter(message => message.ruleId !== null)
    .map(message => message.ruleId as string) ?? []
}

const SHELL = 'packages/playground/src/shell/example.tsx'
const HOOK = 'packages/playground/src/hooks/example.ts'

describe('playground guardrails', () => {
  it('bans raw effects in product code but allows them in lib/react', async () => {
    const code = 'import { useEffect } from \'react\'\n\nexport function useX(): void {\n  useEffect(() => undefined, [])\n}\n'
    assert.ok((await lint(code, HOOK)).includes('no-restricted-syntax'))
    assert.ok(!(await lint(code, 'packages/playground/src/lib/react/use-x.ts')).includes('no-restricted-syntax'))
  })

  it('bans manual memoization', async () => {
    const code = 'import { useMemo } from \'react\'\n\nexport function useX(): number {\n  return useMemo(() => 1, [])\n}\n'
    assert.ok((await lint(code, HOOK)).includes('no-restricted-syntax'))
  })

  it('bans raw timers outside lib/timing', async () => {
    assert.ok((await lint('export const t = setTimeout(() => undefined, 1)\n', HOOK)).includes('no-restricted-globals'))
    assert.ok((await lint('export const t = window.setTimeout(() => undefined, 1)\n', HOOK)).includes('no-restricted-properties'))
    assert.ok(!(await lint('export const t = window.setTimeout(() => undefined, 1)\n', 'packages/playground/src/lib/timing.ts')).includes('no-restricted-properties'))
  })

  it('bans raw network and storage access outside their single owners', async () => {
    assert.ok((await lint('export const r = fetch(\'/x\')\n', HOOK)).includes('no-restricted-globals'))
    assert.ok((await lint('export const v = localStorage.getItem(\'x\')\n', HOOK)).includes('no-restricted-globals'))
    assert.ok(!(await lint('export const r = fetch(\'/x\')\n', 'packages/playground/src/lib/http.ts')).includes('no-restricted-globals'))
  })

  it('bans comments and eslint-disable in product code', async () => {
    assert.ok((await lint('// why\nexport const a = 1\n', HOOK)).includes('murasaki/no-comments'))
    assert.ok((await lint('// eslint-disable-next-line no-console\nconsole.log(1)\n', HOOK)).includes('murasaki/no-comments'))
  })

  it('enforces layer boundaries', async () => {
    const code = 'import { x } from \'../directory/apps/notepad\'\n\nexport const y = x\n'
    assert.ok((await lint(code, SHELL)).includes('murasaki/layer-boundaries'))
  })

  it('treats React Compiler diagnostics as errors', async () => {
    const code = 'import { useRef } from \'react\'\n\nexport function A(): null {\n  const ref = useRef(0)\n  ref.current = 1\n  return null\n}\n'
    const rules = await lint(code, SHELL)
    assert.ok(rules.includes('react-hooks/refs'))
  })
})
