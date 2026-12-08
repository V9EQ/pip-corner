# PiP Corner

A GNOME Shell **48–51** extension that keeps Chromium video Picture-in-Picture
above other windows and places it in a configurable corner on Wayland.

## Installation

From a checkout, run `make install`. This requires GNU Make, Node.js, the GLib
schema tools, and `gnome-extensions`. Log out and back in, then enable the extension:

```sh
gnome-extensions enable pip-corner@v9eq.github.io
```

## Usage

Open a video with Chromium’s built-in Picture-in-Picture or use **Alt+P** with
[Google’s PiP extension](https://chromewebstore.google.com/detail/picture-in-picture-extens/hkgfoiooedgoejojocmhlaklaeopbecg).
PiP opens in the bottom-right corner by default. You can move and resize it freely;
release it near an edge to snap it to the configured margin.

Firefox and Document PiP are not supported. Live testing on GNOME 51.1 was
user-reported; support for 48–50 is based on API review.

## Settings

Open preferences with `gnome-extensions prefs pip-corner@v9eq.github.io`.

| Setting | Effect |
| --- | --- |
| **Corner and margins** | Place PiP within the current monitor’s work area, excluding panels. |
| **Edge magnetism** | Turn snapping on or off and set how close PiP must be to an edge. |
| **Size mode** | Keep the browser size, request a fixed size (560 × 315 by default), or size PiP as a percentage of the work area. |
| **Window detection** | Add an exact PiP title or browser app ID / WM class. By default, only the English title `Picture in picture` is recognized. |

## Tests

Run `make test` for geometry and window-matching checks (requires GJS).
Run `make test-shell` for an isolated Wayland smoke test (requires
`gnome-shell-test-tool`, GTK 4, and `dbus-run-session`; no Chromium needed).

## Removal

```sh
gnome-extensions disable pip-corner@v9eq.github.io
gnome-extensions uninstall pip-corner@v9eq.github.io
```

[GPL-2.0-or-later](LICENSE)
