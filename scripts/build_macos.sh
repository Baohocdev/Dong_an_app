#!/usr/bin/env bash
set -euo pipefail

# =============================================================================
# Seed — macOS .app + Ad-hoc Codesign + Smoke Test + .dmg Builder
# Runs natively on macOS (Apple Silicon M1-M4 or Intel) or GitHub Actions macos-14
# =============================================================================

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR"

VERSION="${1:-$(python3 -c 'import re; print(re.search(r"APP_VERSION\s*=\s*\"([^\"]+)\"", open("desktop_app.py", encoding="utf-8").read()).group(1))')}"
ARCH="$(uname -m)"
APP_BUNDLE="dist/Seed.app"
ICONSET_DIR="build/app_icon.iconset"
ICNS_PATH="build/app_icon.icns"
DMG_STAGING="build/dmg_staging"
DMG_OUT="release/Seed_macOS_v${VERSION}_${ARCH}.dmg"

echo "=== Building Seed v${VERSION} for macOS (${ARCH}) ==="

# 1. Generate native macOS .icns from assets/app_icon.png
rm -rf "$ICONSET_DIR" "$ICNS_PATH"
mkdir -p "$ICONSET_DIR"
for sz in 16 32 128 256 512; do
  sips -z "$sz" "$sz" "assets/app_icon.png" --out "$ICONSET_DIR/icon_${sz}x${sz}.png" >/dev/null
  dbl=$((sz * 2))
  if [ "$dbl" -le 512 ]; then
    sips -z "$dbl" "$dbl" "assets/app_icon.png" --out "$ICONSET_DIR/icon_${sz}x${sz}@2x.png" >/dev/null
  fi
done
cp "assets/app_icon.png" "$ICONSET_DIR/icon_512x512@2x.png"
iconutil -c icns "$ICONSET_DIR" -o "$ICNS_PATH"
echo "[1/5] Generated $ICNS_PATH"

# 2. Bundle Seed.app with PyInstaller
pyinstaller --noconfirm --clean --onedir --windowed \
  --name "Seed" \
  --osx-bundle-identifier "com.seed.bible.app" \
  --icon "$ICNS_PATH" \
  --add-data "index.html:." \
  --add-data "css:css" \
  --add-data "js:js" \
  --add-data "assets:assets" \
  --add-data "content:content" \
  --collect-all webview \
  --collect-all edge_tts \
  --exclude-module matplotlib \
  --exclude-module numpy \
  --exclude-module scipy \
  --exclude-module pandas \
  --exclude-module tkinter \
  --exclude-module PyQt5 \
  --exclude-module PyQt6 \
  --exclude-module PySide6 \
  --exclude-module wx \
  desktop_app.py

if [ ! -d "$APP_BUNDLE" ]; then
  echo "ERROR: $APP_BUNDLE not created" >&2
  exit 1
fi

/usr/libexec/PlistBuddy -c "Set :CFBundleDisplayName Seed" "$APP_BUNDLE/Contents/Info.plist" 2>/dev/null \
  || /usr/libexec/PlistBuddy -c "Add :CFBundleDisplayName string Seed" "$APP_BUNDLE/Contents/Info.plist"
/usr/libexec/PlistBuddy -c "Set :CFBundleShortVersionString ${VERSION}" "$APP_BUNDLE/Contents/Info.plist" 2>/dev/null || true
echo "[2/5] Built $APP_BUNDLE"

# 3. Strip quarantine/xattr + Ad-hoc codesign (prevents fake 'app is damaged' on Apple Silicon)
xattr -cr "$APP_BUNDLE"
codesign --force --deep --sign - "$APP_BUNDLE"
codesign --verify --deep --strict --verbose=2 "$APP_BUNDLE"
echo "[3/5] Ad-hoc codesign verified OK"

# 4. Smoke test bundled resources & executable integrity
test -f "$APP_BUNDLE/Contents/Resources/index.html" || test -f "$APP_BUNDLE/Contents/Frameworks/index.html"
test -f "$APP_BUNDLE/Contents/MacOS/Seed"
python3 -c "
import desktop_app, sys
assert sys.platform == 'darwin'
d = desktop_app.get_data_dir()
assert d.name == 'Seed', d
srv, port = desktop_app.start_local_server(desktop_app.Path('.'), d / 'audio')
import urllib.request
for path in ('/index.html', '/css/fonts.css', '/assets/logo.png', '/assets/christmas/xmas_tree.png'):
    code = urllib.request.urlopen(f'http://127.0.0.1:{port}{path}', timeout=5).status
    assert code == 200, f'{path} -> {code}'
srv.shutdown()
print('macOS smoke test PASSED (index.html, fonts.css, logo.png, xmas_tree.png = 200 OK)')
"
echo "[4/5] Smoke test passed"

# 5. Package drag-to-Applications .dmg
mkdir -p release
rm -rf "$DMG_STAGING" "$DMG_OUT"
mkdir -p "$DMG_STAGING"
cp -R "$APP_BUNDLE" "$DMG_STAGING/Seed.app"
ln -s /Applications "$DMG_STAGING/Applications"
hdiutil create -volname "Seed v${VERSION}" \
  -srcfolder "$DMG_STAGING" \
  -ov -format UDZO \
  "$DMG_OUT"

echo "[5/5] Created $DMG_OUT ($(du -h "$DMG_OUT" | cut -f1))"
