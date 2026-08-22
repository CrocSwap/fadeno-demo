import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clampDuration, roundDuration } from '../src/clamp.js';

test('clampDuration returns values already inside the inclusive bounds', () => {
  assert.equal(clampDuration(5_000, { minMs: 1_000, maxMs: 10_000 }), 5_000);
  assert.equal(clampDuration(1_000, { minMs: 1_000, maxMs: 10_000 }), 1_000);
  assert.equal(clampDuration(10_000, { minMs: 1_000, maxMs: 10_000 }), 10_000);
});

test('clampDuration clamps below and above the bounds', () => {
  assert.equal(clampDuration(500, { minMs: 1_000, maxMs: 10_000 }), 1_000);
  assert.equal(clampDuration(15_000, { minMs: 1_000, maxMs: 10_000 }), 10_000);
});

test('clampDuration ignores extra bound properties', () => {
  assert.equal(
    clampDuration(5_000, { minMs: 1_000, maxMs: 10_000, ignored: true }),
    5_000,
  );
});

test('clampDuration validates the duration before the bounds', () => {
  assert.throws(() => clampDuration('5s', undefined), TypeError);
  assert.throws(() => clampDuration(-1, null), RangeError);
  assert.throws(() => clampDuration(1.5, {}), RangeError);
  assert.throws(() => clampDuration(Number.NaN, {}), RangeError);
  assert.throws(() => clampDuration(Number.POSITIVE_INFINITY, {}), RangeError);
  assert.throws(() => clampDuration(2 ** 53, {}), RangeError);
});

test('clampDuration requires a non-null object with both valid bounds', () => {
  assert.throws(() => clampDuration(5_000, undefined), TypeError);
  assert.throws(() => clampDuration(5_000, null), TypeError);
  assert.throws(() => clampDuration(5_000, 'bounds'), TypeError);
  assert.throws(() => clampDuration(5_000, { maxMs: 10_000 }), TypeError);
  assert.throws(() => clampDuration(5_000, { minMs: 1_000 }), TypeError);
  assert.throws(() => clampDuration(5_000, { minMs: '1s', maxMs: 10_000 }), TypeError);
  assert.throws(() => clampDuration(5_000, { minMs: 1_000, maxMs: -1 }), RangeError);
  assert.throws(() => clampDuration(5_000, { minMs: 1.5, maxMs: 10_000 }), RangeError);
  assert.throws(() => clampDuration(5_000, { minMs: 10_000, maxMs: 1_000 }), RangeError);
});

test('roundDuration rounds to the nearest unit', () => {
  assert.equal(roundDuration(250, 'ms'), 250);
  assert.equal(roundDuration(1_499, 's'), 1_000);
  assert.equal(roundDuration(1_500, 's'), 2_000);
  assert.equal(roundDuration(29_999, 'm'), 0);
  assert.equal(roundDuration(30_000, 'm'), 60_000);
  assert.equal(roundDuration(90 * 60 * 1_000, 'h'), 2 * 60 * 60 * 1_000);
  assert.equal(roundDuration(36 * 60 * 60 * 1_000, 'd'), 2 * 24 * 60 * 60 * 1_000);
});

test('roundDuration accepts zero and exact multiples', () => {
  assert.equal(roundDuration(0, 's'), 0);
  assert.equal(roundDuration(60_000, 'm'), 60_000);
  assert.equal(roundDuration(86_400_000, 'd'), 86_400_000);
});

test('roundDuration validates milliseconds before the unit', () => {
  assert.throws(() => roundDuration('5s', 'unknown'), TypeError);
  assert.throws(() => roundDuration(-1, 's'), RangeError);
  assert.throws(() => roundDuration(1.5, 's'), RangeError);
  assert.throws(() => roundDuration(Number.NaN, 's'), RangeError);
  assert.throws(() => roundDuration(2 ** 53, 's'), RangeError);
});

test('roundDuration requires a string from the closed unit set', () => {
  assert.throws(() => roundDuration(5_000, undefined), TypeError);
  assert.throws(() => roundDuration(5_000, null), TypeError);
  assert.throws(() => roundDuration(5_000, 1), TypeError);
  assert.throws(() => roundDuration(5_000, ''), RangeError);
  assert.throws(() => roundDuration(5_000, 'sec'), RangeError);
  assert.throws(() => roundDuration(5_000, 'S'), RangeError);
  assert.throws(() => roundDuration(5_000, 'w'), RangeError);
});

test('roundDuration rejects an unsafe result after rounding up', () => {
  assert.throws(() => roundDuration(Number.MAX_SAFE_INTEGER, 's'), RangeError);
});
