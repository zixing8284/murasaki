# Project Instructions — @murasaki-io/react98

## Project Shape

pnpm workspace with four packages:

- **`packages/ui`** — Publishable React component library. Build output goes to `dist/`.
- **`packages/playground`** — Windows 98 desktop demo app that consumes the built UI library.
- **`packages/docs`** — Standalone Nextra documentation site. Static export is embedded into the playground iframe app.
- **`packages/community-service`** — Independently deployed Next.js API for the playground Community window.

## Core Workflow

Use these commands regularly:

```bash
pnpm play
pnpm play:build
pnpm play:test

pnpm docs:dev
pnpm docs:build
pnpm docs:embed
pnpm docs:build:embed
pnpm docs:preview

pnpm ui:build
pnpm ui:build:docs
pnpm ui:dev
pnpm ui:test
pnpm ui:test:watch

pnpm lint
pnpm lint:rules:test
```

When changing anything under `packages/ui/`, use this order:

1. **Lint** — `pnpm lint`
2. **Test** — `pnpm ui:test`
3. **Build** — `pnpm ui:build`
4. **Docs** — `pnpm docs:build:embed` (docs examples import from `packages/ui/dist`, so rebuild docs to pick up UI changes)

Use `pnpm ui:test:watch` only for interactive development; keep `pnpm ui:test` one-shot for automation.

The playground consumes `packages/ui/dist`, not UI source files, so rebuild before verifying library changes in the playground or any other consumer.

When changing docs only (no UI changes), run `pnpm docs:build`, `pnpm docs:embed`, `pnpm play:build`, and `pnpm lint`. Use `pnpm docs:preview` for static-export checks; it serves the built `out` directory under `/programs/docs/` and replaces `next start`, which does not support `output: 'export'`.

## Design Priorities

**Windows 98 fidelity** — For classic UI behavior or visual changes, use the `windows-98-fidelity` skill and `docs/design/README.md`; distinguish verified Windows 98 behavior from later guidance and project-specific approximations.

**Component autonomy** — Keep state and behavior as close as possible to the component that owns them. Avoid prop-drilling data through layers that do not use it.

**Proactive optimization review** — Do not stop at functional correctness. Before finishing a UI change, check for unnecessary network activity, repeated asset loads, avoidable re-renders, redundant state/effect synchronization, and hot-path resource churn.

**Prefer durable simplicity** — Favor patterns that are easy to understand and cheap to maintain over clever abstractions or overly specific one-off rules.

## UI Library Conventions

- Components live under `packages/ui/src/components/`, typically one directory per component.
- Shared internal primitives live in `packages/ui/src/primitives/`. These cover behavior needed by more than one component (e.g. scrollbar, layer-root, focus scoping). Component-specific context, state, and helpers live flat in the component directory (e.g. `window/window-context.ts`).
- Public exports go through `packages/ui/src/index.ts`.
- Use **flat named exports** for public primitives.
- Public multi-part components use a **compound API** (a headless root plus named parts, shadcn/ui-style). The root is the component's own name and is typically a context-only provider that renders no DOM; the parts consume its context. Prefer this over prop-driven convenience wrappers.
- Use value-level callbacks for controlled state (`onValueChange`, `onCheckedChange`); reserve native names like `onChange` for native DOM event passthrough.
- Use **CVA** for variant-heavy styling.
- Use `cn()` by default and `cnPure()` only when the base font injection should be skipped.
- Floating UI such as submenus, context menus, tooltips, and default window portals must use the scoped layer root seam (`LayerProvider` / internal layer portal helper), not direct `document.body` portals with global `9999` z-index values.
- Prefer Tailwind utilities over custom CSS. Add CSS only when Tailwind cannot express the style cleanly.
- Write canonical Tailwind v4 classes: prefer the spacing scale over arbitrary px values when they are exact multiples of 0.25rem (`w-[26px]` → `w-6.5`, `h-[314px]` → `h-78.5`). The Tailwind CSS IntelliSense extension flags these in the editor (`suggestCanonicalClasses`); ESLint does not, so `pnpm lint` passing is not enough.
- Prefer CSS-variable-backed Tailwind values over hardcoded colors so components remain themeable.
- Do not import private helpers across component directories. If a primitive is needed by more than one component, promote it to `packages/ui/src/primitives/` and keep it internal.
- For complex pixel-precise graphics, prefer inline SVG components that use theme variables.
- Window chrome metrics are library-owned, not per-window. `WindowMenuBar` (20px, triggers stretch to fill it) and `WindowStatusBar` (baked `shrink-0`/gap/`pt-1`, flush to frame edges so the `WindowResizeGrip` lands in its bottom-right corner) must not be re-sized or re-padded by consumers. Status bar panels use the etched `--shadow-status-field` bevel. See ADR 0012.
- Within one dropdown menu, every row reserves the shared leading indicator gutter: checkable rows fill it, plain rows and submenu triggers opt in with `reserveIconSpace`, so labels stay aligned. Use `MenuRadioGroup`/`MenuRadioItem` (bullet) for mutually exclusive choices and `MenuCheckboxItem` (check) for independent toggles. See ADR 0012.

