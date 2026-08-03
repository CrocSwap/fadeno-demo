/**
 * Duration utilities.
 *
 * A duration string is one or more `<number><unit>` terms, optionally separated
 * by whitespace: "90s", "1h30m", "2d 4h", "1.5h". Units: ms, s, m, h, d.
 * An optional leading `-` (attached to the first term) negates the whole
 * duration: "-1h30m".
 */

const UNIT_MS = {
  ms: 1,
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

const TERM = /(\d+(?:\.\d+)?)(ms|s|m|h|d)/gy;

/**
 * Parse a duration string into milliseconds.
 *
 * An optional single leading `-` negates the whole duration: `"-1h30m"` is
 * -(1h30m) = -5400000, not (-1h)+(30m). The sign must be attached to the
 * first term (`"- 5m"` is invalid), and interior signs are invalid.
 *
 * @param {string} input e.g. "1h30m", "2d 4h", "250ms", "-90s"
 * @returns {number} total milliseconds (never negative zero)
 * @throws {TypeError} if input is not a string
 * @throws {RangeError} if input is empty or not a valid duration
 */
export function parseDuration(input) {
  if (typeof input !== 'string') {
    throw new TypeError(`expected a string, got ${typeof input}`);
  }
  const text = input.trim();
  if (text === '') throw new RangeError('empty duration');

  let sign = 1;
  let total = 0;
  let index = 0;
  if (text[0] === '-') {
    // The sign must be immediately followed by the first term: no whitespace,
    // no second sign. Let the term matcher below reject anything else.
    sign = -1;
    index = 1;
    if (index >= text.length) throw new RangeError('empty duration');
    if (text[index] === ' ') {
      throw new RangeError(`invalid duration at "${text.slice(index)}"`);
    }
  }
  let matched = false;
  while (index < text.length) {
    // Skip whitespace between terms.
    while (index < text.length && text[index] === ' ') index += 1;
    if (index >= text.length) break;

    TERM.lastIndex = index;
    const term = TERM.exec(text);
    if (!term) throw new RangeError(`invalid duration at "${text.slice(index)}"`);
    total += Number(term[1]) * UNIT_MS[term[2]];
    index = TERM.lastIndex;
    matched = true;
  }

  if (!matched) throw new RangeError(`invalid duration "${input}"`);
  // `|| 0` normalizes "-0s" to 0 — negative zero must not escape.
  return sign * total || 0;
}

// Largest first, so the decomposition is greedy and canonical.
const FORMAT_UNITS = [
  ['d', UNIT_MS.d],
  ['h', UNIT_MS.h],
  ['m', UNIT_MS.m],
  ['s', UNIT_MS.s],
  ['ms', UNIT_MS.ms],
];

/**
 * Format a millisecond count as a compact duration string: largest unit first,
 * zero components omitted, e.g. `formatDuration(5400000)` → `"1h 30m"`.
 * Negative counts get a single leading `-`: `formatDuration(-5400000)` →
 * `"-1h 30m"`.
 *
 * Round-trip contract: `parseDuration(formatDuration(ms)) === ms` for every
 * safe integer `ms` (|ms| at most `Number.MAX_SAFE_INTEGER`; beyond 2^53,
 * parseDuration's float re-accumulation can't reconstruct the value).
 *
 * @param {number} ms a safe-integer millisecond count
 * @returns {string} e.g. "1h 30m", "-45s", "250ms", "0ms"
 * @throws {TypeError} if ms is not a number
 * @throws {RangeError} if ms is fractional, non-finite, or beyond
 *   ±Number.MAX_SAFE_INTEGER
 */
export function formatDuration(ms) {
  if (typeof ms !== 'number') {
    throw new TypeError(`expected a number, got ${typeof ms}`);
  }
  if (!Number.isSafeInteger(ms)) throw new RangeError(`expected a safe-integer millisecond count, got ${ms}`);
  if (ms === 0) return '0ms'; // covers -0 as well: -0 === 0

  const parts = [];
  let rest = Math.abs(ms); // exact for safe integers
  for (const [unit, unitMs] of FORMAT_UNITS) {
    const count = Math.floor(rest / unitMs);
    if (count > 0) {
      parts.push(`${count}${unit}`);
      rest -= count * unitMs;
    }
  }
  return (ms < 0 ? '-' : '') + parts.join(' ');
}
