/**
 * Duration utilities.
 *
 * A duration string is one or more `<number><unit>` terms, optionally separated
 * by whitespace: "90s", "1h30m", "2d 4h", "1.5h". Units: ms, s, m, h, d.
 */

const UNIT_MS = {
  ms: 1,
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

const TERM = /(\d+(?:\.\d+)?)(ms|s|m|h|d)/gy;
const WHITESPACE = /\s/u;

/**
 * Parse a duration string into milliseconds.
 *
 * @param {string} input e.g. "1h30m", "2d 4h", "250ms"
 * @returns {number} total milliseconds
 * @throws {TypeError} if input is not a string
 * @throws {RangeError} if input is empty or not a valid duration
 */
export function parseDuration(input) {
  if (typeof input !== 'string') {
    throw new TypeError(`expected a string, got ${typeof input}`);
  }
  const text = input.trim();
  if (text === '') throw new RangeError('empty duration');

  let total = 0;
  let index = 0;
  let matched = false;
  while (index < text.length) {
    // Skip whitespace between terms.
    while (index < text.length && WHITESPACE.test(text[index])) index += 1;
    if (index >= text.length) break;

    TERM.lastIndex = index;
    const term = TERM.exec(text);
    if (!term) throw new RangeError(`invalid duration at "${text.slice(index)}"`);
    total += Number(term[1]) * UNIT_MS[term[2]];
    index = TERM.lastIndex;
    matched = true;
  }

  if (!matched) throw new RangeError(`invalid duration "${input}"`);
  return total;
}

// Derive largest-first order so the decomposition is greedy and canonical.
const FORMAT_UNITS = Object.entries(UNIT_MS).sort((a, b) => b[1] - a[1]);

/**
 * Format a millisecond count as a compact duration string: largest unit first,
 * zero components omitted, e.g. `formatDuration(5400000)` → `"1h 30m"`.
 *
 * Round-trip contract: `parseDuration(formatDuration(ms)) === ms` for every
 * non-negative safe integer `ms` (at most `Number.MAX_SAFE_INTEGER`; above
 * 2^53, parseDuration's float re-accumulation can't reconstruct the value).
 *
 * Output grammar — part of the contract, not an implementation detail.
 * `src/humanize.js` parses this string back apart to spell it out in English,
 * so the shape is an interface between two modules and is stated here rather
 * than inferred there:
 *
 *   - Components are joined by exactly one space (`' '`), never a comma.
 *   - Each component is `<count><unit>` with no separator between them.
 *   - `<count>` is always a non-negative integer; never a decimal, never
 *     zero-padded, never grouped.
 *   - `<unit>` is one of the five tokens `ms`, `s`, `m`, `h`, `d`, lowercase.
 *   - Components run largest unit first and zero components are omitted, so
 *     no component ever has a count of `0` — except the whole-input case
 *     `formatDuration(0)`, which is exactly `'0ms'`.
 *
 * Change any of these and `humanizeDuration` changes with it.
 *
 * @param {number} ms a non-negative safe-integer millisecond count
 * @returns {string} e.g. "1h 30m", "250ms", "0ms"
 * @throws {TypeError} if ms is not a number
 * @throws {RangeError} if ms is negative, fractional, non-finite, or above
 *   Number.MAX_SAFE_INTEGER
 */
export function formatDuration(ms) {
  if (typeof ms !== 'number') {
    throw new TypeError(`expected a number, got ${typeof ms}`);
  }
  if (!Number.isSafeInteger(ms)) throw new RangeError(`expected a safe-integer millisecond count, got ${ms}`);
  if (ms < 0) throw new RangeError(`expected a non-negative duration, got ${ms}`);
  if (ms === 0) return '0ms';

  const parts = [];
  let rest = ms;
  for (const [unit, unitMs] of FORMAT_UNITS) {
    const count = Math.floor(rest / unitMs);
    if (count > 0) {
      parts.push(`${count}${unit}`);
      rest -= count * unitMs;
    }
  }
  return parts.join(' ');
}
