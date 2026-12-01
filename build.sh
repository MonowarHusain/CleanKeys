#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_NAME="CleanKeys"
BUNDLE_DIR="${SCRIPT_DIR}/${APP_NAME}.app"
CONTENTS_DIR="${BUNDLE_DIR}/Contents"
MACOS_DIR="${CONTENTS_DIR}/MacOS"
RESOURCES_DIR="${CONTENTS_DIR}/Resources"
BINARY_PATH="${MACOS_DIR}/${APP_NAME}"
PLIST_PATH="${CONTENTS_DIR}/Info.plist"
ICON_PATH="${SCRIPT_DIR}/assets/AppIcon.icns"

rm -rf "${BUNDLE_DIR}"
mkdir -p "${MACOS_DIR}" "${RESOURCES_DIR}"

cp "${ICON_PATH}" "${RESOURCES_DIR}/AppIcon.icns"

ARCH_TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${ARCH_TMP_DIR}"' EXIT

swiftc "${SCRIPT_DIR}/main.swift" \
    -O \
    -target arm64-apple-macosx13.0 \
    -o "${ARCH_TMP_DIR}/${APP_NAME}-arm64" \
    -framework AppKit \
    -framework CoreGraphics \
    -framework ApplicationServices

swiftc "${SCRIPT_DIR}/main.swift" \
    -O \
    -target x86_64-apple-macosx13.0 \
    -o "${ARCH_TMP_DIR}/${APP_NAME}-x86_64" \
    -framework AppKit \
    -framework CoreGraphics \
    -framework ApplicationServices

lipo -create -output "${BINARY_PATH}" \
    "${ARCH_TMP_DIR}/${APP_NAME}-arm64" \
    "${ARCH_TMP_DIR}/${APP_NAME}-x86_64"

cat > "${PLIST_PATH}" <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>CFBundleDevelopmentRegion</key>
    <string>en</string>
    <key>CFBundleExecutable</key>
    <string>CleanKeys</string>
    <key>CFBundleIconFile</key>
    <string>AppIcon</string>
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
    <string>13.0</string>
    <key>LSUIElement</key>
    <true/>
</dict>
</plist>
EOF

plutil -lint "${PLIST_PATH}" >/dev/null
codesign --force --deep --sign - "${BUNDLE_DIR}"
codesign --verify --deep --strict "${BUNDLE_DIR}"

lipo -info "${BINARY_PATH}"
echo "Built, verified, and signed Universal ${BUNDLE_DIR} successfully."
