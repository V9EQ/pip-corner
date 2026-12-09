#!/bin/sh
# SPDX-License-Identifier: GPL-2.0-or-later
set -eu

runtime=$(mktemp -d)
trap 'rm -rf "$runtime"' EXIT
export XDG_RUNTIME_DIR="$runtime" GIO_USE_VFS=local NO_AT_BRIDGE=1 LC_ALL=C.UTF-8
export XDG_DATA_HOME="$runtime/data" XDG_CACHE_HOME="$runtime/cache" XDG_CONFIG_HOME="$runtime/config"
export GDK_BACKEND=wayland GTK_A11Y=none GSK_RENDERER=cairo
unset WAYLAND_DISPLAY DISPLAY WAYLAND_SOCKET DBUS_SESSION_BUS_ADDRESS
ulimit -c 0

# Do not activate desktop services on the test bus.
cat > "$runtime/bus.conf" <<'EOF'
<busconfig>
  <type>session</type>
  <listen>unix:tmpdir=/tmp</listen>
  <policy context="default">
    <allow send_destination="*"/>
    <allow receive_sender="*"/>
    <allow own="*"/>
  </policy>
</busconfig>
EOF

# Point both bus types to the private test bus, never to the desktop or logind.
status=0
timeout -k 3s 30s dbus-run-session --config-file "$runtime/bus.conf" -- sh -c '
    export DBUS_SYSTEM_BUS_ADDRESS="$DBUS_SESSION_BUS_ADDRESS"
    exec gnome-shell-test-tool --headless --disable-animations --extension "$1" \
        --extra-filter=org.chromium.Chromium --extra-filter=org.mozilla.firefox \
        --extra-filter=org.example.Other "$2"
' sh "$1" "$2" > "$runtime/shell.log" 2>&1 || status=$?
if [ "$status" -ne 0 ]; then
    cat "$runtime/shell.log" >&2
    exit "$status"
fi
if ! grep -Fx 'PiP Corner Shell smoke check passed' "$runtime/shell.log"; then
    cat "$runtime/shell.log" >&2
    exit 1
fi
