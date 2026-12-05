# Windows and dialogs

The historical source identified in [the design index](README.md) provides
guidance for Windows 98 and Windows 2000. The summaries below are design
recommendations; check the target application before treating them as observed
Windows 98 behavior.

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
  The historical guide suggests remembering a user's moved position where
  appropriate, adjusted for display changes; this is not a claim that the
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
- Do not assume the title-bar Close action always means Cancel. The guide
  recommends considering an apply/discard prompt for pending property changes.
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
