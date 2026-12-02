#!/usr/bin/env bash
# Render the store screenshots and the tacodigest.com/hide-metrics pictures from
# the made-up demo pages (store/demo-youtube.html, store/demo-studio.html) with
# headless Chrome, straight from disk: no local server needed.
#
#   scripts/render_shots.sh
#
# Writes dist/screenshot-{1..5}-*.png (1280x800, the store's size, in the order
# the store shows them) and dist/landing/youtube-{home,watch}.webp (1792x924,
# the size of the landing page's pictures). Look at every one before using it:
# if the popup is missing, the iframe didn't load.
#
# Chrome: set CHROME, or the newest Chrome for Testing in ~/.cache/selenium is
# used, else Google Chrome from /Applications. --use-mock-keychain keeps macOS
# from asking for a keychain password.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ -z "${CHROME:-}" ]]; then
  CHROME=$(ls -d "$HOME"/.cache/selenium/chrome/mac-*/*/"Google Chrome for Testing.app"/Contents/MacOS/"Google Chrome for Testing" 2>/dev/null | sort -V | tail -1 || true)
fi
if [[ -z "${CHROME:-}" && -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]]; then
  CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
fi
[[ -x "${CHROME:-}" ]] || { echo "No Chrome found; set CHROME=/path/to/chrome" >&2; exit 1; }

ROOT=$(pwd)
PROFILE=$(mktemp -d)
trap 'rm -rf "$PROFILE"' EXIT
mkdir -p dist/landing

# shoot <page?query> <width> <height> <scale> <out.png>
shoot() {
  "$CHROME" --headless=new --use-mock-keychain --password-store=basic \
    --user-data-dir="$PROFILE" --no-first-run --allow-file-access-from-files \
    --hide-scrollbars --force-color-profile=srgb --blink-settings=preferredColorScheme=1 \
    --window-size="$2,$3" --force-device-scale-factor="$4" --virtual-time-budget=3000 \
    --screenshot="$5" "file://$ROOT/store/$1" >/dev/null 2>&1
}

TMP=$(mktemp -d)
shoot 'demo-youtube.html?shot=home'      1280 800 1 "$TMP/1.png"
shoot 'demo-youtube.html?shot=watch'     1280 800 1 "$TMP/2.png"
shoot 'demo-studio.html?shot=dashboard'  1280 800 1 "$TMP/3.png"
shoot 'demo-studio.html?shot=locked'     1280 800 1 "$TMP/4.png"
shoot 'demo-studio.html?shot=blocked'    1280 800 1 "$TMP/5.png"
python3 scripts/store_screenshot.py "$TMP/1.png" dist/screenshot-1-youtube-home.png
python3 scripts/store_screenshot.py "$TMP/2.png" dist/screenshot-2-youtube-watch.png
python3 scripts/store_screenshot.py "$TMP/3.png" dist/screenshot-3-dashboard.png
python3 scripts/store_screenshot.py "$TMP/4.png" dist/screenshot-4-hard-mode.png
python3 scripts/store_screenshot.py "$TMP/5.png" dist/screenshot-5-insights-hidden.png

# Landing pictures: the page 1280x660 at 1.4x, as studio-dashboard.webp was made.
shoot 'demo-youtube.html?shot=home'  1280 660 1.4 "$TMP/home.png"
shoot 'demo-youtube.html?shot=watch' 1280 660 1.4 "$TMP/watch.png"
for name in home watch; do
  python3 -c "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=90, method=6)" \
    "$TMP/$name.png" "dist/landing/youtube-$name.webp"
  echo "wrote dist/landing/youtube-$name.webp"
done
rm -rf "$TMP"
