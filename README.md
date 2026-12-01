<img src="assets/AppIcon.png" width="128" alt="CleanKeys Icon" />

# CleanKeys

[![macOS 13.0+](https://img.shields.io/badge/macOS-13.0%2B-000000?logo=apple&logoColor=white)](https://www.apple.com/macos/)
[![Swift](https://img.shields.io/badge/Swift-5%2B-F05138?logo=swift&logoColor=white)](https://swift.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A lightweight, single-file native macOS menu bar utility that temporarily freezes keyboard input so you can clean your keyboard without triggering stray keystrokes or shortcuts. Works on all Macs (Apple Silicon M1–M5 & Intel).

**Website:** https://monowarhusain.github.io/CleanKeys/

---

## Why CleanKeys?

Wiping down a MacBook or external keyboard while your Mac is awake triggers random typing, window switches, brightness changes, and accidental shortcuts. CleanKeys intercepts and drops keyboard input at the session level while leaving your trackpad and mouse active so you can unlock at any time.

### What It Locks
- Standard key presses (`keyDown`, `keyUp`)
- Modifier keys (`flagsChanged`: Command, Option, Control, Shift, Caps Lock)
- System-defined media, volume, and brightness keys (`NX_SYSDEFINED`, event type `14`)

### macOS Hardware Limitation
CleanKeys operates as a standard user-space macOS application. By design in macOS, **the physical Power / Touch ID button** is handled directly by the hardware/kernel below the session event stream and cannot be intercepted or blocked by any user-space app. Avoid pressing down firmly on the Touch ID / Power key while cleaning.

---

## Privacy & Security First

Accessibility apps can inspect system-wide input, so CleanKeys is built to be small enough to read in full before running:

- **100% Offline:** Uses only `AppKit`, `ApplicationServices`, and `CoreGraphics`. Zero network frameworks, zero analytics, zero telemetry.
- **Zero Keylogging:** CleanKeys never reads, stores, or logs key codes, characters, or active applications.
- **Direct Source Audit:** The entire event-filtering logic lives in [`main.swift` (lines 123–168)](main.swift#L123-L168), where the `CGEventTap` callback checks only the event type and returns `nil` to drop it.
- **Full Transparency:** See [SECURITY.md](SECURITY.md) for verification commands (`otool -L`) and teardown details.

---

## Features

- **Menu Bar Only (`LSUIElement`):** Lives in the macOS menu bar (`NSStatusBar`) with no Dock icon.
- **Clear Lock State:** Displays a `keyboard` SF Symbol icon when unlocked and switches to `lock.fill` with a `Locked` label when active.
- **Trackpad-Friendly Unlock:** Locking displays a small, draggable, always-on-top floating window (`NSPanel`) across all Spaces and full-screen apps with a large **Unlock Keyboard** button.
- **Simple Controls:** Menu actions for **Lock Keyboard**, **Unlock Keyboard**, and **Quit**.
- **Accessibility Check:** Prompts via `AXIsProcessTrustedWithOptions` on launch or lock and provides a direct button to open Accessibility settings if permission has not been granted.
- **Fail-Safe Teardown:** Automatically disables and invalidates the event tap on unlock, app quit, `deinit`, and termination signals (`SIGINT`, `SIGTERM`, `SIGHUP`).
- **No Xcode Project Needed:** Single-file Swift source compiled directly with `swiftc`.

---

## Installation & Build from Source

Requires macOS 13.0+ (Universal `arm64` + `x86_64`) and Xcode Command Line Tools (`xcode-select --install`).

```bash
git clone https://github.com/MonowarHusain/CleanKeys.git
cd CleanKeys
./build.sh
open CleanKeys.app
```

`./build.sh` compiles `main.swift` with release optimization (`-O`), generates `CleanKeys.app/Contents/Info.plist` (`com.imono.cleankeys`, `LSUIElement = true`), verifies the plist and bundle signature, and ad-hoc signs `CleanKeys.app` so macOS remembers your Accessibility grant across launches.

To install it in your Applications folder:

```bash
cp -R CleanKeys.app /Applications/
open /Applications/CleanKeys.app
```

---

## Granting Permissions

macOS requires **Accessibility** access to filter keyboard events across apps:

1. Launch **CleanKeys** (or click **Lock Keyboard** from the menu bar icon).
2. When prompted, open **System Settings → Privacy & Security → Accessibility**.
3. Enable the toggle next to **CleanKeys** (if CleanKeys is not listed, click `+` and select `CleanKeys.app`).
4. Click **Lock Keyboard** from the menu bar to start cleaning.

> **Note:** If you rebuild `CleanKeys.app` with `./build.sh`, the ad-hoc signature changes. If macOS stops honoring the previous grant, toggle CleanKeys off and back on (or remove and re-add it) in **System Settings → Privacy & Security → Accessibility**.

---

## Architecture

CleanKeys consists of a single controller (`CleanKeysController` in [`main.swift`](main.swift)):

1. **Menu Bar & Lifecycle:** Configures `NSApplication` as an `.accessory` app, installs `DispatchSource` handlers for `SIGINT`/`SIGTERM`/`SIGHUP`, and builds the `NSStatusItem` menu.
2. **Event Filtering (`CGEventTap`):** When locked, `CGEvent.tapCreate` installs an active filter (`.cgSessionEventTap`, `.headInsertEventTap`, `.defaultTap`) matching only `keyDown`, `keyUp`, `flagsChanged`, and event type `14`. The callback returns `nil` for those event types so CoreGraphics discards them before delivery to any app, while mouse and trackpad events pass through unaffected.
3. **Timeout Recovery & Teardown:** If macOS disables the tap due to `.tapDisabledByTimeout` or `.tapDisabledByUserInput`, the callback re-enables it only while `isLocked` is `true`. Unlocking or exiting calls `CGEvent.tapEnable(..., enable: false)`, `CFMachPortInvalidate`, and removes the `CFRunLoopSource`.

---

## License & Author

Released under the [MIT License](LICENSE).

Authored by **Monowar Husain**.
