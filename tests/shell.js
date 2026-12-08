// SPDX-License-Identifier: GPL-2.0-or-later

import Gio from 'gi://Gio';
import Meta from 'gi://Meta';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import {assert, waitFor} from './helpers.js';

const UUID = 'pip-corner@v9eq.github.io';
const BROWSER = 'org.chromium.Chromium';
const OTHER = 'org.example.Other';
const PIP_TITLE = 'Picture in picture';
const NORMAL_TITLE = 'Ordinary browser window';

function findWindow(appId, title) {
    return global.get_window_actors().map(actor => actor.meta_window).find(window =>
        window.mapped && window.get_wm_class() === appId && window.get_title() === title);
}

function atCorner(window, corner, width, height) {
    const area = window.get_work_area_for_monitor(window.get_monitor());
    const frame = window.get_frame_rect();
    const x = corner === 'top-left' ? area.x + 16 : area.x + area.width - width - 16;
    const y = corner === 'top-left' ? area.y + 16 : area.y + area.height - height - 16;
    return frame.width === width && frame.height === height && frame.x === x && frame.y === y;
}

export async function run() {
    const extensions = Main.extensionManager;
    await waitFor(() => extensions.lookup(UUID)?.stateObj?._manager, 'extension enabled');
    const extension = extensions.lookup(UUID).stateObj;
    const settings = extension.getSettings();
    const client = Gio.File.new_for_uri(import.meta.url).get_parent().get_child('client.js').get_path();
    const launch = (appId, ...titles) =>
        Gio.Subprocess.new(['gjs', '-m', client, appId, ...titles], Gio.SubprocessFlags.NONE);
    const clients = new Set();

    try {
        clients.add(launch(BROWSER, PIP_TITLE, NORMAL_TITLE));
        const otherClient = launch(OTHER, PIP_TITLE);
        clients.add(otherClient);
        await waitFor(() => findWindow(BROWSER, PIP_TITLE) && findWindow(BROWSER, NORMAL_TITLE) &&
            findWindow(OTHER, PIP_TITLE), 'all three Wayland windows mapped');
        const pip = findWindow(BROWSER, PIP_TITLE);
        const normal = findWindow(BROWSER, NORMAL_TITLE);
        const other = findWindow(OTHER, PIP_TITLE);
        assert(pip.get_client_type() === Meta.WindowClientType.WAYLAND, 'Expected a native Wayland window');
        await waitFor(() => pip.is_above() && atCorner(pip, 'bottom-right', 560, 315), 'default PiP layout');
        assert(!normal.is_above(), 'A regular Chromium window must not be managed');
        assert(!other.is_above(), 'The PiP title alone must not match');

        assert(settings.set_string('custom-browser-id', OTHER), 'Could not save additional browser ID');
        await waitFor(() => other.is_above(), 'matching the additional browser ID');
        settings.reset('custom-browser-id');
        await waitFor(() => !other.is_above(), 'release window after its browser ID stops matching');

        assert(settings.set_string('corner', 'top-left'), 'Could not save new corner');
        assert(settings.set_string('size-mode', 'relative'), 'Could not save relative size mode');
        const area = pip.get_work_area_for_monitor(pip.get_monitor());
        const width = Math.round(area.width / 4);
        const height = Math.round(area.height / 4);
        await waitFor(() => atCorner(pip, 'top-left', width, height), 'live corner and size changes');

        otherClient.force_exit();
        await waitFor(() => !findWindow(OTHER, PIP_TITLE), 'client window closed');
        clients.delete(otherClient);
        const manager = extension._manager;
        assert(!manager._windows.has(other), 'Closed windows must not remain tracked');

        normal.make_above();
        assert(settings.set_string('custom-title', NORMAL_TITLE), 'Could not save the additional title');
        await waitFor(() => atCorner(normal, 'top-left', width, height), 'matching the additional title');
        for (let i = 0; i < 3; i++) {
            assert(extensions.disableExtension(UUID), 'Could not disable extension');
            await waitFor(() => !extension._manager, 'extension disabled');
            assert(!pip.is_above() && normal.is_above(), 'Disable must restore each original stacking flag');
            assert(atCorner(pip, 'top-left', width, height), 'Disable must leave geometry unchanged');
            assert(extensions.enableExtension(UUID), 'Could not re-enable extension');
            await waitFor(() => extension._manager && pip.is_above(), 'readopt the existing PiP window');
        }
    } finally {
        if (extension._manager)
            extensions.disableExtension(UUID);
        for (const proc of clients)
            proc.force_exit();
    }
    print('PiP Corner Shell smoke check passed');
}
