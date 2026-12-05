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

The historical guide describes the following behaviors. They are review checks,
not claims that every current component implements them; verify the target
control and version before changing a reproduction:

- A button, option, or checkbox is activated on release over the control, not
  on press. Moving off while holding the pointer cancels the pressed appearance;
  moving back restores it. A focused button responds to Space, with Escape
  cancelling an in-progress Space press.
- Tab enters an option-button group; arrow keys move and select within it.
  The guide also describes Ctrl+arrow moving focus without changing the choice.
  Clicking an already selected option does not toggle it off. Independent
  checkboxes are individually reachable with Tab and toggle with Space.
- A mixed-value checkbox represents a property whose selected objects disagree.
  The guide describes a mixed → checked → unchecked → mixed cycle: applying the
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

## Dialog measurements

The guide measures dialog controls and spacing in dialog units (DLUs), derived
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
