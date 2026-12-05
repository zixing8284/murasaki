# Modal child windows share one shell primitive

## Context

The Color window opened from Display Properties was a bespoke floating window. It
computed its own position from `getBoundingClientRect()` of the owner and container.
Under the fit-mode desktop scale (ADR 0013) those are viewport pixels while `left`/`top`
are logical pixels, so the window opened partly (or fully) off the desktop, and the owner
stayed clickable while the dialog was open. Every future tool window that opens a child
dialog would have repeated this glue.

## Decision

Windows that open owned dialogs use two shell pieces in `shell/window/`, never
per-window positioning, portals or blocking:

- `ModalWindowHost` wraps the owner's content. It resolves the desktop container, the
  owner's stacking/active/minimized state, and makes the owner's content `inert` while
  any modal is open.
- `ModalWindow` is the dialog frame (title bar, close, Escape, drag). It portals into the
  owner's desktop layer, places itself relative to the owner (`offset`) or centered, and
  clamps the initial position in **logical desktop pixels** (dividing viewport deltas by
  the scale from `geometry.ts`). The frame carries `max-w-full max-h-full`, and dragging
  is bounded by the same container, so the dialog is always fully inside the desktop.

An owner-modal dialog blocks its owner until closed; other windows stay usable.
Historical Microsoft guidance distinguishes modal and modeless secondary windows
and recommends limiting modality ([design guidance](../design/windows-and-dialogs.md)).
The desktop containment during
dragging is a project requirement, not a claim about all Windows 98 dialogs.
`DialogWindow` remains the lightweight in-window overlay for simple confirm/alert boxes.

## Consequences

- New dialogs get desktop containment and blocking by using `ModalWindow`; there is no
  per-dialog placement math.
- Do not compute window coordinates from client rects without the scale seam.
