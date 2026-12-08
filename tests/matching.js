// SPDX-License-Identifier: GPL-2.0-or-later

import {matchesBrowser, matchesTitle} from '../src/matching.js';
import {assert} from './helpers.js';

assert(matchesBrowser(['  ORG.CHROMIUM.Chromium  ']), 'Built-in app IDs ignore case and whitespace');
assert(matchesBrowser([null, 'Google-Chrome-Beta']), 'Either browser identity can match');
assert(matchesBrowser(['com.example.Browser'], ' COM.EXAMPLE.BROWSER '), 'An exact custom ID is accepted');
assert(matchesBrowser(['Chromium'], 'com.example.Browser'), 'A custom ID does not replace the built-ins');
assert(!matchesBrowser(['chromium-helper', 'firefox']), 'Browser IDs must match exactly');
assert(!matchesBrowser([null, ' ', ''], ' '), 'Empty browser IDs cannot match');

assert(matchesTitle('  PICTURE IN PICTURE  '), 'The default title ignores case and whitespace');
assert(matchesTitle('CAFE\u0301', 'Café'), 'Custom titles are normalized before comparison');
assert(matchesTitle('Picture in picture', 'Custom PiP'), 'A custom title does not replace the default');
assert(!matchesTitle('Picture in picture – Chromium'), 'A title substring is not enough');
assert(!matchesTitle('Custom PiP – Chromium', 'Custom PiP'), 'Custom titles must also match exactly');
assert(!matchesTitle(null) && !matchesTitle(' ', ' '), 'Empty titles cannot match');

print('PiP matching checks passed');
