# Pixel-font clipping safety

## Status

The clipping and whole-logical-pixel guidance remains relevant. The former
blanket prohibition on scaling is superseded by [ADR 0013](0013-desktop-scaling-and-coordinate-seam.md):
fit mode intentionally scales the screen. Integer logical positions do not
guarantee integer device-pixel positions under scaling, zoom, or non-integer
device pixel ratios; verify text visually in those cases.

@murasaki-io/react98 treats clipped pixel-font text as a layout-sensitive surface. When a component uses `overflow: hidden`, `text-overflow: ellipsis`, an inset field border, or a scrollable/text-like row, the clip boundary must not sit flush against the first rendered glyph column.

## Problem

The library uses `Pixelated MS Sans Serif` with Windows 98-style rendering settings:

- `text-rendering: optimizeSpeed`
- `font-smooth: never`
- `-webkit-font-smoothing: none`

These settings are intentional because they keep the pixel font crisp. They also remove anti-aliasing forgiveness. If the text-bearing element's left clip edge lands on a fractional device pixel and the first glyph stem begins at that same edge, Chromium can drop the leftmost glyph column entirely. The symptom looks like the first letter of labels such as `Rose`, `Slate`, `Desert`, or `Spruce` has been slightly cut off.

The symptom can vary by browser window size, zoom, display scale, and embedded browser environment because those factors change CSS-pixel to device-pixel alignment. It may appear in a real browser while looking normal in an integrated browser preview.

## Reference pattern

A comparable implementation uses the same class of pixel font and similar smoothing settings, so the difference is not the font file by itself. Its custom select control separates the field border from the text display area:

```css
.select-root {
  height: 21px;
  box-shadow: inset -1px -1px var(--ButtonHilight),
    inset 1px 1px var(--ButtonShadow),
    inset -2px -2px var(--ButtonLight),
    inset 2px 2px var(--ButtonDkShadow);
  font-family: 'PixelatedMsSansSerif', sans-serif;
  font-size: 11px;
}

.select-display {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 2px 18px 2px 4px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
```

The important detail is that the same display element owns padding, clipping, and ellipsis. Its clip boundary is several pixels away from the glyph's left stem.

The reference implementation also places windows at integer pixel offsets (e.g.
`transform: translate3d(473px, 115px, 0px)`), reducing fractional alignment
at identity scale. This does not guarantee device-pixel alignment under scaling
or zoom.

## Root cause: sub-pixel positioning (confirmed)

The defect is a rounding interaction, not a font or padding problem:

1. A window is placed with a percentage origin such as `left: 28%`. Against a real container width this resolves to a **fractional** pixel (e.g. `466.031px`).
2. At `devicePixelRatio: 1` a fractional CSS pixel is a fractional **device** pixel. Every descendant — including any `overflow: hidden` / `text-overflow: ellipsis` box — inherits that same fractional offset (measured: window `466.031px` → row label `536.031px`).
3. The pixel font renders with no anti-aliasing, so a glyph's left stem is a hard 1px column at `x = 0` of the clip box. When the clip boundary sits at a fractional device pixel, Chromium rounds it inward and drops that column.

Browser zoom "fixes" it because zoom changes the CSS-to-device-pixel mapping, sometimes realigning the clip box to a whole pixel.

Whole-pixel spacing and snapped window origins reduce this trigger at identity
scale. Fractional spacing, transforms, browser zoom, and device scale can still
place a clip boundary between device pixels.

## Rule

Fix the cause (sub-pixel alignment), not the symptom (a shaved glyph):

1. **Snap movable / absolutely-positioned layers to whole logical pixels.** Window frames resolve their origin through `round(<position>, 1px)` (see `clampInitialPosition` in `packages/playground/src/shell/window/base-window.tsx`) and drag with integer translate deltas. Round percentage or fractional origins. The intentional fit-mode screen transform follows ADR 0013; do not introduce additional scaling without accounting for coordinates and pixel rendering.
2. **Do not clip pixel-font text unless truncation is actually required.** A label that fits uses a plain `whitespace-nowrap` span — never `truncate` / `overflow-hidden` "just in case".
3. **When truncation is required, the clipping element owns its left padding** so the clip boundary sits inside the padding, away from the glyph:

For pixel-font text that can be clipped, make the clipping element glyph-safe:

- Put the inset border or field shadow on an outer wrapper or control element.
- Put `padding-left`, `overflow: hidden`, `white-space: nowrap`, and `text-overflow: ellipsis` on the same text display element when possible.
- Avoid nested `overflow: hidden` boxes where the inner text-bearing element has no left padding.
- If a separate text child is necessary, either let only the padded parent clip, or give the text child its own left breathing room.
- Do not fix this by changing global font smoothing; that changes the Windows 98 rendering contract and still does not address the layout cause.
- Do not scatter ad-hoc `padding` / `margin` onto non-clipping wrappers hoping to nudge alignment; that is a symptom patch, not the fix.

## Illustrative clipping pattern

When a text element must truncate, use this shape:

```tsx
<button className="relative h-5.25 p-0 shadow-(--shadow-border-field)">
  <span className="flex h-full w-full items-center overflow-hidden whitespace-nowrap text-ellipsis py-0.5 pl-1 pr-4.5 leading-none">
    {displayLabel}
  </span>
</button>
```

This is a pattern, not a copy of the current `Select` implementation. It keeps
the field border separate from the text's padded clipping area.

## Verification

Visual verification should be done in a real browser at multiple window widths and device scales. Test labels whose first glyph has a strong left stem or curve, such as `Rose`, `Slate`, `Desert`, and `Spruce`.

Automated browser tests can verify behavior and accessibility, but this defect is pixel-alignment dependent and should not be treated as covered by role/text assertions alone.
