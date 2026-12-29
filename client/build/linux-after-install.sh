#!/bin/bash
# Chumcall .deb post-install.

# command-line launcher
if type update-alternatives >/dev/null 2>&1; then
  if [ -L '/usr/bin/chumcall' ] && [ -e '/usr/bin/chumcall' ] && [ "$(readlink '/usr/bin/chumcall')" != '/etc/alternatives/chumcall' ]; then
    rm -f '/usr/bin/chumcall'
  fi
  update-alternatives --install '/usr/bin/chumcall' 'chumcall' '/opt/Chumcall/chumcall' 100 || ln -sf '/opt/Chumcall/chumcall' '/usr/bin/chumcall'
else
  ln -sf '/opt/Chumcall/chumcall' '/usr/bin/chumcall'
fi

# Chromium sandbox: the setuid-root helper works everywhere, including systems that restrict
# unprivileged user namespaces (Ubuntu 24.04 / Linux Mint 22), so Chumcall never has to run
# with --no-sandbox when installed from the .deb. This is how Google Chrome is packaged too.
chown root:root '/opt/Chumcall/chrome-sandbox' || true
chmod 4755 '/opt/Chumcall/chrome-sandbox' || true

if hash update-mime-database 2>/dev/null; then update-mime-database /usr/share/mime || true; fi
if hash update-desktop-database 2>/dev/null; then update-desktop-database /usr/share/applications || true; fi
