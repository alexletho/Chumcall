#!/bin/sh
# Builds Chumcall.app for macOS on Linux and signs it with rcodesign using the project's
# self-signed certificate (build/signing). Unlike an ad-hoc signature, a fixed certificate
# gives every build the same code identity, so macOS keeps Screen Recording / Microphone
# permissions across updates.
# Usage: RCODESIGN=/path/to/rcodesign scripts/build-mac-from-linux.sh
set -e
cd "$(dirname "$0")/.."
RCODESIGN="${RCODESIGN:-rcodesign}"
CERT=build/signing/chumcall-signing.crt
KEY=build/signing/chumcall-signing.key
VERSION=$(node -p "require('./package.json').version")
npx electron-builder --mac dir --arm64 --x64
for d in dist/mac-arm64 dist/mac; do
  [ -d "$d/Chumcall.app" ] || continue
  arch=$([ "$d" = dist/mac-arm64 ] && echo AppleSilicon || echo Intel)
  # English only (electron-builder's electronLanguages doesn't reach the framework's .lproj folders)
  find "$d/Chumcall.app/Contents/Frameworks/Electron Framework.framework/Versions/A/Resources" -maxdepth 1 \
    -name '*.lproj' ! -name 'en.lproj' ! -name 'en_*.lproj' -exec rm -rf {} +
  "$RCODESIGN" sign --timestamp-url none --pem-file "$CERT" --pem-file "$KEY" "$d/Chumcall.app"
  (cd "$d" && rm -f ../Chumcall-$VERSION-mac-$arch.zip && zip -qry ../Chumcall-$VERSION-mac-$arch.zip Chumcall.app)
  echo "built dist/Chumcall-$VERSION-mac-$arch.zip"
done
