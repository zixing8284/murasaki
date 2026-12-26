# Design guidelines

Windows 98 fidelity rules, organized by the UI component or surface they govern.
Each entry is the durable "how this should look and behave" reference; the ADRs
under `docs/adr/` remain the decision records (the "why"). When a rule lives in
an ADR, this index links to it instead of duplicating it.

Keep these pages short and rule-focused. Prefer a stable principle over an
example that will drift.

For source selection, historical evidence, and interaction verification, see
the [Windows 98 fidelity skill](../../.github/skills/windows-98-fidelity/SKILL.md).

The [interaction model](interaction-model.md) defines shared behavior and
known implementation gaps. These project rules do not imply that every Windows
98 application behaved identically; mark approximations and unverified details.

## Map

| Component / surface | Rules |
| --- | --- |
| Icon tiles (desktop + Explorer content pane) | [icons.md](icons.md) |
| Form fields, `Select`, address bar | [fields-and-inputs.md](fields-and-inputs.md) |
| Desktop Themes and Display Properties | [desktop-themes-and-display.md](desktop-themes-and-display.md) |
| Secondary windows and property sheets | [windows-and-dialogs.md](windows-and-dialogs.md), [ADR 0014](../adr/0014-window-fit-and-dialog-command-bar.md), [ADR 0015](../adr/0015-modal-child-windows.md) |
| Window chrome (menu bar, status bar, resize grip) | [ADR 0012](../adr/0012-window-chrome-metrics.md) |
| Menus and selection | [menus-and-selection.md](menus-and-selection.md), [ADR 0012](../adr/0012-window-chrome-metrics.md) |
| Keyboard, focus and transfers | [input-and-transfers.md](input-and-transfers.md) |
| Scrolling, toolbars and status feedback | [scrolling-and-feedback.md](scrolling-and-feedback.md) |
| Tree view (indentation, dotted connectors, toggle-less root) | [tree-view.md](tree-view.md) |
| Pixel-font clipping / whole-pixel snapping | [ADR 0008](../adr/0008-pixel-font-clipping-safety.md) |
| Scoped floating layers (menus, tooltips, portals) | [ADR 0010](../adr/0010-scoped-layer-roots.md) |
| Shell input / gesture ownership (drag, resize, hit-testing) | [ADR 0011](../adr/0011-playground-shell-input-manager.md) |

## Cross-cutting principles

- **Build from the component library.** In the playground, compose UI from
  `@murasaki-io/react98` components rather than raw tags with bespoke styling.
  See [fields-and-inputs.md](fields-and-inputs.md).
- **Theme-first styling.** Use CSS-variable-backed utilities so components stay
  themeable; the library owns shared metrics, consumers own token values.
- **Library-owned metrics.** Chrome sizes (menu bar height, status bar padding,
  icon tile hit area) live in the library/shared component, never re-tuned per
  window or per app.
- **Accessible feedback.** Do not convey essential information by color or sound
  alone; retain keyboard access, visible focus, meaningful labels, and paired
  system colors, including in high-contrast themes. Provide a visual counterpart
  for audio alerts and a non-color cue when color communicates state.
