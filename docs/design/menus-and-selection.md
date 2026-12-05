# Menus and selection

The historical source identified in [the design index](README.md) provides
guidance for Windows 98 and Windows 2000. The summaries are design guidance;
verify the specific application and control before asserting that they describe
its actual Windows 98 behavior.

## Selection

- Keep selection scopes independent: selecting objects in one window need not
  clear another window's selection. Where multi-selection is supported, Ctrl
  toggles individual items and Shift extends a range from its anchor. Range
  changes should not inadvertently clear unrelated disjoint selections; support
  keyboard alternatives appropriate to the control.
- Right-clicking an existing selection opens its menu without discarding the
  selection. Right-clicking an unselected item ordinarily selects it first;
  blank container space opens the container's menu.
- Selection, input focus, and inactive-window appearance are distinct. Some
  controls retain a visible selection while unfocused; do not apply one rule to
  every control. See [icons.md](icons.md) for the current tile limitation.

## Menus

- Context menus contain relevant, frequent actions for the current selection or
  container. They should not be the only way to reach an operation. Provide
  keyboard access such as Shift+F10 or the Application key, and keep menus within
  the available display area. With keyboard invocation, use the selection's menu,
  or the container's menu when no item is selected. Escape or an outside click
  dismisses the menu.
- Use an ellipsis when a command needs more information before it can complete:
  for example, Save As or a Print command that asks for settings. Do not add one
  merely because a window opens: Properties and About are counterexamples.
  Evaluate the command's actual intent and context.
- Use check indicators for independent toggles and radio indicators for
  mutually exclusive choices. Keep the indicator gutter aligned across rows
  ([ADR 0012](../adr/0012-window-chrome-metrics.md)).
- Keep temporarily unavailable commands visible and disabled when that helps
  users understand the available operations; remove entries that no longer
  apply to the context. Where practical, explain why a command is disabled.
- Provide distinct access keys within a menu or dialog where possible; preserve
  familiar shortcuts and do not rely on shortcuts as the only access path.
  Check keyboard opening, navigation, submenu traversal, dismissal, and focus
  restoration.
