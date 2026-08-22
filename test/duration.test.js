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

test('parseDuration accepts tabs between terms', () => {
  assert.equal(parseDuration('2d\t4h'), 187_200_000);
});

test('parseDuration accepts newlines between terms', () => {
  assert.equal(parseDuration('2d\n4h'), 187_200_000);
});

test('parseDuration accepts mixed whitespace between terms', () => {
  assert.equal(parseDuration('2d \t\n 4h\n\t30m'), 189_000_000);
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
  assert.throws(() => parseDuration('-5m'), RangeError);
  assert.throws(() => parseDuration('1h banana'), RangeError);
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
});

test('formatDuration round-trips: parseDuration(formatDuration(ms)) === ms', () => {
  const values = [0, 1, 999, 1000, 1001, 59_999, 60_000, 3_599_999,
    3_600_000, 86_399_999, 86_400_000, 90_061_001,
    2 ** 52, Number.MAX_SAFE_INTEGER];
  for (const ms of values) {
    assert.equal(parseDuration(formatDuration(ms)), ms, `round-trip of ${ms}`);
  }
});

test('formatDuration rejects invalid input', () => {
  assert.throws(() => formatDuration('90s'), TypeError);
  assert.throws(() => formatDuration(null), TypeError);
  assert.throws(() => formatDuration(-1), RangeError);
  assert.throws(() => formatDuration(1.5), RangeError);
  assert.throws(() => formatDuration(Number.NaN), RangeError);
  assert.throws(() => formatDuration(Number.POSITIVE_INFINITY), RangeError);
  assert.throws(() => formatDuration(2 ** 53), RangeError);
  assert.throws(() => formatDuration(6479848060979104000), RangeError);
});
