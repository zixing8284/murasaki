---
name: windows-98-fidelity
description: Research, implement, or review Windows 98-style UI and interactions in the React 98 library and playground, using version-aware evidence and behavior-first verification.
---

# Windows 98 UI fidelity

Use this skill when designing, implementing, or reviewing Windows 98 components,
desktop surfaces, dialogs, menus, or interaction behavior. Fidelity includes
state transitions, keyboard and pointer input, and theme behavior, not just
beveled visuals.

## Evidence before implementation

1. Identify the specific Windows version, feature, surface, and state. Windows
   95, 98, 2000, XP, and 7 share concepts but are not interchangeable. Distinguish
   a general recommendation from what a particular Windows 98 application
   actually did.
2. Read the relevant repository design page and ADR first
   (`docs/design/README.md`); inspect the shared component or shell primitive
   before adding code. Existing project conventions apply unless explicitly
   changed.
3. Prefer dated Windows 98 documentation and reproducible observations from a
   legitimate Windows 98 installation. Record edition, application, theme,
   screen size, input, and resulting states when using an actual reference.
   Contemporary Windows 95/NT or 2000 documentation is supporting evidence, not
   proof of every 98 detail.
4. Microsoft Win32 documentation can clarify longstanding APIs, and Microsoft
   UX guides can clarify general design. Their current pages may describe newer
   Windows; the Windows 7 guide explicitly says so. Verify compatibility before
   treating any layout, value, or interaction as Windows 98 behavior.
5. If the original is unavailable, state what is unknown, make the smallest
   reasonable approximation, and label project-specific behavior as such. Never
   invent exact colors, thresholds, coordinates, or claim a full reproduction
   from a single screenshot. Cite the source and version in relevant design docs.

## Reference map

