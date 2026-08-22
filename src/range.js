import { parseDuration } from './duration.js';

/**
 * Parse a duration range string separated by ".." into start and end milliseconds.
 *
 * @param {string} input e.g. "1h..2h", "1h 30m .. 2d"
 * @returns {{startMs: number, endMs: number}} start and end duration in milliseconds
 * @throws {TypeError} if input is not a string
 * @throws {RangeError} if input does not contain exactly one ".." separator,
 *   has an empty side after trimming, has an invalid duration string, or has endMs < startMs
 */
export function parseRange(input) {
  if (typeof input !== 'string') {
    throw new TypeError(`expected a string, got ${typeof input}`);
  }

  const parts = input.split('..');
  if (parts.length !== 2) {
    throw new RangeError(`expected exactly one ".." separator, got ${parts.length - 1}`);
  }

  const startText = parts[0].trim();
  const endText = parts[1].trim();

  if (startText === '' || endText === '') {
    throw new RangeError('expected non-empty duration on both sides of ".."');
  }

  const startMs = parseDuration(startText);
  const endMs = parseDuration(endText);

  if (endMs < startMs) {
    throw new RangeError(`expected startMs <= endMs, got ${startMs} > ${endMs}`);
  }

  return { startMs, endMs };
}
