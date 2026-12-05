# Fields and inputs

## Build from the component library

In the playground, compose inputs from `@murasaki-io/react98` components
(`TextBox`, `NumberBox`, `Select`, `Checkbox`, `OptionButton`, …) instead of raw
native controls wrapped in bespoke tag + class styling. This exercises the real
component surface and keeps the Win98 field treatment (sunken bevel, arrow
affordance, focus ring) consistent everywhere.

Native elements are acceptable only for behavior the library does not model
(hidden `type="file"` / `type="color"` pickers) or composite host chrome with no
component equivalent.

## Interaction and states

These are review checks, not claims that every current component implements
them; verify the target control and version before changing a reproduction:

- A button, option, or checkbox is activated on release over the control, not
  on press. Moving off while holding the pointer cancels the pressed appearance;
  moving back restores it. A focused button responds to Space, with Escape
  cancelling an in-progress Space press.
- Tab enters an option-button group; arrow keys move and select within it.
  Ctrl+arrow can move focus without changing the choice.
  Clicking an already selected option does not toggle it off. Independent
  checkboxes are individually reachable with Tab and toggle with Space.
- A mixed-value checkbox represents a property whose selected objects disagree.
  A mixed → checked → unchecked → mixed cycle can apply: choosing the
  mixed state leaves the objects' original values unchanged. This is not a
  requirement for ordinary binary checkboxes and is not a claim that the
  current `Checkbox` supports mixed values.
- A single-selection list supports arrow, Home, End, Page Up/Down, and timed
  text navigation; navigation changes its selection. A drop-down list retains
  its pre-open value when Escape closes it, but preserves an in-list selection
  when the user closes it by navigating away. Check opening, keyboard
  navigation, commit, and cancellation for controlled and uncontrolled uses.
- Validate near the point of entry when practical. On a failed commit, keep the
  dialog open, explain the problem, and return focus to the invalid field when
  appropriate. Focus, selected, pressed, mixed, and disabled states must remain
  distinguishable.

### Control-specific review checks

- **Command button:** focus moves on press; release over the button invokes the
  action, release elsewhere cancels it. Space follows the same press/release
  model. A context menu for a control does not itself activate that control.
- **Single-selection list:** arrow, Home, End, Page and timed text matching move
  and select. If nothing is selected, the first navigation is resolved from the
  empty state rather than treating an arbitrary entry as already selected.
- **List view:** large and small icon, list, and details presentations share the
  same objects but differ in arrangement. Provide selection, navigation and
  context actions consistently across the views; use the selection model in
  [menus and selection](menus-and-selection.md).
- **Editable combo:** typing and the list remain related: typed text can move
  to the nearest list match, and choosing a list item updates the field. The
  text field and list have different arrow-key responsibilities. Escape on an
  open drop-down restores its pre-open value; navigating away keeps a selection
  made in the list. Do not apply these commit rules blindly to an unrelated
  menu or noneditable list.
- **Spin box:** text input and increment/decrement buttons operate on the same
  value; focus belongs to the field, and Up/Down adjust it. Wrapping at a
  boundary is a historical recommendation, not a universal rule for every
  numeric domain.
- **Slider:** clicking the track or dragging the thumb changes the value, and
  arrow keys adjust it while focused. A scroll bar navigates a viewport and
  must not be substituted for a value slider.
- **Tabs:** click selects a page and moves focus; focused tabs use arrow keys.
  Ctrl+Tab and Ctrl+Page Up/Down can also change pages.
  Preserve pending edits when moving between property pages.
- **Tooltip:** show after a delay, dismiss on leaving or activating the target,
  and keep it inside the available display area. Once a tooltip is visible,
  moving to another tooltip-bearing control may display the next one without
  repeating the full initial delay. Tooltip text supplements accessible names.

## Dialog measurements

Dialog controls and spacing can be measured in dialog units (DLUs), derived
from system font metrics: a horizontal DLU is one quarter of the average
character width and a vertical DLU is one eighth of its height. Typical advice
includes a 50 × 14 DLU command button, 7 DLU margins, 4 DLU between related
controls, and 7 DLU between unrelated groups. Toolbar sizes are specified in
pixels instead. These are historical design references, not CSS pixel values or
proof that a particular Windows 98 dialog used those dimensions. Compare the
target system's font, scaling, and rendered bounds before changing shared
metrics, and allow room for localization and longer labels.

## Sunken field bevel

Input fields use the etched inset frame (`--shadow-border-field`), with left
breathing room for pixel text (avoid placing glyphs flush against the 1px inset;
prefer at least `pl-1`/`pl-2`). See [ADR 0008](../adr/0008-pixel-font-clipping-safety.md).

## Address bar (Explorer)

The Explorer address bar is a **`Select`** (an editable combobox in Windows 98),
not a bespoke field with a hand-rolled dropdown glyph:

- Use `SelectTrigger` for the field — it renders the standard Win98 dropdown
  arrow affordance and the sunken frame at the canonical 21px height. Place the
  location icon and the current path text inside it.
- Use `SelectContent` / `SelectItem` for the drop-down list of navigable
  locations, indented to mirror the namespace hierarchy.
- Do not re-create the dropdown button as a raised `div` + inline SVG; that
  drifts from the real control's arrow, sizing, and pressed states.
