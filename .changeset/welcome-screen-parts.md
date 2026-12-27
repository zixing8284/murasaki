---
"@murasaki-io/react98": minor
---

Add a composable Windows 98 list box (`ListBox` / `ListBoxItem`) and the parts the Welcome screen needs.

- `ListBox` / `ListBoxItem` — sunken single-selection list with a highlight-filled selected row, a dotted focus rectangle, arrow/Home/End navigation, typeahead, separate selection and activation, and the themed scrollbar. `ariaLabel` / `ariaLabelledBy` name the `role="listbox"` element.
- `SelectContent` gains `anchorWidth` (`'trigger' | 'content'`) and `boundaryRef`, so a popup can size to its content and stay inside a scaled desktop.
- `Checkbox` gains `labelClassName` for styling the visible label row.
- `WindowStatusBarField` gains `inset` (`'etched' | 'none'`) for a plain text strip without the etched bevel.
