import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDuration, parseDuration } from '../src/duration.js';

test('parseDuration parses single terms', () => {
  assert.equal(parseDuration('250ms'), 250);
  assert.equal(parseDuration('90s'), 90_000);
  assert.equal(parseDuration('5m'), 300_000);
  assert.equal(parseDuration('1h'), 3_600_000);
  assert.equal(parseDuration('1d'), 86_400_000);
});

test('parseDuration parses compound terms', () => {
  assert.equal(parseDuration('1h30m'), 5_400_000);
  assert.equal(parseDuration('2d4h'), 187_200_000);
  assert.equal(parseDuration('1m30s500ms'), 90_500);
});

test('parseDuration tolerates whitespace between terms', () => {
  assert.equal(parseDuration('2d 4h'), 187_200_000);
  assert.equal(parseDuration('  1h 30m  '), 5_400_000);
});

test('parseDuration accepts fractional values', () => {
  assert.equal(parseDuration('1.5h'), 5_400_000);
  assert.equal(parseDuration('0.5s'), 500);
});

test('parseDuration accepts zero', () => {
  assert.equal(parseDuration('0s'), 0);
  assert.equal(parseDuration('0ms'), 0);
});

test('parseDuration rejects non-strings', () => {
  assert.throws(() => parseDuration(90), TypeError);
  assert.throws(() => parseDuration(null), TypeError);
  assert.throws(() => parseDuration(undefined), TypeError);
});

test('parseDuration rejects invalid input', () => {
  assert.throws(() => parseDuration(''), RangeError);
  assert.throws(() => parseDuration('   '), RangeError);
  assert.throws(() => parseDuration('abc'), RangeError);
  assert.throws(() => parseDuration('1x'), RangeError);
  assert.throws(() => parseDuration('h'), RangeError);
  assert.throws(() => parseDuration('1h banana'), RangeError);
});

test('parseDuration negates the whole duration on a leading "-"', () => {
  assert.equal(parseDuration('-5m'), -300_000);
  assert.equal(parseDuration('-1h30m'), -5_400_000); // -(1h30m), not (-1h)+(30m)
  assert.equal(parseDuration('-2d 4h'), -187_200_000);
  assert.equal(parseDuration('-0.5s'), -500);
  assert.equal(parseDuration('  -90s  '), -90_000);
});

test('parseDuration normalizes "-0" durations to plain zero', () => {
  assert.equal(parseDuration('-0s'), 0);
  assert.ok(Object.is(parseDuration('-0s'), 0), 'must not return negative zero');
  assert.ok(Object.is(parseDuration('-0ms'), 0), 'must not return negative zero');
});

test('parseDuration rejects malformed signs', () => {
  assert.throws(() => parseDuration('-'), RangeError);
  assert.throws(() => parseDuration('--5m'), RangeError);
  assert.throws(() => parseDuration('- 5m'), RangeError, 'sign must touch the first term');
  assert.throws(() => parseDuration('1h-30m'), RangeError, 'interior sign');
  assert.throws(() => parseDuration('5m-'), RangeError, 'trailing sign');
  assert.throws(() => parseDuration('+5m'), RangeError, 'leading + is not accepted');
});

test('formatDuration renders single units', () => {
  assert.equal(formatDuration(250), '250ms');
  assert.equal(formatDuration(5_000), '5s');
  assert.equal(formatDuration(3_600_000), '1h');
  assert.equal(formatDuration(86_400_000), '1d');
});

test('formatDuration decomposes compound durations, omitting zero parts', () => {
  assert.equal(formatDuration(90_000), '1m 30s');
  assert.equal(formatDuration(5_400_000), '1h 30m');
  assert.equal(formatDuration(187_200_000), '2d 4h');
  assert.equal(formatDuration(90_500), '1m 30s 500ms');
  assert.equal(formatDuration(3_600_001), '1h 1ms');
});

test('formatDuration renders zero as 0ms', () => {
  assert.equal(formatDuration(0), '0ms');
  assert.equal(formatDuration(-0), '0ms', 'negative zero is still zero');
});

test('formatDuration renders negative durations with a single leading "-"', () => {
  assert.equal(formatDuration(-250), '-250ms');
  assert.equal(formatDuration(-45_000), '-45s');
  assert.equal(formatDuration(-5_400_000), '-1h 30m');
  assert.equal(formatDuration(-90_500), '-1m 30s 500ms');
  assert.equal(formatDuration(-86_400_000), '-1d');
});

test('formatDuration round-trips: parseDuration(formatDuration(ms)) === ms', () => {
  const values = [0, 1, 999, 1000, 1001, 59_999, 60_000, 3_599_999,
    3_600_000, 86_399_999, 86_400_000, 90_061_001,
    2 ** 52, Number.MAX_SAFE_INTEGER];
  for (const ms of [...values, ...values.map((v) => -v)]) {
    const back = parseDuration(formatDuration(ms));
    // -0 in, plain 0 out: the normalization contract, not an exception to it.
    assert.ok(Object.is(back, ms === 0 ? 0 : ms), `round-trip of ${ms} (got ${back})`);
  }
});

test('formatDuration rejects invalid input', () => {
  assert.throws(() => formatDuration('90s'), TypeError);
  assert.throws(() => formatDuration(null), TypeError);
  assert.throws(() => formatDuration(1.5), RangeError);
  assert.throws(() => formatDuration(-1.5), RangeError);
  assert.throws(() => formatDuration(Number.NaN), RangeError);
  assert.throws(() => formatDuration(Number.POSITIVE_INFINITY), RangeError);
  assert.throws(() => formatDuration(Number.NEGATIVE_INFINITY), RangeError);
  assert.throws(() => formatDuration(2 ** 53), RangeError);
  assert.throws(() => formatDuration(-(2 ** 53)), RangeError);
  assert.throws(() => formatDuration(6479848060979104000), RangeError);
});
