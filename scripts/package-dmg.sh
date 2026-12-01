#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
APP_NAME="CleanKeys"
VERSION="${VERSION:-v1.0.0}"
BUNDLE_DIR="${ROOT_DIR}/${APP_NAME}.app"
BINARY_PATH="${BUNDLE_DIR}/Contents/MacOS/${APP_NAME}"
DIST_DIR="${ROOT_DIR}/dist"
DMG_NAME="${APP_NAME}-${VERSION}.dmg"
DMG_PATH="${DIST_DIR}/${DMG_NAME}"
SHA_PATH="${DMG_PATH}.sha256"

STAGING_DIR="$(mktemp -d)"
ARCH_TMP_DIR="$(mktemp -d)"
cleanup() {
    rm -rf "${STAGING_DIR}" "${ARCH_TMP_DIR}"
}
trap cleanup EXIT

echo "Building ${APP_NAME}.app..."
"${ROOT_DIR}/build.sh"

# Attempt Universal (arm64 + x86_64) binary if the installed SDK supports x86_64 Swift linking.
if swiftc "${ROOT_DIR}/main.swift" -O -target x86_64-apple-macosx12.0 \
    -o "${ARCH_TMP_DIR}/${APP_NAME}-x86_64" \
    -framework AppKit -framework CoreGraphics -framework ApplicationServices >/dev/null 2>&1; then
    swiftc "${ROOT_DIR}/main.swift" -O -target arm64-apple-macosx12.0 \
        -o "${ARCH_TMP_DIR}/${APP_NAME}-arm64" \
        -framework AppKit -framework CoreGraphics -framework ApplicationServices
    lipo -create "${ARCH_TMP_DIR}/${APP_NAME}-arm64" "${ARCH_TMP_DIR}/${APP_NAME}-x86_64" \
        -output "${BINARY_PATH}"
    codesign --force --deep --sign - "${BUNDLE_DIR}"
    codesign --verify --deep --strict "${BUNDLE_DIR}"
    echo "Packaged Universal binary (arm64 + x86_64)."
else
    echo "x86_64 Swift runtime not available in current SDK; packaging arm64 binary."
fi

mkdir -p "${DIST_DIR}"
rm -f "${DMG_PATH}" "${SHA_PATH}"

cp -R "${BUNDLE_DIR}" "${STAGING_DIR}/${APP_NAME}.app"
ln -s /Applications "${STAGING_DIR}/Applications"

echo "Creating ${DMG_PATH}..."
hdiutil create \
    -volname "${APP_NAME}" \
    -srcfolder "${STAGING_DIR}" \
    -ov \
    -format UDZO \
    "${DMG_PATH}" >/dev/null

(cd "${DIST_DIR}" && shasum -a 256 "${DMG_NAME}" > "${DMG_NAME}.sha256")

echo "Created:"
echo "  ${DMG_PATH}"
echo "  ${SHA_PATH}"
cat "${SHA_PATH}"
