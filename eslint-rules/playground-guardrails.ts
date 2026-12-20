import type { Linter } from 'eslint'
import { fileURLToPath } from 'node:url'
import reactHooks from 'eslint-plugin-react-hooks'
import murasaki from './index'

const SOURCE_ROOT = 'packages/playground/src'
const SOURCE_ROOT_ABSOLUTE = fileURLToPath(new URL('../packages/playground/src', import.meta.url))
const FILES = [`${SOURCE_ROOT}/**/*.{ts,tsx}`]
const ADR = 'See docs/adr/0016-mechanical-guardrails.md.'

type Group = 'effects' | 'memo' | 'timers' | 'http' | 'storage' | 'indexedDb'

interface SyntaxRestriction {
  selector: string
  message: string
}

const EFFECT_HOOKS = 'use(?:Effect|LayoutEffect|InsertionEffect)'
const MEMO_APIS = '(?:useMemo|useCallback|memo)'

const SYNTAX: Partial<Record<Group, SyntaxRestriction[]>> = {
  effects: [
    {
      selector: `CallExpression[callee.name=/^${EFFECT_HOOKS}$/]`,
      message: `Raw effects are banned in product code. Derive values during render, run interaction logic in event handlers, read external stores with useSyncExternalStore, or use the sanctioned primitives in src/lib/react (useEventListener, useMountEffect, useInterval, useFrameLoop). ${ADR}`,
    },
    {
      selector: `CallExpression[callee.type='MemberExpression'][callee.object.name='React'][callee.property.name=/^${EFFECT_HOOKS}$/]`,
      message: `Raw effects are banned in product code. Use render-time derivation, event handlers, useSyncExternalStore, or the sanctioned primitives in src/lib/react. ${ADR}`,
    },
    {
      selector: `ImportDeclaration[source.value='react'] > ImportSpecifier[imported.name=/^${EFFECT_HOOKS}$/]`,
      message: `Do not import raw effect hooks in product code; use the sanctioned primitives in src/lib/react. ${ADR}`,
    },
  ],
  memo: [
    {
      selector: `CallExpression[callee.name=/^${MEMO_APIS}$/]`,
      message: `Manual memoization is banned: React Compiler memoizes automatically and any bailout is a build error. Delete the wrapper; if the compiler cannot compile this code, restructure it. ${ADR}`,
    },
    {
      selector: `CallExpression[callee.type='MemberExpression'][callee.object.name='React'][callee.property.name=/^${MEMO_APIS}$/]`,
      message: `Manual memoization is banned: React Compiler memoizes automatically. ${ADR}`,
    },
    {
      selector: `ImportDeclaration[source.value='react'] > ImportSpecifier[imported.name=/^${MEMO_APIS}$/]`,
      message: `Do not import manual memoization APIs; React Compiler memoizes automatically. ${ADR}`,
    },
  ],
}

const TIMER_NAMES = [
  'setTimeout',
  'setInterval',
  'clearTimeout',
  'clearInterval',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'requestIdleCallback',
  'cancelIdleCallback',
]

const GLOBALS: Partial<Record<Group, { names: string[], message: string }>> = {
  timers: {
    names: TIMER_NAMES,
    message: `Raw timers hide timing bugs behind guessed delays. Use src/lib/timing (scheduleTimeout, scheduleInterval, scheduleFrame, scheduleIdle) or the hooks in src/lib/react, which always return a cancel handle. ${ADR}`,
  },
  http: {
    names: ['fetch', 'XMLHttpRequest'],
    message: `Network access goes through src/lib/http so there is one place to observe and cancel requests. ${ADR}`,
  },
  storage: {
    names: ['localStorage', 'sessionStorage'],
    message: `Persistent state has a single writer: use the helpers in src/lib/persistence. ${ADR}`,
  },
  indexedDb: {
    names: ['indexedDB'],
    message: `IndexedDB is owned by src/lib/persistence and the listed store modules. ${ADR}`,
  },
}

const ALL_GROUPS: Group[] = [
  'effects',
  'memo',
  'timers',
  'http',
  'storage',
  'indexedDb',
]

const BASE_SYNTAX = ['TSEnumDeclaration[const=true]', 'TSExportAssignment']