## Theme And Styling

- The library is Tailwind CSS v4 based and uses Windows 98 design tokens.
- Keep styling theme-first: use CSS variable-backed utilities such as `bg-(--button-face)` and `text-(--window-text)`.
- Treat shared theme config as library-owned and theme variable values as consumer-customizable.
- Pixel-font text in sunken/input-like fields must have left breathing room. Avoid placing text flush against a 1px inset border; prefer at least `pl-2` on native fields or a small inner text offset for list rows.
- Pixel-font clipping can result from sub-pixel alignment. Snap movable layers to whole logical pixels; avoid clipping unless truncation is required, and let the clipping text element own its left padding. Do not change global font smoothing or add padding to non-clipping wrappers as a workaround. Fit mode intentionally scales the screen; use the coordinate seams in ADR 0013 and verify pixel text at multiple scales and zoom levels. See ADR 0008.
- The library's global font-size is 11px. Do not override it with arbitrary text sizes (`text-[10px]`, `text-xs`, `text-sm`, etc.) unless the design explicitly requires a different size. Rely on the default to keep typography consistent across the UI.
- `@murasaki-io/react98/theme.css`, `@murasaki-io/react98/themes`, and `@murasaki-io/react98/themes/*.css` are the intentional source stylesheet export exceptions. Do not expose other source files without a deliberate API decision.

## Playground Architecture

- The playground is the library's reference implementation. Build UI from `@murasaki-io/react98` components (`TextBox`, `NumberBox`, `Select`, `Button`, `Checkbox`, …) rather than raw native form controls or bespoke field styling, so it exercises and showcases the real component surface. Native elements are acceptable only for behavior the library does not model (hidden `type="file"` / `type="color"` pickers) or composite host chrome with no component equivalent.
- The Explorer address bar is a `Select` (editable combobox), not a bespoke field with a hand-rolled dropdown glyph. See `docs/design/fields-and-inputs.md`.
- Desktop and Explorer content-pane icons share `IconTile`: the interactive wrapper is `pointer-events-none` so only the icon and label are pointer targets — clicks beside the glyph fall through and deselect. Long labels truncate; the selected tile shows the full label. See `docs/design/icons.md`.
- Cursor responsibilities are split: `packages/ui` owns semantic cursor tokens and component-level cursor behavior, while `packages/playground` owns concrete cursor assets, cursor scheme switching, preload/persistence, and the Mouse Properties demo.
- Window/process state is managed from `packages/playground/src/contexts/process/`.
- App metadata is registered in `packages/playground/src/contexts/process/directory.ts`.
- Window implementations live under `packages/playground/src/directory/`.
- Windows never exceed the desktop work area (the playground `base-window` frame caps to it), and fixed dialogs pin their OK/Cancel/Apply command bar (fill-height `flex` layout, scrollable body, `shrink-0` footer) so buttons stay visible at every resolution. See ADR 0014.
- Windows that open owned dialogs (e.g. Display Properties → Color) use `ModalWindowHost` + `ModalWindow` from `packages/playground/src/shell/window/`: the dialog stays fully inside the desktop (scale-aware clamp) and blocks its owner until closed. Never hand-roll dialog placement, portals or blocking per window. See ADR 0015.
- The Component Docs playground app is an iframe wrapper around `/programs/docs/index.html`; it should not own a second docs runtime.
- Playground reusable icons belong under `packages/playground/public/icons/` as flat `{name}-{size}.png` files. Use `packages/playground/public/wallpaper/` for wallpapers and backgrounds. For small symbolic UI assets, search `public/icons/` first.

