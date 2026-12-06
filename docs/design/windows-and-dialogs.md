# Windows and dialogs

These are design recommendations; check the target application before treating
them as observed Windows 98 behavior.

## Primary windows

- Activating a window makes it the keyboard-input destination and normally
  brings it and its dependent windows forward. Preserve its previous selection
  and restore focus when reactivated; activation is not a request to discard
  the document's selection.
- Moving or resizing an inactive window activates it. Moving must not itself
  alter document content. Outline and live redraw can depend on system settings;
  neither is a universal visual requirement.
- Minimize hides the primary window but leaves its taskbar representation.
  Maximize uses the available work area by default and offers Restore in place
  of Maximize. Restore returns to the previous placement and size. Shell
  containment beyond this is governed by [ADR 0014](../adr/0014-window-fit-and-dialog-command-bar.md).
- Closing a primary window closes dependent secondary windows. When pending
  changes are not automatically saved, offer save, discard, or cancel the
  close; do not silently discard. The appropriate action depends on the object.
- Scrolling ordinarily changes the viewport, not the selection or focus. See
  [scrolling](scrolling-and-feedback.md).

## Secondary windows

- Choose modeless or owner-modal behavior for the task; do not make every
  secondary window modal. A modeless window permits switching back to its owner
  and suits repeated tasks such as Find. Use modality when a command needs
  information or interaction must pause until a condition is resolved. An
  owner-modal dialog blocks its owner, not unrelated applications; use the
  playground modal seam ([ADR 0015](../adr/0015-modal-child-windows.md)).
- A dependent secondary window normally closes with its owner and hides when the
  owner is minimized. Independent windows, such as a desktop object's property
  sheet, need not follow a primary window's lifecycle. Check activation and
  focus restoration in each case.
- Show an owned input dialog near its owner and fully visible on first opening.
  Remember a user's moved position where appropriate, adjusted for display
  changes; this is not a claim that the
  current modal seam persists positions. Desktop containment throughout dragging
  is a project requirement, not a historical assertion.
- Keep command bars usable at the supported minimum resolution. The project's
  size cap and pinned footer are safety nets, not proof of native Windows 98
  window boundaries ([ADR 0014](../adr/0014-window-fit-and-dialog-command-bar.md)).

## Property sheets

- Keep pending changes across pages. Sheet-wide OK applies and closes; Apply
  applies and stays open; Cancel discards only changes since the last Apply.
  Place sheet-wide commands outside the pages, and page-specific actions within
  their page.
- Do not assume the title-bar Close action always means Cancel. Consider an
  apply/discard prompt for pending property changes.
  A prompt can apply, discard, or cancel the close; with no pending changes,
  simply close. Verify the target application before choosing its behavior.
- A preview may show pending changes, but Cancel must restore any uncommitted
  live changes. Test edits on multiple pages, Apply followed by Cancel, and
  interactions with owned dialogs.
- Make keyboard order follow the visual grouping: Tab advances, Shift+Tab
  reverses, and arrows navigate within applicable groups. Enter normally
  activates the default action and Escape cancels. A focused command button may
  temporarily become the default; a control needing Enter, such as a multiline
  editor, must retain it. Do not make an irreversible action the default merely
  for convenience.

## Messages

- Use a message box when a condition needs attention or a decision, not as the
  default for routine status. Identify its originating document or application
  so the source is clear in a multi-window environment.
- Offer actions that match the decision: acknowledgment for information,
  explicit alternatives for a choice, and Cancel only when abandoning the
  operation can actually be supported. Prefer a safe default for destructive
  operations. Enable the title-bar close affordance when the message includes a
  Cancel action.
- Describe the problem and a practical next step in user-facing terms; don't
  require the user to infer a solution from an internal error code. Historical
  icon recommendations are design guidance, not proof of the icon used in
  every individual Windows 98 message box.
- The playground's Outlook Express uses an owner-modal message for send results,
  with distinct success and error icons. This is a project-specific approximation,
  not a verified reproduction of a Windows 98 Outlook Express message.
