// SPDX-License-Identifier: GPL-2.0-or-later
const BROWSER_IDS = new Set([
    'chromium', 'chromium-browser', 'org.chromium.chromium',
    'google-chrome', 'google-chrome-stable', 'google-chrome-beta',
    'google-chrome-unstable', 'com.google.chrome',
    'firefox', 'firefox-esr', 'firefox-beta', 'firefox-nightly',
    'firefox-aurora', 'firefox-dev', 'firefox-developer-edition',
    'org.mozilla.firefox', 'firefox_firefox',
]);

// Firefox localizes its title; Wayland reports no separate PiP window role.
const PIP_TITLES = new Set(['picture in picture', 'picture-in-picture', 'картинка в картинке']);

function normalize(value) {
    return (value ?? '').trim().normalize('NFC').toLowerCase();
}

export function matchesBrowser(identities, extraBrowser = '') {
    return identities.some(identity => {
        const id = normalize(identity);
        return BROWSER_IDS.has(id) || (id !== '' && id === normalize(extraBrowser));
    });
}

export function matchesTitle(title, extraTitle = '') {
    const name = normalize(title);
    return PIP_TITLES.has(name) || (name !== '' && name === normalize(extraTitle));
}
