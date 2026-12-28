# Changelog

## 0.12.1

### Patch Changes

- 5af13ee: Make scrollbar tracks and active buttons use theme-aware pixel checkerboards.

## 0.12.0

### Minor Changes

- 6ba2cef: Add a composable Windows 98 list box (`ListBox` / `ListBoxItem`) and the parts the Welcome screen needs.

  - `ListBox` / `ListBoxItem` — sunken single-selection list with a highlight-filled selected row, a dotted focus rectangle, arrow/Home/End navigation, typeahead, separate selection and activation, and the themed scrollbar. `ariaLabel` / `ariaLabelledBy` name the `role="listbox"` element.
  - `SelectContent` gains `anchorWidth` (`'trigger' | 'content'`) and `boundaryRef`, so a popup can size to its content and stay inside a scaled desktop.
  - `Checkbox` gains `labelClassName` for styling the visible label row.
  - `WindowStatusBarField` gains `inset` (`'etched' | 'none'`) for a plain text strip without the etched bevel.

## 0.11.2

### Patch Changes

- 7a49a12: Render the Quick Launch overflow chevron on a crisp pixel grid.
- 7a49a12: Fix Quick Launch divider dragging and allow hiding all icons.

## 0.11.1

### Patch Changes

- 6cc43db: Use canonical Tailwind v4 spacing classes instead of equivalent arbitrary pixel values. No visual change.

## 0.11.0

### Minor Changes

- 542cd8e: Add composable Windows 98 color picker parts.

## 0.10.3

### Patch Changes

- f2bb4c1: Keep window resize grips above scrollbars and expose status bars for window layout.

## 0.10.2

### Patch Changes

- 866f760: Keep scrollable content and custom scrollbars inside inset frames, and clip content before the scrollbar tracks.

## 0.10.1

### Patch Changes

- a4b75d1: Fix context-menu, menu, select, and window-menu-bar component formatting to satisfy lint requirements.

## 0.10.0

### Minor Changes

- 444f49c: Add `onEscapeKeyDown` and `onPointerDownOutside` interceptable callbacks to `useDismissable` and the four components that use it (`ContextMenuContent`, `MenuSubContent`, `SelectContent`, `WindowMenuBarContent`). Calling `event.preventDefault()` inside either callback cancels the dismissal.

## 0.9.2

### Patch Changes

- d763d10: Improve Windows 98 scrollbar track texture rendering under scaled layouts by tuning the checker pattern implementation.

## 0.9.1

### Patch Changes

- 6a321b3: Fix floating UI positioning inside CSS-transformed ancestors. When a `Menu`, `Select`, `Tooltip`, `ContextMenu`, submenu, or window menu bar dropdown renders inside a scaled container (e.g. a `transform: scale()` zoomed desktop), its `position: fixed` offsets resolve against that container's local frame instead of the viewport, which previously misplaced the popup. `useLayer` now detects the fixed containing block, maps the computed viewport placement into its local frame, and scales the layer size and available space accordingly. Behavior is unchanged when no transformed ancestor is present.

  `useLayer` also now resolves its first position synchronously before paint instead of deferring to `requestAnimationFrame`. Previously the layer spent one frame at the consumer's raw-anchor fallback; inside a transformed ancestor that fallback is offset from the real anchor, so revealing the layer (compositor-driven `opacity`) while `left`/`top` jumped on the main thread could flash the popup at the wrong spot. The position update is idempotent so the synchronous compute cannot loop.

## 0.9.0

### Minor Changes

- 38c7962: **TreeView**: branches now follow Windows Explorer interaction. The `+` / `-`
  disclosure box is the only single-click expand/collapse target; a single click
  on the row selects/activates (`onClick`) without toggling, and a double click on
  the row toggles expand/collapse. Clicking an already-expanded row no longer
  collapses it.

  The obsolete `preventCollapse` prop is removed — single-click no longer toggles
  at all, so it has no purpose. Surfaces that want single-click to toggle (e.g. an
  IE Favorites bar) can wire that through their own `onClick`. Collapsed branches
  now unmount their children instead of hiding them.

### Patch Changes

- 16d98a6: **MenuShortcut**: accelerator hints now render one size smaller (`10px`) and
  slightly dimmed (`opacity-70`) so they read as secondary to the item label while
  staying legible on both normal and highlighted rows.

## 0.8.2

### Patch Changes

- 9f064f8: Fix context-menu submenu behavior so clicking a submenu trigger keeps the menu open and opens the nested submenu instead of closing the parent menu.

## 0.8.1

### Patch Changes

- fc8173b: Align window chrome and tree metrics with the Windows 98 reference:

  - `WindowMenuBar` is now a fixed 20px bar and its triggers stretch to fill the
    bar height, so the hover/open highlight covers the full bar.
  - `WindowStatusBar` bakes in canonical padding (flush to the frame edges with a
    top gap), so the `WindowResizeGrip` lands in the status bar's bottom-right
    corner without per-window tuning. Status bar panels use a new etched
    `--shadow-status-field` bevel (soft gray top-left + white bottom-right) that
    matches Win98 more closely than the sunken-button shadow.
  - `TreeView` renders a toggle-less namespace root's children with reduced
    indentation so their disclosure boxes sit beneath the root icon, and tightens
    the dotted connector-to-glyph gap.

