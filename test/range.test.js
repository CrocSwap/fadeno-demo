import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseRange } from '../src/range.js';

test('parseRange parses basic single-unit duration ranges', () => {
  assert.deepEqual(parseRange('1h..2h'), { startMs: 3_600_000, endMs: 7_200_000 });
  assert.deepEqual(parseRange('250ms..500ms'), { startMs: 250, endMs: 500 });
  assert.deepEqual(parseRange('10s..1m'), { startMs: 10_000, endMs: 60_000 });
  assert.deepEqual(parseRange('1d..2d'), { startMs: 86_400_000, endMs: 172_800_000 });
});

test('parseRange tolerates whitespace around separator and input', () => {
  assert.deepEqual(parseRange('1h .. 2h'), { startMs: 3_600_000, endMs: 7_200_000 });
  assert.deepEqual(parseRange(' 1h..2h '), { startMs: 3_600_000, endMs: 7_200_000 });
  assert.deepEqual(parseRange('  1h 30m   ..   2h 45m  '), {
    startMs: 5_400_000,
    endMs: 9_900_000,
  });
});

test('parseRange parses compound and fractional duration terms', () => {
  assert.deepEqual(parseRange('1h30m..2d4h'), {
    startMs: 5_400_000,
    endMs: 187_200_000,
  });
  assert.deepEqual(parseRange('1m 30s 500ms .. 2m'), {
    startMs: 90_500,
    endMs: 120_000,
  });
  assert.deepEqual(parseRange('1.5h..2.5h'), {
    startMs: 5_400_000,
    endMs: 9_000_000,
  });
  assert.deepEqual(parseRange('0.5s..1.5s'), {
    startMs: 500,
    endMs: 1_500,
  });
});

test('parseRange accepts equal start and end durations', () => {
  assert.deepEqual(parseRange('1h..1h'), { startMs: 3_600_000, endMs: 3_600_000 });
  assert.deepEqual(parseRange('0ms..0s'), { startMs: 0, endMs: 0 });
  assert.deepEqual(parseRange('60s..1m'), { startMs: 60_000, endMs: 60_000 });
});

test('parseRange returns an object with exactly startMs and endMs keys', () => {
  const result = parseRange('1h..2h');
  assert.deepEqual(Object.keys(result).sort(), ['endMs', 'startMs']);
});

test('parseRange rejects non-string inputs with TypeError', () => {
  assert.throws(() => parseRange(null), TypeError);
  assert.throws(() => parseRange(undefined), TypeError);
  assert.throws(() => parseRange(123), TypeError);
  assert.throws(() => parseRange({}), TypeError);
  assert.throws(() => parseRange(true), TypeError);
  assert.throws(() => parseRange(['1h..2h']), TypeError);
  assert.throws(() => parseRange(Symbol('range')), TypeError);
});

test('parseRange rejects inputs with invalid separator counts', () => {
  assert.throws(() => parseRange(''), RangeError);
  assert.throws(() => parseRange('   '), RangeError);
  assert.throws(() => parseRange('1h'), RangeError);
  assert.throws(() => parseRange('1h..2h..3h'), RangeError);
  assert.throws(() => parseRange('1h..2h..'), RangeError);
  assert.throws(() => parseRange('..1h..2h'), RangeError);
});

test('parseRange rejects empty bounds after trimming', () => {
  assert.throws(() => parseRange('..'), RangeError);
  assert.throws(() => parseRange('   ..   '), RangeError);
  assert.throws(() => parseRange('1h..'), RangeError);
  assert.throws(() => parseRange('1h .. '), RangeError);
  assert.throws(() => parseRange('..2h'), RangeError);
  assert.throws(() => parseRange(' .. 2h'), RangeError);
});

test('parseRange rejects inverted intervals where endMs < startMs', () => {
  assert.throws(() => parseRange('2h..1h'), RangeError);
  assert.throws(() => parseRange('1d..1h'), RangeError);
  assert.throws(() => parseRange('500ms..250ms'), RangeError);
});

test('parseRange propagates parseDuration invalid term errors', () => {
  assert.throws(() => parseRange('invalid..2h'), RangeError);
  assert.throws(() => parseRange('1h..invalid'), RangeError);
  assert.throws(() => parseRange('-1h..2h'), RangeError);
  assert.throws(() => parseRange('1h banana..2h'), RangeError);
  assert.throws(() => parseRange('1h...2h'), RangeError);
});
