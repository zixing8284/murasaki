# Playground boundaries are enforced mechanically, not by prose

## Context

The playground is the reference implementation of the library, and most of its code is
written or edited by AI agents. Prose rules (this repo's `AGENTS.md`, review comments)
are advisory: an agent under context pressure drops them, and a reviewer cannot read every
diff. The audit that triggered this ADR found, in `packages/playground/src`:

- 98 raw `useEffect`/`useLayoutEffect` calls, several mirroring state with `setState`;
- 56 manual `useMemo`/`useCallback` wrappers next to an enabled React Compiler;
- 25 functions the React Compiler silently refused to compile (try/catch in components,
  mutation of hook results, `??=`), so the manual wrappers were load-bearing by accident;
- raw timers, `fetch`, `localStorage` and `indexedDB` in about 40 files, each with its own
  cleanup and error handling;
- about 1900 explanatory comment lines, many describing code that has since changed;
- one upward import (`shell` reaching into `directory` data).

## Decision

Trust is inverted: the lowest layer that can enforce a rule owns it, and text is the
thinnest layer.

1. **Types, compiler and tests** reject what cannot compile.
2. **Lint and dependency-graph rules** reject what must never appear (below).
3. **Prompts and `AGENTS.md`** carry only judgment: the goal, the acceptance bar, and
   which sanctioned primitive to reach for.

An agent that violates a boundary gets a failing build with a message that names the
replacement, not a paragraph to remember.

### Enforced boundaries (`packages/playground/src`)

All of these are errors in `pnpm lint`; configuration lives in
`eslint-rules/playground-guardrails.ts` and the rules in `eslint-rules/`.

| Boundary | Rule | Sanctioned replacement |
| --- | --- | --- |
| Raw `useEffect`/`useLayoutEffect`/`useInsertionEffect` | `no-restricted-syntax` | Derive in render, event handlers, `useSyncExternalStore`, ref callbacks with cleanup, or `src/lib/react` |
| `setState` inside effects, derived-state effects, setState in render | `react/set-state-in-effect`, `react/set-state-in-render`, `react-hooks/no-deriving-state-in-effects` | Derive during render or move to the event handler |
| `useMemo`/`useCallback`/`memo` (call and import) | `no-restricted-syntax` | Nothing: React Compiler memoizes |
| Compiler bailouts and misuse | `react-hooks/*` compiler rules, `panicThreshold: 'all_errors'` in Vite and Vitest | Restructure the code; a bailout fails the build |
| Hook dependency mistakes | `react/exhaustive-deps` | Fix the dependencies |
| Raw timers (`setTimeout`, `setInterval`, `requestAnimationFrame`, `requestIdleCallback`) | `no-restricted-globals`/`properties` | `lib/timing.ts`, `useInterval`, `useFrameLoop`; all return cancel handles |
| `fetch`, `XMLHttpRequest` | `no-restricted-globals` | `lib/http.ts` |
| `localStorage`, `sessionStorage`, `indexedDB` | `no-restricted-globals` | `lib/persistence`, `usePersistedStore` |
| Any comment | `murasaki/no-comments` (autofix) | Names, types, tests, or an ADR |
| `eslint-disable` | `murasaki/no-comments` | Fix the root cause |
| Cross-layer and cross-app imports | `murasaki/layer-boundaries` | See the layer matrix |

Sanctioned primitives in `src/lib/react`: `useEventListener`, `useMountEffect`,
`useLayoutMountEffect`, `useSync`, `useLayoutSync`, `useKeyedLoad`, `useInterval`,
`useFrameLoop`, `useResizeObserver`, `useLatest`, `useDebouncedCall`,
`useDatasetValue`, `usePersistedStore`. Raw effects are allowed only in this directory,
which is the one place reviewed for correctness (cleanup, abort, ordering). The same
single-owner pattern applies to `lib/timing.ts`, `lib/http.ts`, `lib/persistence/` and
`directory/apps/entertainment/game-store.ts`.

### Layer matrix

A layer may import only the layers listed; siblings within a layer are free.

| Layer | May import |
| --- | --- |
| `lib` | nothing |
| `contexts`, `hooks` | `lib` |
| `components` | `lib`, `contexts`, `hooks` |
| `shell` | `lib`, `contexts`, `hooks`, `components` |
| `directory` | `lib`, `contexts`, `hooks`, `components`, `shell/window` |
| root (`index.tsx`, `app.tsx`) | everything above, including `shell` |

Apps under `directory/` are isolated from each other; shared code goes in
`directory/shared`. The single exception, `contexts/process/directory.ts` (the app
registry that lazy-loads apps), is listed in the config, so any new exception is a
reviewed diff.

### Comments

Explanatory comments are banned in product code. Rationale that is worth keeping belongs in
an ADR or `docs/design`; invariants belong in a lint rule, type or test. Tooling directives
(`@ts-expect-error`, `@vite-ignore`, `webpackIgnore`, `#__PURE__`, `@jsxImportSource`,
triple-slash references) are the only exceptions. Removed comments remain in git history.

### Making the compiler a gate

`reactCompilerPreset({ panicThreshold: 'all_errors' })` runs in both `vite.config.ts` and
`vitest.config.ts` (tests under `tests/` are excluded because the harness reads refs during
render). ESLint's compiler rules do not report every bailout, so the build is the source of
truth: a function the compiler skips fails `pnpm play:build` and `pnpm play:test`.

### Correction ledger

When a review or incident reveals a new anti-pattern, do not add a sentence to
`AGENTS.md`. Add a rule or a test case in `eslint-rules/tests/`, with a failing and a
passing example, and a replacement the error message names. Keep a rule only while it has a
test.

## Consequences

- Agents get immediate, actionable failures instead of relying on remembered prose.
- Product code relies on the compiler for referential stability; this is acceptable only
  because bailouts are build errors.
- Rules are scoped to `packages/playground/src`. `packages/ui`, `packages/docs` and
  `packages/community-service` are out of scope; they can opt in through the same exported
  `playgroundGuardrails()` shape, one group at a time, after an audit like the one above.
- New sanctioned primitives must be added to `src/lib/react` (or the matching single-owner
  module) with the reasoning in an ADR rather than a comment.