## 0.8.0

### Minor Changes

- dfc47e8: Add a `flat` variant to `Button` for flat toolbar buttons (transparent at rest,
  raised on hover, sunken while pressed) and a `hideToggle` prop to `TreeViewItem`
  for a toggle-less namespace root whose children are always shown.

  Also center the icon in `iconOnly` `Button`s (an inline icon previously sat on
  the text baseline) and tighten the `WindowMenuBar` trigger line-height so the
  bar no longer carries extra vertical padding.

## 0.7.0

### Minor Changes

- bbb4510: Add a standalone `Label` primitive and make menu icons composition-based.

  - **New `Label` component** — a themed `<label>` primitive with a `disabled`
    state. `TextBox`, `NumberBox`, and `SelectNative` now render it internally for
    their built-in `label` prop (no public API change).
  - **Menu icons are now composed as children.** The `icon` prop on `MenuItem`
    and `MenuSubTrigger` has been removed; render your icon as the first child and
    size it however you like. The check/radio indicator gutter and the
    `reserveIconSpace` alignment prop are unchanged. **Breaking:** replace
    `<MenuItem icon={<Icon />}>Label</MenuItem>` with
    `<MenuItem><Icon /> Label</MenuItem>`.
  - **TreeView disclosure glyphs** — the default expand/collapse `+`/`-` are now
    crisp, centered SVG glyphs instead of off-center text characters, and custom
    `expandIcon` / `collapseIcon` content is clipped to the disclosure box.

## 0.6.1

### Patch Changes

- 668c285: Fix package metadata and README links. Add a bundled `LICENSE` file, point the
  README changelog and license links to absolute URLs, set `repository.directory`
  to `packages/ui`, and ship `CHANGELOG.md` in the published package.

## 0.6.0

### Minor Changes

- Add checkbox, radio, shortcut, and label items to the shared Menu primitives.

  `Menu` (also rendered by `ContextMenu` and the window `WindowMenuBar`) gains:

  - `MenuCheckboxItem` (`checked` / `onCheckedChange`) with a check indicator.
  - `MenuRadioGroup` + `MenuRadioItem` (`value` / `onValueChange`) with a bullet indicator.
  - `MenuLabel` for non-interactive group headings.
  - `MenuShortcut` for right-aligned accelerator hints.

  The new item roles (`menuitemcheckbox` / `menuitemradio`) participate in roving
  focus, typeahead, and close-on-select. `MenuItem`'s icon slot is now a fixed
  16px gutter that constrains oversized images so pixel-art icons stay centered
  and aligned instead of clipping.

- Rebuild `Select` as a shadcn/ui-style compound component.

  `Select` is now a headless root composed of `SelectTrigger`, `SelectValue`,
  `SelectContent`, `SelectItem`, `SelectGroup`, `SelectLabel`, and
  `SelectSeparator`, replacing the previous `options`-array API. Values are
  plain strings and `onValueChange` receives `(value: string)`.

  Breaking changes:

  - The `options`, `label`, `labelClassName`, `triggerClassName`, `width`,
    `menuMaxHeight`, `formatDisplay`, `onOpen`, and `onClose` props are removed.
    Compose options as `SelectItem` children, set width via `className` on
    `SelectTrigger`, use `maxHeight` on `SelectContent`, and use `onOpenChange`.
  - `SelectOption` and the `Select<T>` generic value type are removed; item
    values are strings.

  `SelectNative` is unchanged.

- Rebuild `Tooltip` as a compound component.

  `Tooltip` is now a headless root composed of `TooltipTrigger` and
  `TooltipContent`, replacing the previous `text`/`side` prop API.

  Breaking changes:

  - The `text`, `side`, and `className` props on `Tooltip` are removed. Put the
    popup content as `TooltipContent` children, set placement via `side` on
    `TooltipContent`, and wrap the target in `TooltipTrigger`.
  - `delay` stays on `Tooltip`, which also gains `open` / `defaultOpen` /
    `onOpenChange`.

- Make `Window` the compound root and remove the convenience component.

  `Window` is now the context-provider root of the Window compound (previously
  `WindowProvider`). Compose it with `WindowFrame` and the other slots exactly as
  before.

  Breaking changes:

  - `WindowProvider` is renamed to `Window`. Replace `<WindowProvider>` with
    `<Window>`; the props (`active`, `minimized`, `defaultMaximized`,
    `positioning`, `maximizable`) are unchanged. `WindowProviderProps` is now
    `WindowProps`.
  - The previous ready-made `Window` convenience component (with `title`, `icon`,
    `defaultPosition`, `defaultSize`, `onClose`, ... props) is removed. Assemble a
    window from the slots and wire `useDraggable` / `useResizable` yourself — see
    the Window docs "Build a complete window" example.
  - `WindowPosition` and `WindowSize` types are removed.

## 0.5.0

### Minor Changes

