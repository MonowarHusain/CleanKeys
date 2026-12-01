# Security & Privacy Policy

CleanKeys requests **Accessibility** permission on macOS because it is the only public system mechanism that allows a user-space app to block keyboard input across all applications. Because Accessibility permission can also be abused by malicious software (such as keyloggers), this document explains exactly what CleanKeys does and how you can verify it yourself.

## Privacy Guarantees

- **100% Offline:** CleanKeys imports only `AppKit`, `ApplicationServices`, and `CoreGraphics` (`main.swift`, lines 1–3). It makes zero network requests and contains no telemetry, analytics, crash reporters, or auto-updaters.
- **Zero Keylogging or Storage:** CleanKeys never reads, inspects, stores, or logs key codes, characters, modifier states, or window titles. There are no `print()`, `NSLog()`, or file-writing calls anywhere in the application.
- **Active Event Dropping Only:** When locked, CleanKeys creates a `CGEventTap` only for `keyDown`, `keyUp`, `flagsChanged`, and system-defined media/brightness events (`NX_SYSDEFINED`, event type `14`), and immediately returns `nil` from the callback so CoreGraphics discards the event before delivery.
- **Clean Teardown:** The event tap is explicitly disabled (`CGEvent.tapEnable(..., enable: false)`), invalidated (`CFMachPortInvalidate`), and removed from the run loop on unlock, normal quit (`applicationWillTerminate`), `deinit`, and termination signals (`SIGINT`, `SIGTERM`, `SIGHUP`).

## Why Accessibility Permission Is Required

macOS sandboxes keyboard events so applications cannot interfere with input destined for other apps. Creating an active session-level event filter via `CGEvent.tapCreate` with `.cgSessionEventTap`, `.headInsertEventTap`, and `.defaultTap` requires the user to explicitly grant Accessibility access in **System Settings → Privacy & Security → Accessibility**.

Without Accessibility permission, `CGEvent.tapCreate` returns `nil` and CleanKeys refuses to enter the locked state.

## Auditing the Source Code

CleanKeys is intentionally a single-file Swift application (`main.swift`, under 300 lines) so anyone can audit the entire codebase in minutes before building from source:

1. **Framework imports:** Inspect [`main.swift` (lines 1–3)](main.swift#L1-L3) to verify no networking frameworks are linked.
2. **Event mask & tap callback:** Inspect [`main.swift` (lines 123–168)](main.swift#L123-L168) to verify that the callback checks only `type` and returns `nil` without reading `event` fields.
3. **Teardown & signal handlers:** Inspect [`main.swift` (lines 28–43, 182–197)](main.swift#L28-L43) to verify clean tap removal on unlock, quit, and termination signals.

To verify the compiled binary does not link unexpected networking libraries:

```bash
otool -L CleanKeys.app/Contents/MacOS/CleanKeys
```

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `1.0.x` | Yes       |

## Reporting a Vulnerability

If you discover a security or safety issue (for example, a scenario where keyboard input remains blocked unexpectedly after exit, or an Accessibility bypass):

- **Private disclosure:** Open a private vulnerability report via GitHub's **Security → Advisories → Report a vulnerability** tab on the repository, or contact the maintainer directly via the email on the GitHub profile.
- **Public bugs:** Non-sensitive issues can be filed through the standard GitHub issue tracker.

Please include your macOS version, steps to reproduce, and any relevant details.