- **1995, Windows 95/NT:** *The Windows Interface Guidelines for Software Design*,
  ISBN 9781556156793. [Catalog and restricted lending record](https://archive.org/details/windowsinterface00micr).
  Useful historical context; not a Windows 98-specific specification.
- **1999, Windows 98/2000 era:** *Microsoft Windows User Experience*, ISBN
  9780735605664. [Catalog and restricted lending record](https://archive.org/details/microsoftwindows00micr_0).
  A user-supplied 2001 PDF titled *Official Guidelines for User Interface
  Developers and Designers* identifies itself with the work and explicitly
  covers Windows 98 and 2000; its exact relationship to the printed edition is
  unverified. The design pages summarize relevant guidance without requiring a
  local copy. Its recommendations are not proof of a specific application's behavior.
- **Win32 behavior:** [Dialog keyboard and default processing](https://learn.microsoft.com/en-us/windows/win32/dlgbox/dlgbox-programming-considerations),
  [list-view state](https://learn.microsoft.com/en-us/windows/win32/api/commctrl/nf-commctrl-listview_setitemstate),
  and [property-sheet buttons](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/bb226808(v=vs.85)).
  These online references are not themselves a dated Windows 98 snapshot.
- **System color pairs:** [Microsoft's system-color explanation](https://devblogs.microsoft.com/oldnewthing/20071212-00/?p=24203)
  (2007); [desktop label contrast explanation](https://devblogs.microsoft.com/oldnewthing/20040526-00/?p=39173)
  (2004). Neither provides a Windows 98 pixel-level rendering specification.
- **Later supplementary guidance only:** Microsoft's
  [Windows 7 property windows](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-property-win),
  [menus](https://learn.microsoft.com/en-us/windows/win32/uxguide/cmd-menus),
  and [keyboard](https://learn.microsoft.com/en-us/windows/win32/uxguide/inter-keyboard).
  Do not import Windows 7-specific visuals or blanket rules into a 98 replica.

For copyrighted books, use a legal copy or authorized loan. Record actionable
findings in your own words in the relevant design page so future contributors
can apply them without access to the source; identify the source and evidence
limits without relying on local page references. Do not copy book text, images,
fonts, or icons into the repository without appropriate rights.

## Design and interaction checklist

### Windows and dialogs

- Determine whether a window is primary, modeless, modal to an owner, or a
  property sheet. Do not turn every secondary window into a modal dialog.
- Modal children block their owner, not unrelated apps. Use the existing
  `ModalWindowHost` and `ModalWindow` seam for playground owned dialogs rather
  than custom portals or placement. Test activation, Escape, close, focus
  transfer/return, and opening and dragging near every desktop edge.
- Keep windows and command bars usable at the supported minimum resolution;
  follow ADRs 0014 and 0015. This desktop-containment safety net is a project
  requirement, not evidence that every Win98 window behaved identically.
- For property sheets, model pending and committed values separately. OK applies
  pending values and closes; Apply commits without closing; Cancel discards only
  changes since the last apply. Historical guidance recommends considering a
  save/discard prompt on title-bar close, rather than treating it as Cancel; the
  target dialog may differ. Live previews must revert pending values on cancel.
  Test across tabs and owned dialogs, not just a single control. See
  `docs/design/windows-and-dialogs.md`.
- Put sheet-wide commands in the shared command bar; controls that affect only
  one page belong to that page. Confirm actual button order and labels from the
  target application before changing an existing reproduction.

### Menus and keyboard

- Use the library's menu primitives and shared indicator gutter. Model a
  one-of-many choice with radio items and independent settings with checkboxes;
  keep selection state and displayed indicators synchronized.
- Distinguish mnemonic/access keys from shortcut keys. Menus must be usable by
  keyboard as well as pointer; verify open, navigation, activation, dismissal,
  submenu traversal, disabled items, and focus restoration for the target.
- Review context-menu selection and command ellipses against
  `docs/design/menus-and-selection.md`; opening a window alone does not require
  an ellipsis.
- In dialogs, verify Tab/Shift+Tab order, arrow navigation within applicable
  groups, visible focus, default action, and Escape. Do not globally intercept
  Enter or arrows when a focused control needs them. Use native semantics and
  accessible names while preserving the intended classic behavior.

### Controls, selection, and themes

- Compose the existing `@murasaki-io/react98` controls in playground windows.
  Preserve their shared metrics, bevels, states, cursor semantics, and theme
  variables rather than implementing a separate look per application.
- Treat selected, focused, inactive, disabled, pressed, and hovered states as
  distinct where the target control supports them. Do not assume that selection
  always implies focus, or that a dotted focus rectangle belongs on every
  selected item. Check control type and `LVS_SHOWSELALWAYS`-like behavior against
  the target before specifying inactive selection.
- Pair each system foreground with its matching background: e.g. highlight
  text with highlight, window text with window, and button text with button
  face. Never hard-code navy/white as the only selection colors across themes.
- For desktop labels, distinguish background color from text color and wallpaper.
  The 2004 Microsoft explanation describes choosing black or white from the
  system desktop color, not sampling individual wallpaper pixels; it does not
  establish the exact Windows 98 threshold. The playground's separate wallpaper
  label-background setting is a project extension, not a verified native control.
  See `docs/design/icons.md` for current behavior.
- Check raised versus sunken surfaces, clipping, label truncation, long text,
  high-contrast/custom themes, whole-pixel positioning, and the project's font
  rules. Avoid introducing extra loads, repeated measurement, or per-icon state
  for values that can be shared on the desktop.
- Historical dialog-unit measurements depend on font metrics and cannot be
  copied directly as CSS pixels. See `docs/design/fields-and-inputs.md`.

### Verification and reporting

- Write focused browser tests for changed behavior and boundary cases: initial,
  focused/selected, disabled, cancelled/applied, other themes, and small work
  areas as applicable. Assert computed styles and user-visible outcomes rather
  than class strings alone.
- For visual fidelity, compare the same state and dimensions with a dated
  reference or a real system; check interaction before and after the screenshot.
  A build or screenshot alone cannot prove keyboard, modal, or rollback behavior.
- Follow the repository's validation sequence. In the final report distinguish
  verified Win98 facts, project extensions, approximations, and any unverified
  cases. Do not present later Windows design guidance as a 98 specification.
