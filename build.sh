#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_NAME="CleanKeys"
BUNDLE_DIR="${SCRIPT_DIR}/${APP_NAME}.app"
CONTENTS_DIR="${BUNDLE_DIR}/Contents"
MACOS_DIR="${CONTENTS_DIR}/MacOS"
BINARY_PATH="${MACOS_DIR}/${APP_NAME}"
PLIST_PATH="${CONTENTS_DIR}/Info.plist"

rm -rf "${BUNDLE_DIR}"
mkdir -p "${MACOS_DIR}"

swiftc "${SCRIPT_DIR}/main.swift" \
    -O \
    -o "${BINARY_PATH}" \
    -framework AppKit \
    -framework CoreGraphics \
    -framework ApplicationServices

cat > "${PLIST_PATH}" <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>en</string>
    <key>CFBundleExecutable</key>
    <string>CleanKeys</string>
    <key>CFBundleIdentifier</key>
    <string>com.imono.cleankeys</string>
    <key>CFBundleInfoDictionaryVersion</key>
    <string>6.0</string>
    <key>CFBundleName</key>
    <string>CleanKeys</string>
    <key>CFBundlePackageType</key>
    <string>APPL</string>
    <key>CFBundleShortVersionString</key>
    <string>1.0</string>
    <key>CFBundleVersion</key>
    <string>1</string>
    <key>LSMinimumSystemVersion</key>
    <string>12.0</string>
    <key>LSUIElement</key>
    <true/>
</dict>
</plist>
EOF

plutil -lint "${PLIST_PATH}" >/dev/null
codesign --force --deep --sign - "${BUNDLE_DIR}"
codesign --verify --deep --strict "${BUNDLE_DIR}"

echo "Built, verified, and signed ${BUNDLE_DIR} successfully."