## Docs Architecture

- `packages/docs` is the source of truth for component docs, examples, navigation, and public browsing.
- Docs pages live under `packages/docs/content/` and are rendered through `packages/docs/app/[[...mdxPath]]/page.tsx`.
- Component examples should be ordinary TSX modules near the MDX page that imports them.
- Avoid generated markdown live sidecars and custom live-demo compilers in the playground.
- Docs search is Pagefind-based; `pnpm docs:build` generates `packages/docs/out/_pagefind` in `postbuild`.
- Use `pnpm docs:embed` to copy `packages/docs/out` into `packages/playground/public/programs/docs` for iframe verification.

## Testing And React Rules

- UI tests run in real Chromium via Vitest + Playwright browser mode.
- Prefer behavioral assertions over snapshots unless the visual output itself is the contract.
- React Compiler is enabled in both packages; in the playground a bailout fails the build and tests (`panicThreshold: 'all_errors'`).
- Never mutate refs during render. In `packages/ui` (not yet under the guardrails), update latest-callback refs in `useLayoutEffect` or `useEffect`; in the playground use `useLatest`.

## Mechanical Guardrails (playground)

Boundaries are enforced by lint, the compiler and tests, not by this file. `pnpm lint` is the contract; each error names its replacement. Full rationale, rule table and layer matrix: `docs/adr/0016-mechanical-guardrails.md`.

- Never do (errors in `packages/playground/src`): raw `useEffect`/`useLayoutEffect`, `setState` in effects or render, `useMemo`/`useCallback`/`memo`, raw timers, `fetch`, `localStorage`/`sessionStorage`/`indexedDB`, comments of any kind, `eslint-disable`, cross-layer or cross-app imports.
- Reach for instead: derive in render; event handlers; `useSyncExternalStore`; ref callbacks with cleanup; the sanctioned seams in `src/lib/react`, `lib/timing.ts`, `lib/http.ts`, `lib/persistence/`.
- Layers: `lib` ← `contexts`/`hooks` ← `components` ← `shell` ← `directory`; apps do not import each other (share via `directory/shared`).
- Put rationale in ADRs or `docs/design`, invariants in lint rules, types or tests; never in comments.
- When a review or incident exposes a new anti-pattern, add a rule or rule test in `eslint-rules/` with a failing and passing case instead of adding prose here. Do not weaken or exempt a rule to make a change pass; change the design or propose the rule change separately.
- Prompts state the goal and acceptance bar; the environment states what is impossible. Do not restate enforced rules in prompts.
- Validate playground changes with `pnpm lint`, `pnpm lint:rules:test`, `pnpm play:test`, `pnpm play:build`.

## Delivery Conventions

- Use Conventional Commits.
- Use branch names like `type/description`.
- Do not assume repo hooks will fix issues automatically; run `pnpm lint` yourself.
- When a change under `packages/ui` affects the published package contents, behavior, styling, or API, add a changeset.
- Publishing `packages/ui` is manual: bump the package version, run `pnpm ui:build`, then publish from `packages/ui`.

## Agent Skills

### Issue tracker

Issues live in GitHub Issues for `zixing8284/murasaki`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default five-label triage vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

This repo uses a single-context domain docs layout. See `docs/agents/domain.md`.

## Maintaining AI Guidance

This file is the shared source of project guidance. `CLAUDE.md` and
`AGENTS.md` are compatibility links to it; keep the links intact and edit this
file rather than maintaining separate copies.

Update it when stable project conventions change, such as:

- package structure
- build, test, or release workflow
- cross-cutting architectural patterns
- shared styling or API conventions

Avoid filling these files with feature inventories, fragile examples, or implementation trivia that will drift quickly. Prefer concise rules that stay true as the codebase evolves.
