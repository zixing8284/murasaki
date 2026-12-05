# Icon tiles

Covers the icon + label tiles shown on the desktop and in the Explorer content
pane (My Documents). Both surfaces share one component,
`packages/playground/src/components/icon-tile.tsx`, so they behave identically.

## Hit area

The clickable/selectable area is the **icon and the label only** — never the
whole grid cell or the padding around them.

- The interactive wrapper (the desktop cell `div[role="button"]` or the content
  pane `<button>`) is `pointer-events-none`.
- Only the icon and the label inside `IconTile` are `pointer-events-auto`.
- Clicks land on the icon/label and bubble to the wrapper's handlers; clicks in
  the surrounding gap fall through to the surface behind and **deselect**
  (desktop marquee / content pane blank-click).

On the desktop this composes with the shell input surface's occlusion-aware hit
test (`elementFromPoint` within the cell), so a gesture only starts when the
press is actually on the glyph or label. See
[ADR 0011](../adr/0011-playground-shell-input-manager.md).

## Label

- Long labels **truncate** with an ellipsis when the tile is not selected.
- The **selected** tile shows the **full** label (it wraps to as many lines as
  needed) so the name is readable while active.
- Desktop unselected labels use white or black text, whichever contrasts better
  with their background: the desktop color with no wallpaper, or the configurable
  label background color with wallpaper. The label background is transparent
  without wallpaper. Explorer labels continue to inherit `--window-text`.
- Selected labels use the theme's `--hilight` / `--hilight-text`. The standard
  Windows theme uses navy and white; other themes can choose other colors.
- The current `IconTile` also draws a dotted outline for every selected tile,
  even without keyboard focus. This is the current implementation, not a verified
  Windows 98 rule. Selection and input focus are separate states; verify the
  target surface's focused and inactive selection before changing this behavior.
- [Windows chooses black or white based on the desktop color](https://devblogs.microsoft.com/oldnewthing/20040526-00/?p=39173).
  The independent wallpaper label background is a playground extension, so its
  text instead contrasts with that background. The WCAG contrast calculation is
  an approximation, not a verified Windows 98 brightness threshold.

## Icon

- Sizes follow the view: 32px tiles (desktop, Large Icons) and 16px rows (Small
  Icons, List). Assets are flat `{name}-{size}.png`; the Explorer resolves
  registered large variants from the icon catalog and retains the original
  path when no large variant is registered.
- The **selected** icon is tinted (a filter approximating the Win98 blue blend)
  so selection reads on the glyph as well as the label.
- Explorer tiles align to the top of each row. A taller wrapped filename must
  not shift the icons or filename starts of neighboring tiles.

## Variants

- `tile` — icon above a centered, wrapping label (desktop, Large Icons).
- `row` — icon beside a single-line truncated label (Small Icons, List).
- Details view is a table row, not a tile; the whole row is selectable there.
