#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
APP_NAME="CleanKeys"
BUNDLE_DIR="${ROOT_DIR}/${APP_NAME}.app"
BINARY_PATH="${BUNDLE_DIR}/Contents/MacOS/${APP_NAME}"
DIST_DIR="${ROOT_DIR}/dist"
DMG_NAME="${APP_NAME}-Universal.dmg"
DMG_PATH="${DIST_DIR}/${DMG_NAME}"
SHA_PATH="${DMG_PATH}.sha256"

STAGING_DIR="$(mktemp -d)"
cleanup() {
    rm -rf "${STAGING_DIR}"
}
trap cleanup EXIT

echo "Building Universal ${APP_NAME}.app (arm64 + x86_64)..."
"${ROOT_DIR}/build.sh"

LIPO_INFO="$(lipo -info "${BINARY_PATH}")"
echo "${LIPO_INFO}"
if [[ "${LIPO_INFO}" != *"arm64"* ]] || [[ "${LIPO_INFO}" != *"x86_64"* ]]; then
    echo "Error: expected Universal binary containing both arm64 and x86_64." >&2
    exit 1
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
