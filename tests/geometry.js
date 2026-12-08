// SPDX-License-Identifier: GPL-2.0-or-later

import {cornerPosition, magneticPosition, requestedSize} from '../src/geometry.js';
import {assert} from './helpers.js';

function expect(actual, expected, message) {
    assert(Object.entries(expected).every(([key, value]) => actual?.[key] === value),
        `${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

const area = {x: -1200, y: 32, width: 1002, height: 702};
const frame = {width: 400, height: 200};
const options = {mode: 'fixed', width: 560, height: 315, marginX: 16, marginY: 24};
assert(requestedSize(area, {...options, mode: 'browser'}) === null, 'Browser mode must not request a resize');
expect(requestedSize(area, options), {width: 560, height: 315}, 'Fixed size');
expect(requestedSize(area, {...options, mode: 'relative', widthPercent: 25, heightPercent: 50}),
    {width: 251, height: 351}, 'Relative dimensions round independently');
expect(requestedSize(area, {...options, width: 2000, height: 2000}),
    {width: 970, height: 654}, 'Size is capped by the inset work area');
expect(requestedSize({width: 5, height: 3}, options), {width: 1, height: 1}, 'Margins cannot collapse the size');

for (const [corner, x, y] of [
    ['top-left', -1184, 56], ['top-right', -614, 56],
    ['bottom-left', -1184, 510], ['bottom-right', -614, 510],
])
    expect(cornerPosition(area, frame, corner, 16, 24), {x, y}, `Placement at ${corner}`);

expect(cornerPosition(area, {width: 998, height: 710}, 'bottom-right', 16, 24),
    {x: -1198, y: 32}, 'Large windows reduce margins without crossing the work-area origin');

for (const [label, x, y, expectedX, expectedY] of [
    ['exact threshold', -1160, 240, -1184, 240],
    ['outside threshold', -1159, 240, -1159, 240],
    ['near two edges', -620, 502, -614, 510],
    ['far from every edge', -900, 240, -900, 240],
])
    expect(magneticPosition(area, {...frame, x, y}, 16, 24, 24), {x: expectedX, y: expectedY}, label);

expect(magneticPosition(area, {...frame, width: 1100, x: -1195, y: 60}, 16, 24, 24),
    {x: -1195, y: 56}, 'An oversized axis cannot snap');

print('PiP geometry checks passed');
