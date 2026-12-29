// Linux: wrap the binary in a small launcher script.
//  - --gtk-version=3: avoids the GTK 3/4 mix crash ("GTK 2/3 symbols detected") on Linux Mint.
//  - Chromium's sandbox stays ON whenever it can work: with a setuid-root chrome-sandbox (the
//    .deb sets that up, see linux-after-install.sh) or with unprivileged user namespaces.
//    Only an AppImage on a system that restricts user namespaces (Ubuntu 24.04+ AppArmor
//    policy) — or running as root — falls back to --no-sandbox.
const fs = require('fs');
const path = require('path');

const LAUNCHER = (bin) => `#!/bin/sh
DIR="$(dirname "$(readlink -f "$0")")"
SANDBOX=""
userns_ok() {
  [ "$(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null)" = "1" ] && return 1
  [ "$(cat /proc/sys/kernel/unprivileged_userns_clone 2>/dev/null)" = "0" ] && return 1
  [ "$(cat /proc/sys/user/max_user_namespaces 2>/dev/null)" = "0" ] && return 1
  unshare --user true 2>/dev/null
}
if [ "$(id -u)" = "0" ]; then
  SANDBOX="--no-sandbox"                     # Chromium refuses to run as root with the sandbox
elif [ -u "$DIR/chrome-sandbox" ] && [ "$(stat -c %u "$DIR/chrome-sandbox" 2>/dev/null)" = "0" ]; then
  :                                          # setuid sandbox helper (.deb)
elif userns_ok; then
  :                                          # user-namespace sandbox
else
  SANDBOX="--no-sandbox"
  echo "Chumcall: no usable Chromium sandbox here (AppImage + restricted user namespaces); running without it. Install the .deb to keep it." >&2
fi
exec "$DIR/${bin}" --gtk-version=3 $SANDBOX "$@"
`;

exports.default = async (ctx) => {
  if (ctx.electronPlatformName === 'darwin') {
    // electron-builder drops Chromium's license list from Mac builds; it has to travel with the app.
    // The list is the same file for every platform of an Electron version.
    const app = path.join(ctx.appOutDir, `${ctx.packager.appInfo.productFilename}.app`);
    fs.copyFileSync(path.join(__dirname, '../node_modules/electron/dist/LICENSES.chromium.html'),
      path.join(app, 'Contents/Resources/licenses/LICENSES.chromium.html'));
    return;
  }
  if (ctx.electronPlatformName !== 'linux') return;
  const name = ctx.packager.executableName;
  const exe = path.join(ctx.appOutDir, name);
  fs.renameSync(exe, exe + '-bin');
  fs.writeFileSync(exe, LAUNCHER(name + '-bin'), { mode: 0o755 });
};
