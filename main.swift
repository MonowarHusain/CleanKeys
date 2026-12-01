import AppKit
import ApplicationServices
import CoreGraphics

final class CleanKeysController: NSObject, NSApplicationDelegate {
    private var statusItem: NSStatusItem!
    private var lockMenuItem: NSMenuItem!
    private var unlockMenuItem: NSMenuItem!
    private var floatingWindow: NSPanel?

    private var eventTap: CFMachPort?
    private var runLoopSource: CFRunLoopSource?
    private(set) var isLocked = false

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.accessory)
        setupMenuBar()
        _ = checkAccessibilityPermission(prompt: true)
    }

    func applicationWillTerminate(_ notification: Notification) {
        unlockKeyboard()
    }

    // MARK: - Menu Bar

    private func setupMenuBar() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)

        let menu = NSMenu()
        menu.autoenablesItems = false

        lockMenuItem = NSMenuItem(title: "Lock Keyboard", action: #selector(lockAction), keyEquivalent: "")
        lockMenuItem.target = self

        unlockMenuItem = NSMenuItem(title: "Unlock Keyboard", action: #selector(unlockAction), keyEquivalent: "")
        unlockMenuItem.target = self

        let quitItem = NSMenuItem(title: "Quit", action: #selector(quitAction), keyEquivalent: "")
        quitItem.target = self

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
                button.image = NSImage(systemSymbolName: "lock.fill", accessibilityDescription: "Keyboard Locked")
                button.imagePosition = .imageLeading
                button.title = " Locked"
                button.toolTip = "CleanKeys — Keyboard Locked"
            } else {
                button.image = NSImage(systemSymbolName: "keyboard", accessibilityDescription: "CleanKeys")
                button.imagePosition = .imageOnly
                button.title = ""
                button.toolTip = "CleanKeys — Keyboard Unlocked"
            }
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

                if type == .tapDisabledByTimeout || type == .tapDisabledByUserInput {
                    if controller.isLocked, let tap = controller.eventTap {
                        CGEvent.tapEnable(tap: tap, enable: true)
                    }
                    return Unmanaged.passUnretained(event)
                }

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
            let panel = NSPanel(
                contentRect: NSRect(x: 0, y: 0, width: 300, height: 150),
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
            panel.backgroundColor = .clear
            panel.isOpaque = false

            let visualEffect = NSVisualEffectView(frame: NSRect(x: 0, y: 0, width: 300, height: 150))
            visualEffect.material = .hudWindow
            visualEffect.blendingMode = .behindWindow
            visualEffect.state = .active
            visualEffect.wantsLayer = true
            visualEffect.layer?.cornerRadius = 16
            visualEffect.layer?.masksToBounds = true

            let stack = NSStackView()
            stack.orientation = .vertical
            stack.alignment = .centerX
            stack.spacing = 12
            stack.translatesAutoresizingMaskIntoConstraints = false

            let titleLabel = NSTextField(labelWithString: "Keyboard Locked")
            titleLabel.font = NSFont.systemFont(ofSize: 17, weight: .semibold)
            titleLabel.textColor = .labelColor

            let subtitleLabel = NSTextField(labelWithString: "Safe to clean your keyboard.")
            subtitleLabel.font = NSFont.systemFont(ofSize: 12, weight: .regular)
            subtitleLabel.textColor = .secondaryLabelColor

            let unlockButton = NSButton(title: "Unlock Keyboard", target: self, action: #selector(unlockAction))
            unlockButton.bezelStyle = .rounded
            unlockButton.controlSize = .large
            unlockButton.font = NSFont.systemFont(ofSize: 15, weight: .medium)
            unlockButton.keyEquivalent = ""
            unlockButton.widthAnchor.constraint(greaterThanOrEqualToConstant: 210).isActive = true
            unlockButton.heightAnchor.constraint(greaterThanOrEqualToConstant: 40).isActive = true

            stack.addArrangedSubview(titleLabel)
            stack.addArrangedSubview(subtitleLabel)
            stack.addArrangedSubview(unlockButton)

            visualEffect.addSubview(stack)
            NSLayoutConstraint.activate([
                stack.centerXAnchor.constraint(equalTo: visualEffect.centerXAnchor),
                stack.centerYAnchor.constraint(equalTo: visualEffect.centerYAnchor),
                stack.leadingAnchor.constraint(greaterThanOrEqualTo: visualEffect.leadingAnchor, constant: 20),
                stack.trailingAnchor.constraint(lessThanOrEqualTo: visualEffect.trailingAnchor, constant: -20),
            ])

            panel.contentView = visualEffect
            floatingWindow = panel
        }

        floatingWindow?.center()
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
