# Contributing to CleanKeys

Thank you for your interest in contributing to CleanKeys. CleanKeys is intentionally minimal, transparent, and dependency-free so anyone can audit and build it from source.

## Requirements

- macOS 12.0 or later
- Xcode Command Line Tools (`xcode-select --install`) providing `swiftc` and `codesign`

## Building Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/MonowarHusain/CleanKeys.git
   cd CleanKeys
   ```

2. Build and ad-hoc sign `CleanKeys.app`:

   ```bash
   ./build.sh
   ```

3. Run the compiled app:

   ```bash
   open CleanKeys.app
   ```

## Coding & Trust Principles

- **Zero third-party dependencies:** Keep CleanKeys built strictly on standard Apple frameworks (`AppKit`, `ApplicationServices`, `CoreGraphics`).
- **Zero networking or telemetry:** Any PR introducing network frameworks, analytics, or keystroke logging will be rejected.
- **Keep it auditable:** Prefer concise, readable Swift with clear comments explaining non-obvious CoreGraphics or AppKit behavior.
- **Clean teardown:** Any new event tap or global resource must be cleanly released on unlock, quit, and termination signals.
- **Build before committing:** Always run `./build.sh` and confirm zero compiler warnings or errors before submitting a PR.

## Commit Conventions

Use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` new user-facing capability
- `fix:` bug fix
- `refactor:` code structure or cleanup without changing behavior
- `docs:` documentation updates
- `build:` build scripts or bundle configuration
- `chore:` repository maintenance

## Submitting a Pull Request

1. Fork the repository and create a descriptive branch (`git checkout -b fix/floating-window-focus`).
2. Make focused, atomic commits.
3. Verify `./build.sh` succeeds cleanly and manually test locking, unlocking via the floating panel, unlocking via the menu bar, and quitting while locked.
4. Open a pull request describing what changed, why, and how you tested it on your macOS version.
