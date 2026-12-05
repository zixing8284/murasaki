# Menus and selection

These rules describe intended behavior. Verify the specific application and
control before asserting exact Windows 98 behavior.

## Selection

- The shared selection-scope and appearance rules, including the menu
  exception, are summarized in the [interaction model](interaction-model.md).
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
  every control. See [icons.md](icons.md) for the tile approximation.
- In the playground, desktop and Explorer each own their selection; transferring
  focus to another surface does not clear it. A blank click clears the selection
  of the surface clicked. A selection scope uses the highlight color only while
  it has input focus and its window is active; otherwise it uses
  button-face/button-text. Only the focused item in an active scope has a
  dotted focus rectangle. This is a shared project approximation, not an
  observation of the exact Win98 Explorer or desktop settings. Win32 documents
  [list-view selection visibility](https://learn.microsoft.com/en-us/windows/win32/controls/list-view-window-styles)
  as control-style-dependent; it does not establish which style those Win98
  surfaces used.

### Selection transitions

These are historical design recommendations for a selection-capable surface,
not claims that every current playground view supports them:

| Input and starting state | Intended result |
| --- | --- |
| Primary press on an unselected item | Begin a new selection at that item and replace the old selection in the same scope. |
| Primary press on a selected item | Preserve the selection while deciding whether the gesture becomes a drag; a stationary release may retain the set or narrow it, depending on context. |
| Ctrl + primary press | Toggle the target without discarding unrelated selected items; establish a new anchor. |
| Shift + primary press | Adjust the range from the existing anchor; keep unrelated disjoint selections outside that range. |
| Primary press on blank space | Clear the unmodified selection in that scope; dragging may start a marquee. |
| Secondary click on a selected item | Keep the selection and show commands for that selection. |
| Secondary click on an unselected item | Establish a selection at that item, normally replacing the current one, then show its menu. |
| Secondary click on blank space | Show the container's menu, rather than an item menu. |
| Move focus to another window | Preserve selection data; normally hide or distinguish inactive-window selection appearance. |
| Reactivate the original window | Restore its earlier selection and focus instead of creating a new selection. |

For modified drags, remember the modifier at gesture start and keep the operation
consistent until release, even if the user releases the modifier first. Use
either intersection or full enclosure for marquee hit-testing, with visible
feedback for the chosen policy. A double-click generally runs
an object's default action; text is a separate context where it can select a
word. See also [input and transfers](input-and-transfers.md).

Selection appearance and selection state must not be conflated. Inactive
selection can be hidden or distinguished and restored on reactivation. Keep
the operated-on selection visible while its menu is in use. The playground's
gray inactive tile is an approximation, and its current focus-only styling
does not yet model the menu exception.

### Shared implementation seam

Treat each content surface as the owner of its selected item IDs, anchor, and
focused item. Window activation and temporary menu focus are separate inputs to
presentation; neither should silently delete a surface's selection. Route a
gesture to one visually eligible target, then let that target's selection
policy handle the gesture. Use the existing
[shell input manager](../adr/0011-playground-shell-input-manager.md) for
shell-level gesture ownership and hit testing, not separate document-wide
outside-click handlers for individual icons. This is a project design direction,
not a description of a verified native Windows implementation.

Check the interaction through a surface's public behavior: select multiple
items, switch windows, open and dismiss a context menu, reactivate the original
window, and verify both stored selection and focus feedback. Also test clicks
on empty space and occluded icons, cancellation, keyboard access, and custom
themes. Start-menu outside-click delivery remains an explicit approximation
until an appropriate historical source or observation settles it.

## Menus

- Context menus contain relevant, frequent actions for the current selection or
  container. They should not be the only way to reach an operation. Provide
  keyboard access such as Shift+F10 or the Application key, and keep menus within
  the available display area. With keyboard invocation, use the selection's menu,
  or the container's menu when no item is selected. Escape or an outside click
  dismisses the menu.
- The desktop Start menu is a transient layer, not a modal surface: an outside
  pointer press dismisses it without blocking the destination's normal gesture.
  The Start button itself toggles the menu, and portalled submenus count as
  inside. The mobile Start sheet remains modal. Outside-click dismissal is
  described in this [Windows 98 desktop tutorial](https://iiab.live/modules/en-gcf_learn_2021/edu.gcfglobal.org/en/windows98/the-desktop/1/index.html);
  whether the original Start menu delivered that same click to every underlying
  target remains unverified. The pass-through rule is a project approximation
  until tested on a Windows 98 installation.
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

### Menu interaction

- Pointer activation opens a menu; moving across entries tracks the item under
  the pointer. Choosing an enabled command runs it and closes the menu. A
  press-and-drag gesture from the menu title can choose an item on release.
- Alt or F10 enters menu-bar navigation. Arrow keys move among titles or
  entries, and the menu's access key selects a matching title or command.
  Escape closes the current level first; another Escape exits the menu bar and
  returns focus to the prior content. Do not equate this with the separate
  behavior of every Start-menu implementation.
- A cascading submenu opens after a short pointer hover, with a brief closing
  delay to allow moving into it. Keyboard opening and closing is immediate.
  Parent and descendant panels form one interaction chain even if rendered in
  separate portals.
- A disabled entry remains visibly unavailable and must not run its command.
  Where practical, allow browsing it and explain unavailability, for example in
  a status bar. Whether a particular
  browser primitive supports focusing disabled entries is an implementation
  question; do not make explanatory text the only way to discover the state.
- For keyboard-invoked context menus, use the selection in the current scope,
  even when the focused item is different. If nothing is selected, offer the
  container menu. Shift+F10 and the Application key are the historical access
  paths; browser or host restrictions can limit them.
