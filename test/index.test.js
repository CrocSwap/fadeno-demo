import assert from 'node:assert/strict';
import test from 'node:test';

import * as index from '../src/index.js';

// The barrel is a frozen surface with no owning workstream, so without this it
// is the one file in src/ that nothing executes: a typo in a re-export path
// would ship green. Both directions are checked — a missing symbol and an
// extra one are both drift.
const FROZEN_EXPORTS = [
  'clampDuration',
  'formatDuration',
  'humanizeDuration',
  'parseDuration',
  'parseRange',
  'roundDuration',
];

test('the barrel exports exactly the six frozen symbols', () => {
  assert.deepEqual(Object.keys(index).sort(), FROZEN_EXPORTS);
});

test('every frozen export is callable and resolves to its module', () => {
  for (const name of FROZEN_EXPORTS) {
    assert.equal(typeof index[name], 'function', `${name} is not a function`);
  }
  // One live call per module, so a re-export pointing at the wrong file fails
  // here rather than at a caller.
  assert.equal(index.parseDuration('1h30m'), 5400000);
  assert.equal(index.formatDuration(5400000), '1h 30m');
  assert.equal(index.humanizeDuration(5400000), '1 hour 30 minutes');
  assert.equal(index.clampDuration(5400000, { minMs: 0, maxMs: 1000 }), 1000);
  assert.equal(index.roundDuration(5400000, 'h'), 7200000);
  assert.deepEqual(index.parseRange('1h..2h'), { startMs: 3600000, endMs: 7200000 });
});

test('there is no default export', () => {
  assert.equal(index.default, undefined);
});
