import assert from 'node:assert/strict';
import test from 'node:test';

import { humanizeDuration } from '../src/humanize.js';

test('zero is spelled out in milliseconds', () => {
  assert.equal(humanizeDuration(0), '0 milliseconds');
});

test('a count of exactly one takes the singular', () => {
  assert.equal(humanizeDuration(1), '1 millisecond');
  assert.equal(humanizeDuration(1000), '1 second');
  assert.equal(humanizeDuration(60 * 1000), '1 minute');
  assert.equal(humanizeDuration(60 * 60 * 1000), '1 hour');
  assert.equal(humanizeDuration(24 * 60 * 60 * 1000), '1 day');
});

test('every other count takes the plural', () => {
  assert.equal(humanizeDuration(2), '2 milliseconds');
  assert.equal(humanizeDuration(2000), '2 seconds');
  assert.equal(humanizeDuration(48 * 60 * 60 * 1000), '2 days');
});

test('components run largest unit first, joined by one space', () => {
  assert.equal(humanizeDuration(5400000), '1 hour 30 minutes');
  assert.equal(humanizeDuration(90000), '1 minute 30 seconds');
});

test('zero components are omitted, not spelled as zero', () => {
  // 1d 0h 0m 0s 250ms — the three empty middles never appear.
  assert.equal(humanizeDuration(86400000 + 250), '1 day 250 milliseconds');
});

test('it agrees with formatDuration term for term', async () => {
  const { formatDuration } = await import('../src/duration.js');
  for (const ms of [0, 1, 999, 1000, 90000, 5400000, 86400250, 123456789]) {
    assert.equal(
      humanizeDuration(ms).split(' ').length,
      formatDuration(ms).split(' ').length * 2,
      `term count drifted at ${ms}`,
    );
  }
});

test('a non-number is a TypeError', () => {
  for (const bad of ['1000', null, undefined, {}, [], 1n]) {
    assert.throws(() => humanizeDuration(bad), TypeError, `expected TypeError for ${String(bad)}`);
  }
});

test('an invalid millisecond value is a RangeError', () => {
  for (const bad of [-1, 1.5, NaN, Infinity, -Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => humanizeDuration(bad), RangeError, `expected RangeError for ${bad}`);
  }
});
