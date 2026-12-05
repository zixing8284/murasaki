# Interaction model

These are shared design rules for the playground and component library. They
describe intended behavior, not a claim that every rule is implemented or that
every Windows 98 application behaved identically. Surface-specific exceptions
and project approximations are identified in the linked pages.

## Core principles

- **Keep the user in control.** Prefer responsive, cancelable interactions and
  honor user settings. Make restrictive modes apparent and provide an exit.
- **Keep input state separate.** Pointer position, keyboard focus, active
  window, selected objects, and a pending gesture are distinct. Expose keyboard
  focus visually and accessibly. See [menus and selection](menus-and-selection.md).
- **Selection belongs to a scope.** Changing selection in one window normally
  leaves other windows' selections intact. An unmodified selection replaces
  the selection in its own scope; Ctrl toggles individual objects and Shift
  adjusts a range from its anchor where multi-selection is supported.
- **State and appearance are separate.** Preserve selection when a window
  becomes inactive, even if its highlight is hidden or distinguished. An
  operated-on selection can remain visible while its menu is open. See
  [icons](icons.md#label) for the playground's current approximation.
- **Empty space is a target too.** A plain press on a selection surface's
  background clears its active selection and can begin a marquee. Starting a
  drag on an existing selection can instead begin a transfer.
- **Right-click is contextual.** Preserve an existing selection when invoking
  its context menu; otherwise select the target first. Blank container space
  gets the container menu. Escape and an outside primary click close the menu.
  Delivery of that click to an underlying target is surface-specific and
  remains unverified for the original Start menu.
- **Commands need keyboard routes.** Provide focus navigation, conventional
  shortcuts and menu access alongside pointer operations. Select and activate
  are distinct; control-specific behavior can override general keys. Browser
  or operating-system shortcuts may not be available to the playground.

## Related rules

- **Menus, lists and trees:** [menus and selection](menus-and-selection.md),
  [fields](fields-and-inputs.md), and [tree view](tree-view.md).
- **Keyboard, gestures and transfers:** [input and transfers](input-and-transfers.md)
  and [ADR 0011](../adr/0011-playground-shell-input-manager.md).
- **Windows and dialogs:** [windows and dialogs](windows-and-dialogs.md) and
  [ADR 0015](../adr/0015-modal-child-windows.md).
- **Scrolling and feedback:** [scrolling and feedback](scrolling-and-feedback.md).
- **Theme, dimensions and accessibility:** use paired foreground/background
  colors, expose focus, and avoid relying on color or sound alone. Dialog units
  depend on font metrics and are not CSS pixels. See [fields](fields-and-inputs.md)
  and [icons](icons.md).
- **Views and compound content:** keep view commands associated with the view
  they affect, and allow keyboard navigation between panes. Embedded content is
  independent of its original; linked content retains a connection to its source.
- **Shell integration:** preserve a clear distinction between user-created data
  and application files, avoid adding desktop shortcuts without the user's
  choice, and reserve notifications for important changes.

## Known playground gaps

- My Documents currently models one selected path, not extended selection and
  keyboard navigation.
- Inactive tile colors and Start-menu outside-click pass-through are project
  approximations, not verified details of the original surfaces.
- Keeping the operated-on selection visible while its menu is open needs
  explicit attention in future interaction work.
