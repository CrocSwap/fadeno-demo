/**
 * Long-form English rendering of a duration.
 *
 * `humanizeDuration` is the spelled-out twin of `formatDuration`: same
 * decomposition, same components, same order, longer words. It deliberately
 * does not re-implement the decomposition — it asks `formatDuration` for it
 * and rewrites the unit tokens — so the two can never disagree about how many
 * hours are in a day, and so the millisecond validation lives in exactly one
 * place.
 */

import { formatDuration } from './duration.js';

// Keyed by the five frozen unit tokens. Plural is the singular plus `s`.
const UNIT_WORDS = {
  ms: 'millisecond',
  s: 'second',
  m: 'minute',
  h: 'hour',
  d: 'day',
};

const TERM = /^(\d+)(ms|s|m|h|d)$/;

/**
 * Format a millisecond count as long-form English: largest unit first, zero
 * components omitted, e.g. `humanizeDuration(5400000)` → `"1 hour 30 minutes"`.
 * `humanizeDuration(0)` → `"0 milliseconds"`.
 *
 * @param {number} ms a non-negative safe-integer millisecond count
 * @returns {string} e.g. "1 hour 30 minutes", "250 milliseconds"
 * @throws {TypeError} if ms is not a number
 * @throws {RangeError} if ms is negative, fractional, non-finite, or above
 *   Number.MAX_SAFE_INTEGER
 */
export function humanizeDuration(ms) {
  // formatDuration owns both the decomposition and the VALID-MS check, so its
  // TypeError/RangeError propagate unchanged and this function has no
  // validation of its own to drift from it.
  return formatDuration(ms)
    .split(' ')
    .map((term) => {
      const parsed = TERM.exec(term);
      // Unreachable while the unit set stays the frozen five. If a sixth unit
      // is ever added to duration.js, this throws instead of quietly emitting
      // "5 undefineds" — the failure a silent lookup would hide.
      if (!parsed) throw new RangeError(`unrecognized duration term "${term}"`);
      const count = Number(parsed[1]);
      const word = UNIT_WORDS[parsed[2]];
      return `${count} ${word}${count === 1 ? '' : 's'}`;
    })
    .join(' ');
}
