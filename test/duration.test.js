import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseDuration } from '../src/duration.js';

test('single terms', () => {
  assert.equal(parseDuration('250ms'), 250);
  assert.equal(parseDuration('90s'), 90_000);
  assert.equal(parseDuration('5m'), 300_000);
  assert.equal(parseDuration('1h'), 3_600_000);
  assert.equal(parseDuration('1d'), 86_400_000);
});

test('compound terms', () => {
  assert.equal(parseDuration('1h30m'), 5_400_000);
  assert.equal(parseDuration('2d4h'), 187_200_000);
  assert.equal(parseDuration('1m30s500ms'), 90_500);
});

test('whitespace between terms is tolerated', () => {
  assert.equal(parseDuration('2d 4h'), 187_200_000);
  assert.equal(parseDuration('  1h 30m  '), 5_400_000);
});

test('fractional values', () => {
  assert.equal(parseDuration('1.5h'), 5_400_000);
  assert.equal(parseDuration('0.5s'), 500);
});

test('zero is a valid duration', () => {
  assert.equal(parseDuration('0s'), 0);
  assert.equal(parseDuration('0ms'), 0);
});

test('rejects non-strings', () => {
  assert.throws(() => parseDuration(90), TypeError);
  assert.throws(() => parseDuration(null), TypeError);
  assert.throws(() => parseDuration(undefined), TypeError);
});

test('rejects invalid input', () => {
  assert.throws(() => parseDuration(''), RangeError);
  assert.throws(() => parseDuration('   '), RangeError);
  assert.throws(() => parseDuration('abc'), RangeError);
  assert.throws(() => parseDuration('1x'), RangeError);
  assert.throws(() => parseDuration('h'), RangeError);
  assert.throws(() => parseDuration('-5m'), RangeError);
  assert.throws(() => parseDuration('1h banana'), RangeError);
});
