# Desktop Themes and Display Properties

Covers the division of responsibility, shared state, and Windows 98 fidelity
boundaries between `Desktop Themes` and `Display Properties`.

## Verified Windows 98 behavior

The distinctions below reflect Windows 98 (4.10.1998 / SE) and Microsoft Plus!
for Windows 98, distinguished from later Windows releases (ME / 2000 / XP):

- **Separate Control Panel applications:**
  - **Display Properties (`desk.cpl`)** manages individual display settings. In
    Windows 98 it had no `Themes` tab (the `Themes` tab in Display Properties
    was introduced in Windows ME and carried into Windows XP). Its six tabs were
    `Background`, `Screen Saver`, `Appearance`, `Effects`, `Web`, and `Settings`,
    opening on `Background` by default.
  - **Color Schemes vs. Desktop Themes:** The named UI color schemes
    (`Windows Standard`, `Brick`, `Desert`, `Eggplant`, `Lilac`, `Maple`,
    `Marine`, `Plum`, `Pumpkin`, `Rainy Day`, `Red, White, and Blue`, `Rose`,
    `Slate`, `Spruce`, `Storm`, `Teal`, `Wheat`) belonged in **Display Properties
    → `Appearance`**, where they change window/menu/title-bar/desktop colors.
  - **Desktop Themes (`THEMES.EXE` / Control Panel → `Desktop Themes`)** is a
    separate non-resizable window that applies bundled `.theme` schemes
    combining up to 8 components: `Screen saver`, `Sound events`,
    `Mouse pointers`, `Desktop wallpaper`, `Icons`, `Colors`,
    `Font names and styles`, and `Font and window sizes`.
- **Shared underlying system state:**
  - Applying a Desktop Theme does not maintain a private desktop copy. It writes
    into the same underlying wallpaper, system color / desktop background color,
    desktop icon, and mouse pointer settings that Display Properties and Mouse
    Properties read and write.
  - Selecting a theme in Desktop Themes updates only the left preview pane (3
    desktop icons: `My Computer`, `Network Neighborhood`, `Recycle Bin`; and 3
    overlapping miniature windows: `Inactive Window`, `Active Window` with
    `Normal / Disabled / Selected / Window Text`, and `Message Box` with
    `Message Text` and `OK`; no taskbar). Clicking `Cancel` leaves the live
    desktop unchanged.
  - Clicking `OK` or `Apply` applies only the components whose `Settings`
    checkboxes are checked (for example, unchecking `Desktop wallpaper`
    preserves the existing wallpaper set in Display Properties).
  - Modifying wallpaper, desktop color, icon label color, or Appearance color
    scheme in **Display Properties** and committing via `OK` / `Apply` marks the
    current desktop as customized, so **Desktop Themes** displays
    `Current Windows settings` in its dropdown and previews the live desktop
    combination. `Save As...` is enabled for `Current Windows settings`, loaded
    `.theme` files, or customized selections; `Delete` is enabled only for
    user-saved custom themes.

## Murasaki implementation conventions

- **Display Properties** (`packages/playground/src/directory/system/display-properties/`):
  - Uses `Background` (default tab), `Appearance`, and `Effects` (no `Theme` tab).
  - Houses the 19 `@murasaki-io/react98` UI color schemes (`Scheme:` selector +
    live non-committed Appearance preview + swatch readout) in `Appearance`, and
    isolates the playground's `Display & Effects` and `CRT Monitor` controls
    (gradient title bars, CRT monitor frame, full-screen toggle, CRT tuning) in
    its own `Effects` tab.
- **Desktop Themes** (`packages/playground/src/directory/system/desktop-themes/`):
  - Registered under `Start → Settings → Desktop Themes` and
    `My Computer → Control Panel → Desktop Themes`.
  - Ships 17 built-in Windows 98 / Plus! desktop themes ported from `win98-web`
    (`Windows Default`, `Windows 98`, `The 60's USA`, `Baseball`,
    `Dangerous Creatures`, `Inside your Computer`, `Jungle`,
    `Leonardo da Vinci`, `More Windows`, `Mystery`, `Nature`, `Science`,
    `Space`, `Sports`, `The Golden Era`, `Travel`, `Underwater`) with exact
    `[Control Panel\Colors]` palettes, theme wallpapers under
    `public/wallpaper/themes/`, 16px/32px desktop icon sets under
    `public/icons/theme-icons/`, and 16 complete theme cursor schemes under
    `public/cursor/themes/` (also selectable in `Mouse Properties`).
  - Supports loading classic `.theme` INI files (`<Load Theme>`), saving and
    deleting custom themes (`Save As...`, `Delete`) via owned `ModalWindow`
    dialogs ([ADR 0015](../adr/0015-modal-child-windows.md)), selective
    `Settings` checkbox application, and a `Pointers, Sounds, etc...` preview
    dialog.

## Known approximations and scope limits

- **Window chrome:** Desktop Themes omits the Maximize button and keeps
  Minimize and Close (rather than rendering a disabled Maximize button as in
  `win98-web`'s `$Window`), matching the playground's non-resizable window
  conventions and ADR 0014 desktop containment.
- **Supported vs. stubbed Settings checkboxes:** `Colors`, `Desktop wallpaper`,
  `Icons`, and `Mouse pointers` apply live system state across the desktop,
  Explorer, Mouse Properties, and Display Properties. `Screen saver`,
  `Sound events`, `Font names and styles`, and `Font and window sizes` remain
  toggleable in the Windows 98 `Settings` group box, but screensavers, system
  sound playback, and font/window metric scaling are not implemented in this
  playground build.
- **Animated cursor (`.ani`) approximation:** Browsers do not natively animate
  `.ani` files in CSS `cursor: url(...)`. For the 14 themes whose Busy / Working
  cursors in `win98-web` were `.ani` files, the first cursor frame was extracted
  into static `.cur` files (`busy.cur` and `working.cur`) so all 15 pointer roles
  per theme work in Chromium without fallback flicker.
- **Desktop label contrast in previews:** Without a wallpaper, preview icon
  labels choose black or white from the solid desktop background color. Over a
  wallpaper, preview icon labels stay white with a subtle dark text shadow so
  labels remain readable over bright wallpapers such as `Windows 98`.
- **`.theme` file loading:** Parses `[Control Panel\Colors]` and
  `[Control Panel\Desktop]` and matches known bundled theme wallpapers and icon
  sets by name; arbitrary local file paths referenced inside external `.theme`
  files cannot be loaded from the user's local filesystem.
