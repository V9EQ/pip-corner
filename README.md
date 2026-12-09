# PiP Corner

A GNOME Shell **48–51** extension that keeps Firefox and Chromium video
Picture-in-Picture above other windows and places it in a configurable corner on Wayland.

## Installation

From a checkout, run `make install`. This requires GNU Make, Node.js, the GLib
schema tools, and `gnome-extensions`. Log out and back in, then enable the extension:

```sh
gnome-extensions enable pip-corner@v9eq.github.io
```

## Usage

Click Firefox’s built-in Picture-in-Picture button on a video. In Chromium, use
its built-in PiP or **Alt+P** with
[Google’s PiP extension](https://chromewebstore.google.com/detail/picture-in-picture-extens/hkgfoiooedgoejojocmhlaklaeopbecg).
PiP opens in the bottom-right corner by default. You can move and resize it freely;
release it near an edge to snap it to the configured margin.

Video PiP is supported; Document PiP is not. Firefox was tested on GNOME Shell
51.2; support for 48–50 is based on API review.

## Settings

Open preferences with `gnome-extensions prefs pip-corner@v9eq.github.io`.

| Setting | Effect |
| --- | --- |
| **Corner and margins** | Place PiP within the current monitor’s work area, excluding panels. |
| **Edge magnetism** | Turn snapping on or off and set how close PiP must be to an edge. |
| **Size mode** | Keep the browser size, request a fixed size (560 × 315 by default), or size PiP as a percentage of the work area. |
| **Window detection** | English and Russian PiP titles are recognized by default. Add the exact title for other languages, or the app ID / WM class for other browser builds. |

## Tests

Run `make test` for geometry and window-matching checks (requires GJS).
Run `make test-shell` for an isolated Wayland smoke test (requires
`gnome-shell-test-tool`, GTK 4, and `dbus-run-session`; no browser needed).

## Removal

```sh
gnome-extensions disable pip-corner@v9eq.github.io
gnome-extensions uninstall pip-corner@v9eq.github.io
```

[GPL-2.0-or-later](LICENSE)
