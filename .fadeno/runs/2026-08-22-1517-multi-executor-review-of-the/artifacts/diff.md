diff --git a/src/duration.js b/src/duration.js
index 67faf9d..5dabb22 100644
--- a/src/duration.js
+++ b/src/duration.js
@@ -49,3 +49,46 @@ export function parseDuration(input) {
   if (!matched) throw new RangeError(`invalid duration "${input}"`);
   return total;
 }
+
+// Largest first, so the decomposition is greedy and canonical.
+const FORMAT_UNITS = [
+  ['d', UNIT_MS.d],
+  ['h', UNIT_MS.h],
+  ['m', UNIT_MS.m],
+  ['s', UNIT_MS.s],
+  ['ms', UNIT_MS.ms],
+];
+
+/**
+ * Format a millisecond count as a compact duration string: largest unit first,
+ * zero components omitted, e.g. `formatDuration(5400000)` → `"1h 30m"`.
+ *
+ * Round-trip contract: `parseDuration(formatDuration(ms)) === ms` for every
+ * non-negative safe integer `ms` (at most `Number.MAX_SAFE_INTEGER`; above
+ * 2^53, parseDuration's float re-accumulation can't reconstruct the value).
+ *
+ * @param {number} ms a non-negative safe-integer millisecond count
+ * @returns {string} e.g. "1h 30m", "250ms", "0ms"
+ * @throws {TypeError} if ms is not a number
+ * @throws {RangeError} if ms is negative, fractional, non-finite, or above
+ *   Number.MAX_SAFE_INTEGER
+ */
+export function formatDuration(ms) {
+  if (typeof ms !== 'number') {
+    throw new TypeError(`expected a number, got ${typeof ms}`);
+  }
+  if (!Number.isSafeInteger(ms)) throw new RangeError(`expected a safe-integer millisecond count, got ${ms}`);
+  if (ms < 0) throw new RangeError(`expected a non-negative duration, got ${ms}`);
+  if (ms === 0) return '0ms';
+
+  const parts = [];
+  let rest = ms;
+  for (const [unit, unitMs] of FORMAT_UNITS) {
+    const count = Math.floor(rest / unitMs);
+    if (count > 0) {
+      parts.push(`${count}${unit}`);
+      rest -= count * unitMs;
+    }
+  }
+  return parts.join(' ');
+}
diff --git a/test/duration.test.js b/test/duration.test.js
index 8b01597..4f91047 100644
--- a/test/duration.test.js
+++ b/test/duration.test.js
@@ -1,8 +1,8 @@
 import assert from 'node:assert/strict';
 import { test } from 'node:test';
-import { parseDuration } from '../src/duration.js';
+import { formatDuration, parseDuration } from '../src/duration.js';
 
-test('single terms', () => {
+test('parseDuration parses single terms', () => {
   assert.equal(parseDuration('250ms'), 250);
   assert.equal(parseDuration('90s'), 90_000);
   assert.equal(parseDuration('5m'), 300_000);
@@ -10,34 +10,34 @@ test('single terms', () => {
   assert.equal(parseDuration('1d'), 86_400_000);
 });
 
-test('compound terms', () => {
+test('parseDuration parses compound terms', () => {
   assert.equal(parseDuration('1h30m'), 5_400_000);
   assert.equal(parseDuration('2d4h'), 187_200_000);
   assert.equal(parseDuration('1m30s500ms'), 90_500);
 });
 
-test('whitespace between terms is tolerated', () => {
+test('parseDuration tolerates whitespace between terms', () => {
   assert.equal(parseDuration('2d 4h'), 187_200_000);
   assert.equal(parseDuration('  1h 30m  '), 5_400_000);
 });
 
-test('fractional values', () => {
+test('parseDuration accepts fractional values', () => {
   assert.equal(parseDuration('1.5h'), 5_400_000);
   assert.equal(parseDuration('0.5s'), 500);
 });
 
-test('zero is a valid duration', () => {
+test('parseDuration accepts zero', () => {
   assert.equal(parseDuration('0s'), 0);
   assert.equal(parseDuration('0ms'), 0);
 });
 
-test('rejects non-strings', () => {
+test('parseDuration rejects non-strings', () => {
   assert.throws(() => parseDuration(90), TypeError);
   assert.throws(() => parseDuration(null), TypeError);
   assert.throws(() => parseDuration(undefined), TypeError);
 });
 
-test('rejects invalid input', () => {
+test('parseDuration rejects invalid input', () => {
   assert.throws(() => parseDuration(''), RangeError);
   assert.throws(() => parseDuration('   '), RangeError);
   assert.throws(() => parseDuration('abc'), RangeError);
@@ -46,3 +46,42 @@ test('rejects invalid input', () => {
   assert.throws(() => parseDuration('-5m'), RangeError);
   assert.throws(() => parseDuration('1h banana'), RangeError);
 });
+
+test('formatDuration renders single units', () => {
+  assert.equal(formatDuration(250), '250ms');
+  assert.equal(formatDuration(5_000), '5s');
+  assert.equal(formatDuration(3_600_000), '1h');
+  assert.equal(formatDuration(86_400_000), '1d');
+});
+
+test('formatDuration decomposes compound durations, omitting zero parts', () => {
+  assert.equal(formatDuration(90_000), '1m 30s');
+  assert.equal(formatDuration(5_400_000), '1h 30m');
+  assert.equal(formatDuration(187_200_000), '2d 4h');
+  assert.equal(formatDuration(90_500), '1m 30s 500ms');
+  assert.equal(formatDuration(3_600_001), '1h 1ms');
+});
+
+test('formatDuration renders zero as 0ms', () => {
+  assert.equal(formatDuration(0), '0ms');
+});
+
+test('formatDuration round-trips: parseDuration(formatDuration(ms)) === ms', () => {
+  const values = [0, 1, 999, 1000, 1001, 59_999, 60_000, 3_599_999,
+    3_600_000, 86_399_999, 86_400_000, 90_061_001,
+    2 ** 52, Number.MAX_SAFE_INTEGER];
+  for (const ms of values) {
+    assert.equal(parseDuration(formatDuration(ms)), ms, `round-trip of ${ms}`);
+  }
+});
+
+test('formatDuration rejects invalid input', () => {
+  assert.throws(() => formatDuration('90s'), TypeError);
+  assert.throws(() => formatDuration(null), TypeError);
+  assert.throws(() => formatDuration(-1), RangeError);
+  assert.throws(() => formatDuration(1.5), RangeError);
+  assert.throws(() => formatDuration(Number.NaN), RangeError);
+  assert.throws(() => formatDuration(Number.POSITIVE_INFINITY), RangeError);
+  assert.throws(() => formatDuration(2 ** 53), RangeError);
+  assert.throws(() => formatDuration(6479848060979104000), RangeError);
+});
