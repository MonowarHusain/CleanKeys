# Changelog

All notable changes to **CleanKeys** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-02

### Added
- Native macOS menu bar utility (`LSUIElement`, no Dock icon) using `NSStatusBar` with SF Symbol state indicators (`keyboard` when unlocked, `lock.fill` + `" Locked"` when locked).
- Session-level keyboard lock via `CGEvent.tapCreate` (`.cgSessionEventTap`, `.headInsertEventTap`, `.defaultTap`) dropping `keyDown`, `keyUp`, `flagsChanged`, and system-defined media/brightness events (event type `14`).
- Automatic `CGEventTap` re-enablement on system timeout/user-input disable events while locked.
- Always-on-top floating `NSPanel` visible across all Spaces and full-screen apps with a trackpad-clickable **Unlock Keyboard** button.
- Menu actions for **Lock Keyboard**, **Unlock Keyboard**, and **Quit**.
- Automatic Accessibility permission check and prompt (`AXIsProcessTrustedWithOptions`) on launch and lock, plus an alert with a direct link to **System Settings → Privacy & Security → Accessibility**.
- Clean event tap teardown on unlock, app quit, `deinit`, and termination signals (`SIGINT`, `SIGTERM`, `SIGHUP`).
- Dependency-free `build.sh` script to compile `main.swift` into `CleanKeys.app`, generate `Info.plist`, and ad-hoc sign the bundle.
- `SECURITY.md`, `CONTRIBUTING.md`, `LICENSE` (MIT), and GitHub issue templates.
