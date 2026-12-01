<div align="center">
  <img src="assets/AppIcon.png" width="120" height="120" alt="CleanKeys App Icon" />
  <h1>CleanKeys</h1>
  <p><strong>Freeze your Mac keyboard. Wipe away the dust.</strong></p>
  <p>A free, 100% offline macOS menu bar utility that temporarily locks your keys so you can clean your MacBook without closing tabs, triggering shortcuts, or typing gibberish.</p>

  <p>
    <a href="https://github.com/MonowarHusain/CleanKeys/releases/latest">
      <img src="https://img.shields.io/github/v/release/MonowarHusain/CleanKeys?style=flat-square&label=Download&color=007AFF" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/macOS-13%2B-black?style=flat-square&logo=apple" alt="macOS 13+" />
    <img src="https://img.shields.io/badge/Architecture-Apple%20Silicon%20%26%20Intel-34C759?style=flat-square" alt="Universal Binary" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-gray?style=flat-square" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="https://monowarhusain.github.io/CleanKeys/"><strong>Live Website & Interactive Demo</strong></a> ·
    <a href="https://github.com/MonowarHusain/CleanKeys/releases/latest"><strong>Download .dmg</strong></a> ·
    <a href="SECURITY.md"><strong>Security Guarantee</strong></a> ·
    <a href="https://github.com/MonowarHusain/CleanKeys/issues"><strong>Report a Bug</strong></a>
  </p>
</div>

---

## Why CleanKeys?

Wiping a MacBook keyboard while it's awake usually ends with random shortcuts, muted audio, or half-typed messages sent to coworkers. **CleanKeys** sits quietly in your menu bar and drops every keystroke with a single click—while keeping your trackpad active so you are always in control.

* **Menu Bar Native:** Lives in your top bar and stays out of your Dock.
* **Unmistakable Lock State:** Turns **red** with a `LOCKED` indicator in the menu bar and displays a floating **Unlock Keyboard** card so you never wonder why keys stopped responding.
* **Trackpad Stays Active:** Your mouse and trackpad continue working normally—you can never accidentally lock yourself out.
* **Universal Binary:** One single `.dmg` runs natively on both **Apple Silicon (M1–M5)** and **Intel** Macs.
* **Zero Bloat:** Pure native Swift. Drag to Trash to uninstall completely with no leftover background daemons.

---

## Installation

### 1. Download
Download the latest **`CleanKeys-Universal.dmg`** from the [Releases page](https://github.com/MonowarHusain/CleanKeys/releases/latest), open it, and drag **CleanKeys** into your **Applications** folder.

### 2. First-Time Open (Apple Gatekeeper)
Because CleanKeys is free, open-source, and distributed independently outside the Mac App Store, macOS will ask you to confirm the first time you open it:
1. Open **CleanKeys** from Applications, then click **Done** on the Apple pop-up.
2. Open **System Settings → Privacy & Security**, scroll down, and click **Open Anyway**.
3. Confirm with your Mac password or Touch ID once.

### 3. Grant Accessibility Access (One-Time Setup)
macOS requires explicit permission before any app can pause keyboard input:
1. Open **System Settings → Privacy & Security → Accessibility**.
2. Toggle **CleanKeys** **ON**.
3. Click the CleanKeys icon in your menu bar and hit **Lock Keyboard**.

<details>
<summary><strong>Updating from an older version?</strong></summary>

When a macOS app is updated or rebuilt, macOS may require refreshing its Accessibility entry. If locking stops working after an update:
1. Quit CleanKeys.
2. Go to **System Settings → Privacy & Security → Accessibility**.
3. Select **CleanKeys** and click the **`–`** button to remove the old entry.
4. Click **`+`**, re-add `/Applications/CleanKeys.app`, and toggle it **ON**.

</details>

---

## Privacy & Security First

Apps that request **Accessibility** permission deserve strict scrutiny. CleanKeys is built to be verified in under two minutes:

| Guarantee | Details |
| :--- | :--- |
| **100% Offline** | Zero network calls, zero analytics, zero telemetry, zero update pings. |
| **Zero Keystroke Logging** | CleanKeys never inspects, records, prints, or stores what you type. |
| **Fail-Safe Teardown** | Quitting the app—or any unexpected exit—immediately destroys the event tap and restores your keyboard. |
| **Verifiable Releases** | Every GitHub Release is built automatically by GitHub Actions and ships with a `.sha256` checksum. |

### How It Works Under the Hood
When locked, CleanKeys registers a local macOS Quartz Event Tap (`CGEventTap`) that intercepts `keyDown`, `keyUp`, `flagsChanged`, and media/brightness key events (`NX_SYSDEFINED`) and immediately returns `nil`—telling macOS to discard the event before it reaches any application.

* **Audit the exact event tap code:** [`main.swift`](main.swift)
* **Read our full security policy:** [`SECURITY.md`](SECURITY.md)

### Verify Your Download (Optional)
```bash
shasum -a 256 -c CleanKeys-Universal.dmg.sha256
```

---

## Honest Limitations

* **Power / Touch ID Button:** Apple does not allow user-space macOS applications to intercept or disable the physical Power / Touch ID key. Avoid pressing the top-right key while wiping your keyboard.

---

## Build from Source

Want to inspect and compile CleanKeys yourself?

```bash
git clone https://github.com/MonowarHusain/CleanKeys.git
cd CleanKeys

# Build the Universal .app bundle (Apple Silicon + Intel)
./build.sh

# Optional: Package a distributable Universal .dmg + SHA-256 checksum
./scripts/package-dmg.sh
```

**Requirements:** macOS 13+ with Xcode Command Line Tools (`xcode-select --install`).

---

## Contributing & License

Bug reports, UX improvements, and pull requests are welcome—see [CONTRIBUTING.md](CONTRIBUTING.md) and [CHANGELOG.md](CHANGELOG.md).

CleanKeys is open-source software licensed under the [MIT License](LICENSE).

Built by [Monowar Husain](https://github.com/MonowarHusain).
