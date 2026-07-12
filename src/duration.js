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
  return total;
}
