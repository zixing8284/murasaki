# Input and transfers

These are project interaction rules, not a specification of every Windows 98
application. Check the target surface before treating an optional convention as
mandatory.

## Input and focus

- Pointer position, keyboard focus, active window, selection, and a pending
  gesture are different pieces of state. Changing one does not automatically
  clear the others. Make focus visually discernible and expose it to assistive
  technology.
- Provide keyboard routes to the same basic tasks as pointer gestures. Tab and
  Shift+Tab traverse controls; arrows operate within suitable groups. The
  focused control retains keys needed for its own operation.
- Whether navigation selects immediately or only moves focus depends on the
  context. Use Space as a selection key when selection is explicit and
  Shift+navigation for extending a contiguous selection. Shift+F8 can provide
  an optional add mode for making disjoint selections.
  Do not assume all lists or the current playground implement add mode.
- Let a user cancel a pending operation with Escape when the context supports
  cancellation; do not make Escape undo an operation already committed.

## Clipboard and drag

- Make basic transfer possible without dragging. Cut and Copy prepare a source;
  Paste acts at the destination. A pending Cut is not the same as a completed
  move: distinguish it until Paste completes or the clipboard changes.
- On a primary-button drag, the destination determines the default operation
  from the object and context; Move is common, but Copy or another operation can
  be appropriate. Do not assume all folder or cross-volume cases share one
  default. Show operation and valid/invalid target feedback.
- Secondary-button drag can offer a destination-specific menu on release, so
  the user can choose among supported operations or cancel. A drop into an
  inactive window can activate it; merely hovering over it is not the same as
  committing the drop.
- Escape cancels an in-progress transfer. Dropping onto the source itself
  cancels the operation. Do not mutate data until a valid destination commits
  the transfer.

The playground's shell-level gesture ownership and visual hit testing are
defined in [ADR 0011](../adr/0011-playground-shell-input-manager.md). That seam
is a browser adaptation, not a claim about the implementation of Windows 98.
