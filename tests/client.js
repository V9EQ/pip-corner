// SPDX-License-Identifier: GPL-2.0-or-later

import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk?version=4.0';

const [applicationId, ...titles] = ARGV;
const app = new Gtk.Application({application_id: applicationId, flags: Gio.ApplicationFlags.NON_UNIQUE});
app.connect('activate', () => {
    for (const title of titles) {
        new Gtk.ApplicationWindow({
            application: app, title, default_width: 320, default_height: 180, decorated: false,
        }).present();
    }
});
app.run([]);
