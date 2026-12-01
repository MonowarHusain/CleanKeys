import AppKit
import ApplicationServices
import CoreGraphics

final class CleanKeysController: NSObject, NSApplicationDelegate {
    private var statusItem: NSStatusItem!
    private var statusMenuItem: NSMenuItem!
    private var lockMenuItem: NSMenuItem!
    private var unlockMenuItem: NSMenuItem!
    private var floatingWindow: NSPanel?

    private var eventTap: CFMachPort?
    private var runLoopSource: CFRunLoopSource?
    private var signalSources: [DispatchSourceSignal] = []
    private(set) var isLocked = false

    deinit {
        unlockKeyboard()
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.accessory)
        installSignalHandlers()
        setupMenuBar()
        _ = checkAccessibilityPermission(prompt: true)
    }

    func applicationWillTerminate(_ notification: Notification) {
        unlockKeyboard()
    }

    /// Ensures the event tap is cleanly disabled and torn down if the process
    /// receives a termination signal (e.g., SIGINT, SIGTERM, SIGHUP).
    private func installSignalHandlers() {
        for sig in [SIGINT, SIGTERM, SIGHUP] {
            signal(sig, SIG_IGN)
            let source = DispatchSource.makeSignalSource(signal: sig, queue: .main)
            source.setEventHandler { [weak self] in
                self?.unlockKeyboard()
                NSApp.terminate(nil)
            }
            source.resume()
            signalSources.append(source)
        }
    }

    // MARK: - Menu Bar

    private func setupMenuBar() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)

        let menu = NSMenu()
        menu.autoenablesItems = false

        statusMenuItem = NSMenuItem(title: "Keyboard Ready", action: nil, keyEquivalent: "")
        statusMenuItem.isEnabled = false

        lockMenuItem = NSMenuItem(title: "Lock Keyboard", action: #selector(lockAction), keyEquivalent: "")
        lockMenuItem.target = self

        unlockMenuItem = NSMenuItem(title: "Unlock Keyboard", action: #selector(unlockAction), keyEquivalent: "")
        unlockMenuItem.target = self

        let quitItem = NSMenuItem(title: "Quit", action: #selector(quitAction), keyEquivalent: "")
        quitItem.target = self

        menu.addItem(statusMenuItem)
        menu.addItem(NSMenuItem.separator())
        menu.addItem(lockMenuItem)
        menu.addItem(unlockMenuItem)
        menu.addItem(NSMenuItem.separator())
        menu.addItem(quitItem)

        statusItem.menu = menu
        updateUI()
    }

    private func updateUI() {
        if let button = statusItem.button {
            if isLocked {
                let config = NSImage.SymbolConfiguration(paletteColors: [.systemRed])
                let lockedImage = NSImage(systemSymbolName: "lock.fill", accessibilityDescription: "Keyboard Locked")?
                    .withSymbolConfiguration(config)
                lockedImage?.isTemplate = false

                button.image = lockedImage
                button.contentTintColor = .systemRed
                button.imagePosition = .imageLeading
                button.attributedTitle = NSAttributedString(
                    string: " LOCKED",
                    attributes: [
                        .foregroundColor: NSColor.systemRed,
                        .font: NSFont.systemFont(ofSize: 12, weight: .bold)
                    ]
                )
                button.toolTip = "CleanKeys — Keyboard Locked (Click to Unlock)"
            } else {
                let unlockedImage = NSImage(systemSymbolName: "keyboard", accessibilityDescription: "CleanKeys")
                unlockedImage?.isTemplate = true

                button.image = unlockedImage
                button.contentTintColor = nil
                button.imagePosition = .imageOnly
                button.attributedTitle = NSAttributedString(string: "")
                button.title = ""
                button.toolTip = "CleanKeys — Keyboard Unlocked"
            }
        }

        updateMenuItems()
    }

    private func updateMenuItems() {
        guard let menu = statusItem.menu else { return }

        if isLocked {
            let dotConfig = NSImage.SymbolConfiguration(paletteColors: [.systemRed])
            let dotImage = NSImage(systemSymbolName: "circle.fill", accessibilityDescription: "Locked")?
                .withSymbolConfiguration(dotConfig)
            dotImage?.isTemplate = false

            statusMenuItem.image = dotImage
            statusMenuItem.attributedTitle = NSAttributedString(
                string: "Keyboard Locked",
                attributes: [
                    .foregroundColor: NSColor.systemRed,
                    .font: NSFont.systemFont(ofSize: 13, weight: .semibold)
                ]
            )
        } else {
            let icon = NSImage(systemSymbolName: "keyboard", accessibilityDescription: "Unlocked")
            icon?.isTemplate = true

            statusMenuItem.image = icon
            statusMenuItem.attributedTitle = NSAttributedString(
                string: "Keyboard Unlocked",
                attributes: [
                    .foregroundColor: NSColor.secondaryLabelColor,
                    .font: NSFont.systemFont(ofSize: 13, weight: .medium)
                ]
            )
        }

        // Put Unlock Keyboard right below the status header when locked so it's unmistakable.
        menu.removeItem(lockMenuItem)
        menu.removeItem(unlockMenuItem)
        if isLocked {
            menu.insertItem(unlockMenuItem, at: 2)
            menu.insertItem(lockMenuItem, at: 3)
        } else {
            menu.insertItem(lockMenuItem, at: 2)
            menu.insertItem(unlockMenuItem, at: 3)
        }

        lockMenuItem.isEnabled = !isLocked
        unlockMenuItem.isEnabled = isLocked
    }

    // MARK: - Actions

    @objc private func lockAction() {
        lockKeyboard()
    }

    @objc private func unlockAction() {
        unlockKeyboard()
    }

    @objc private func quitAction() {
        unlockKeyboard()
        NSApp.terminate(nil)
    }

    // MARK: - Accessibility & Event Tap

    @discardableResult
    private func checkAccessibilityPermission(prompt: Bool) -> Bool {
        let promptKey = kAXTrustedCheckOptionPrompt.takeUnretainedValue() as String
        let options = [promptKey: prompt] as CFDictionary
        return AXIsProcessTrustedWithOptions(options)
    }

    private func lockKeyboard() {
        guard !isLocked else { return }

        guard checkAccessibilityPermission(prompt: true) else {
            showPermissionAlert()
            return
        }

        let mask: CGEventMask =
            (1 << CGEventType.keyDown.rawValue) |
            (1 << CGEventType.keyUp.rawValue) |
            (1 << CGEventType.flagsChanged.rawValue) |
            (1 << 14) // NX_SYSDEFINED (media/brightness keys)

        let selfPtr = Unmanaged.passUnretained(self).toOpaque()

        // Only intercept keyboard and system-defined media/brightness events.
        // We use .headInsertEventTap + .defaultTap (active filter) so we can drop
        // events before any foreground application receives them.
        guard let tap = CGEvent.tapCreate(
            tap: .cgSessionEventTap,
            place: .headInsertEventTap,
            options: .defaultTap,
            eventsOfInterest: mask,
            callback: { _, type, event, userInfo in
                guard let userInfo = userInfo else {
                    return Unmanaged.passUnretained(event)
                }

                let controller = Unmanaged<CleanKeysController>.fromOpaque(userInfo).takeUnretainedValue()

                // macOS may temporarily disable an event tap if the system detects a timeout
                // or user interruption; re-enable it only while the keyboard is intentionally locked.
                if type == .tapDisabledByTimeout || type == .tapDisabledByUserInput {
                    if controller.isLocked, let tap = controller.eventTap {
                        CGEvent.tapEnable(tap: tap, enable: true)
                    }
                    return Unmanaged.passUnretained(event)
                }

                // Returning `nil` from a CGEventTap callback tells CoreGraphics to discard
                // the event completely before delivery to any app. Key codes, characters,
                // and modifier states are never inspected, stored, or logged.
                if type == .keyDown || type == .keyUp || type == .flagsChanged || type.rawValue == 14 {
                    return nil
                }

                return Unmanaged.passUnretained(event)
            },
            userInfo: selfPtr
        ) else {
            showPermissionAlert()
            return
        }

        let source = CFMachPortCreateRunLoopSource(kCFAllocatorDefault, tap, 0)
        CFRunLoopAddSource(CFRunLoopGetCurrent(), source, .commonModes)
        CGEvent.tapEnable(tap: tap, enable: true)

        self.eventTap = tap
        self.runLoopSource = source
        self.isLocked = true

        updateUI()
        showFloatingUnlockWindow()
    }

    private func unlockKeyboard() {
        if let tap = eventTap {
            CGEvent.tapEnable(tap: tap, enable: false)
            CFMachPortInvalidate(tap)
            eventTap = nil
        }

        if let source = runLoopSource {
            CFRunLoopRemoveSource(CFRunLoopGetCurrent(), source, .commonModes)
            runLoopSource = nil
        }

        isLocked = false
        hideFloatingUnlockWindow()
        updateUI()
    }

    // MARK: - Floating Unlock Window

    private func showFloatingUnlockWindow() {
        if floatingWindow == nil {
            let panelSize = NSSize(width: 360, height: 176)
            let panel = NSPanel(
                contentRect: NSRect(origin: .zero, size: panelSize),
                styleMask: [.titled, .nonactivatingPanel, .fullSizeContentView],
                backing: .buffered,
                defer: false
            )
            panel.titleVisibility = .hidden
            panel.titlebarAppearsTransparent = true
            panel.isFloatingPanel = true
            panel.level = .floating
            panel.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
            panel.isMovableByWindowBackground = true
            panel.isReleasedWhenClosed = false
            panel.hidesOnDeactivate = false
            panel.hasShadow = true
            panel.backgroundColor = .clear
            panel.isOpaque = false

            let cardView = NSVisualEffectView(frame: NSRect(origin: .zero, size: panelSize))
            cardView.material = .popover
            cardView.blendingMode = .behindWindow
            cardView.state = .active
            cardView.wantsLayer = true
            cardView.layer?.cornerRadius = 16
            cardView.layer?.masksToBounds = true
            cardView.layer?.borderWidth = 1
            cardView.layer?.borderColor = NSColor.separatorColor.cgColor

            let stack = NSStackView()
            stack.orientation = .vertical
            stack.alignment = .centerX
            stack.spacing = 10
            stack.translatesAutoresizingMaskIntoConstraints = false

            let dot = NSView()
            dot.wantsLayer = true
            dot.layer?.backgroundColor = NSColor.systemRed.cgColor
            dot.layer?.cornerRadius = 5
            dot.translatesAutoresizingMaskIntoConstraints = false
            NSLayoutConstraint.activate([
                dot.widthAnchor.constraint(equalToConstant: 10),
                dot.heightAnchor.constraint(equalToConstant: 10),
            ])

            let titleLabel = NSTextField(labelWithString: "Keyboard Locked")
            titleLabel.font = NSFont.systemFont(ofSize: 17, weight: .semibold)
            titleLabel.textColor = .labelColor

            let headerRow = NSStackView(views: [dot, titleLabel])
            headerRow.orientation = .horizontal
            headerRow.alignment = .centerY
            headerRow.spacing = 8

            let subtitleLabel = NSTextField(wrappingLabelWithString: "Your keys are safely frozen for cleaning.\nClick the button below when you're ready to type again.")
            subtitleLabel.font = NSFont.systemFont(ofSize: 13, weight: .regular)
            subtitleLabel.textColor = .secondaryLabelColor
            subtitleLabel.alignment = .center

            let unlockButton = NSButton(title: "Unlock Keyboard", target: self, action: #selector(unlockAction))
            unlockButton.bezelStyle = .rounded
            unlockButton.bezelColor = .systemRed
            unlockButton.controlSize = .large
            unlockButton.font = NSFont.systemFont(ofSize: 14, weight: .semibold)
            unlockButton.keyEquivalent = ""
            unlockButton.widthAnchor.constraint(greaterThanOrEqualToConstant: 210).isActive = true
            unlockButton.heightAnchor.constraint(greaterThanOrEqualToConstant: 36).isActive = true

            stack.addArrangedSubview(headerRow)
            stack.addArrangedSubview(subtitleLabel)
            stack.setCustomSpacing(14, after: subtitleLabel)
            stack.addArrangedSubview(unlockButton)

            cardView.addSubview(stack)
            NSLayoutConstraint.activate([
                stack.centerXAnchor.constraint(equalTo: cardView.centerXAnchor),
                stack.centerYAnchor.constraint(equalTo: cardView.centerYAnchor),
                stack.leadingAnchor.constraint(greaterThanOrEqualTo: cardView.leadingAnchor, constant: 22),
                stack.trailingAnchor.constraint(lessThanOrEqualTo: cardView.trailingAnchor, constant: -22),
            ])

            panel.contentView = cardView
            floatingWindow = panel
        }

        if let panel = floatingWindow, let screen = NSScreen.main ?? NSScreen.screens.first {
            let visible = screen.visibleFrame
            let frame = panel.frame
            let x = visible.midX - (frame.width / 2)
            let y = visible.maxY - frame.height - 48
            panel.setFrameOrigin(NSPoint(x: round(x), y: round(y)))
        } else {
            floatingWindow?.center()
        }

        floatingWindow?.orderFrontRegardless()
    }

    private func hideFloatingUnlockWindow() {
        floatingWindow?.orderOut(nil)
    }

    // MARK: - Alerts

    private func showPermissionAlert() {
        NSApp.activate(ignoringOtherApps: true)
        let alert = NSAlert()
        alert.messageText = "Accessibility Permission Required"
        alert.informativeText = "CleanKeys needs Accessibility access to intercept and lock keyboard input.\n\nEnable CleanKeys in System Settings → Privacy & Security → Accessibility, then try again."
        alert.alertStyle = .warning
        alert.addButton(withTitle: "Open System Settings")
        alert.addButton(withTitle: "OK")

        if alert.runModal() == .alertFirstButtonReturn {
            if let url = URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility") {
                NSWorkspace.shared.open(url)
            }
        }
    }
}

let app = NSApplication.shared
let controller = CleanKeysController()
app.delegate = controller
app.run()