- e040d9b: Add a top-level `Window` convenience component that composes `WindowProvider` + `WindowFrame` + `WindowTitleBar` + drag/resize wiring behind a single prop surface (`title`, `defaultPosition`, `defaultSize`, `draggable`, `resizable`, and friends). The composable primitives remain exported for full control.

  Also improve control ergonomics:

  - `Button` gains an `iconOnly` variant that drops the 75px min-width and restores the real text color so `fill="currentColor"` SVG icons render correctly.
  - `Select` no longer requires `name`; omit it for UI-only selects.
  - `Slider` gains a `fill` prop that renders a filled progress portion of the track.

## 0.4.2

### Patch Changes

- 29f5045: Make the Windows 98 scrollbars touch-capable and fix wheel scrolling over them. Both the declarative `ScrollArea` and the `useScrollbar` primitive (used by `TextBox` multiline and `Select`) now drive their thumb, track, and arrow buttons with Pointer Events (so they work with touch/pen), the thumb drag is scale-aware, and two-finger/wheel scrolling over the scrollbar bars is forwarded to the scroll container — previously the overlay bars had no scrollable ancestor, so wheeling over them did nothing. Window caption buttons (minimize/maximize/close) also get a slightly larger hit target on coarse (touch) pointers.
- 8f9895b: Move playground-specific touch drag/resize behavior out of the package-level `useDraggable` and `useResizable` hooks. Those hooks return to their generic mouse-driven behavior, while the playground now owns mobile/device-emulation shell input through a dedicated shell input manager. Window title bar touch double-tap behavior is also owned by the playground shell instead of the reusable `WindowTitleBar` component.

## 0.4.1

### Patch Changes

- 8f9cb4a: Remove gap between minimize and maximize buttons in window titlebar to match real Windows 98 behavior. The close button retains a small left margin for accurate spacing.

## 0.4.0

### Minor Changes

- f84d7b1: Extend the themeable cursor token set with `--cursor-text`, `--cursor-not-allowed`, `--cursor-move`, `--cursor-ew-resize`, `--cursor-ns-resize`, `--cursor-nwse-resize`, and `--cursor-nesw-resize`, each with a matching Tailwind utility override. Disabled-state and resize cursors now route through these tokens instead of hardcoded keywords, native text fields (`TextBox`, `NumberBox`) route their I-beam through `--cursor-text`, and the native `Select` routes its pointer through `--cursor-pointer`, so consumers can skin every pointer cursor library-wide. Defaults remain the system keywords for standalone use.

## 0.3.1

### Patch Changes

- e397189: Add `font-display: swap` to all @font-face declarations to improve font loading behavior and reduce FOIT (Flash of Invisible Text)

## 0.3.0

### Minor Changes

- 6b91589: feat: disabled states for slider/checkbox, custom TreeView icons, and callback ref fixes

  - Add disabled styling to slider, checkbox, and option-button with etched text effect
  - Slider track uses sunken shadow token, increased width, and crispEdges on thumb SVGs
  - TreeView gains `expandIcon` and `collapseIcon` props for custom disclosure icons
  - `useDraggable` / `useResizable` use latest-callback refs to prevent orphaned listeners on re-render
  - Remove hardcoded `text-xs` / `text-[10px]` from progress-indicator and slider tick labels

## 0.2.1

### Patch Changes

- 06d74ea: fix(theme): use default cursor for disabled buttons

## 0.2.0

### Minor Changes

- c203177: Add `--cursor-default` and `--cursor-pointer` CSS custom properties with matching Tailwind utilities, enabling consumers to theme pointer feedback library-wide. Scrollbar primitives now use these tokens instead of hardcoded `cursor: default`.

## 0.1.3

### Patch Changes

- df805bd: Refine GroupBox visual styling to better match Windows 98 framing with theme-token-based borders, spacing, and inset highlight treatment.

## 0.1.2

### Patch Changes

- 7517c90: fix(ui): remove CheckboxLabel from public exports

  CheckboxLabel is an internal implementation detail of the Checkbox component that relies on CSS sibling selectors and cannot function independently. Remove it from the public API to avoid confusion.

## 0.1.1

### Patch Changes

- 26021cb: Remove duplicate 'use client' directive from build output and clean up unused dependencies

All notable changes to `@murasaki-io/react98` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-06-05

### Added

- 22 UI components: Button, Checkbox, ContextMenu, Divider, FieldPanel, GroupBox, Menu, NumberBox, OptionButton, ProgressIndicator, ScrollArea, Select, Slider, Table, Tabs, Taskbar, TextBox, ThemeProvider, Tooltip, TreeView, Window, LayerProvider
- 2 hooks: `useDraggable`, `useResizable`
- Windows 98 design system with 19 theme skins
- CSS custom property-based theming with semantic token naming
- Multiple CSS entry points: `globals.css` (pre-compiled), `theme.css` (Tailwind v4 source), per-skin exports
- Controlled and uncontrolled state patterns across all stateful components
- Full keyboard navigation and ARIA semantics
- React Compiler support
- Vitest browser-mode tests with Playwright
- Documentation site with live examples for every component

### Fixed

- Prevent vendored `node_modules` from being bundled into `dist/`