function restrictionRules(allowed: Group[] = []): Linter.RulesRecord {
  const active = ALL_GROUPS.filter(group => !allowed.includes(group))
  const syntax = active.flatMap(group => SYNTAX[group] ?? [])
  const globals = active.flatMap(group => GLOBALS[group]?.names.map(name => ({ name, message: GLOBALS[group]!.message })) ?? [])
  const properties = active.flatMap(group => GLOBALS[group]?.names.flatMap(name => ['window', 'globalThis'].map(object => ({
    object,
    property: name,
    message: GLOBALS[group]!.message,
  }))) ?? [])

  return {
    'no-restricted-syntax': [
      'error',
      ...BASE_SYNTAX,
      ...syntax,
    ],
    'no-restricted-globals': [
      'error',
      { name: 'global', message: 'Use `globalThis` instead.' },
      { name: 'self', message: 'Use `globalThis` instead.' },
      ...globals,
    ],
    'no-restricted-properties': [
      'error',
      { property: '__proto__', message: 'Use `Object.getPrototypeOf` or `Object.setPrototypeOf` instead.' },
      { property: '__defineGetter__', message: 'Use `Object.defineProperty` instead.' },
      { property: '__defineSetter__', message: 'Use `Object.defineProperty` instead.' },
      { property: '__lookupGetter__', message: 'Use `Object.getOwnPropertyDescriptor` instead.' },
      { property: '__lookupSetter__', message: 'Use `Object.getOwnPropertyDescriptor` instead.' },
      ...properties,
    ],
  }
}

const LAYERS = {
  lib: [],
  contexts: ['lib'],
  hooks: ['lib'],
  components: ['lib', 'contexts', 'hooks'],
  shell: [
    'lib',
    'contexts',
    'hooks',
    'components',
  ],
  directory: [
    'lib',
    'contexts',
    'hooks',
    'components',
    'shell/window',
  ],
  root: [
    'lib',
    'contexts',
    'hooks',
    'components',
    'shell',
  ],
}

const LAYER_EXCEPTIONS = {
  'contexts/process/directory.ts': ['directory'],
}

const COMPILER_RULES: Linter.RulesRecord = Object.fromEntries([
  'immutability',
  'globals',
  'refs',
  'preserve-manual-memoization',
  'incompatible-library',
  'void-use-memo',
  'no-deriving-state-in-effects',
  'todo',
  'invariant',
  'config',
  'gating',
].map(name => [`react-hooks/${name}`, 'error']))

const SANCTIONED_ZONES: Array<{ name: string, files: string[], allow: Group[] }> = [
  {
    name: 'react-primitives',
    files: [`${SOURCE_ROOT}/lib/react/**/*.{ts,tsx}`],
    allow: ['effects'],
  },
  {
    name: 'timing',
    files: [`${SOURCE_ROOT}/lib/timing.ts`],
    allow: ['timers'],
  },
  {
    name: 'http',
    files: [`${SOURCE_ROOT}/lib/http.ts`],
    allow: ['http'],
  },
  {
    name: 'persistence',
    files: [`${SOURCE_ROOT}/lib/persistence/**/*.ts`],
    allow: ['storage', 'indexedDb'],
  },
  {
    name: 'indexed-db-stores',
    files: [`${SOURCE_ROOT}/directory/apps/entertainment/game-store.ts`],
    allow: ['indexedDb'],
  },
]

export function playgroundGuardrails(): Linter.Config[] {
  return [
    {
      name: 'murasaki/playground/guardrails',
      files: FILES,
      plugins: {
        'murasaki': murasaki,
        'react-hooks': { meta: reactHooks.meta, rules: reactHooks.rules },
      },
      rules: {
        ...COMPILER_RULES,
        ...restrictionRules(),
        'react/exhaustive-deps': 'error',
        'react/set-state-in-effect': 'error',
        'react/set-state-in-render': 'error',
        'react/purity': 'error',
        'murasaki/no-comments': 'error',
        'murasaki/layer-boundaries': [
          'error',
          {
            root: SOURCE_ROOT_ABSOLUTE,
            allow: LAYERS,
            exceptions: LAYER_EXCEPTIONS,
            isolate: 'directory',
          },
        ],
      },
    },
    ...SANCTIONED_ZONES.map(zone => ({
      name: `murasaki/playground/sanctioned/${zone.name}`,
      files: zone.files,
      rules: restrictionRules(zone.allow),
    })),
  ]
}
