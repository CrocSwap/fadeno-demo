import { parseDuration } from './duration.js';

const VALID_UNITS = new Set(['ms', 's', 'm', 'h', 'd']);

function validateMilliseconds(value) {
  if (typeof value !== 'number') {
    throw new TypeError(`expected a number, got ${typeof value}`);
  }
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(
      `expected a non-negative safe-integer millisecond count, got ${value}`,
    );
  }
  return value;
}

/**
 * Bound a duration to an inclusive minimum and maximum.
 *
 * @param {number} ms a non-negative safe-integer millisecond count
 * @param {{minMs: number, maxMs: number}} bounds inclusive clamp bounds
 * @returns {number} the bounded duration
 */
export function clampDuration(ms, bounds) {
  validateMilliseconds(ms);

  if (typeof bounds !== 'object' || bounds === null) {
    throw new TypeError('expected bounds to be a non-null object');
  }

  const minMs = validateMilliseconds(bounds.minMs);
  const maxMs = validateMilliseconds(bounds.maxMs);
  if (minMs > maxMs) {
    throw new RangeError(`expected minMs <= maxMs, got ${minMs} > ${maxMs}`);
  }

  return Math.min(Math.max(ms, minMs), maxMs);
}

/**
 * Round a duration to the nearest whole multiple of a duration unit. Exact
 * halves round up.
 *
 * @param {number} ms a non-negative safe-integer millisecond count
 * @param {string} unit one of ms, s, m, h, or d
 * @returns {number} a rounded non-negative safe-integer millisecond count
 */
export function roundDuration(ms, unit) {
  validateMilliseconds(ms);

  if (typeof unit !== 'string') {
    throw new TypeError(`expected a unit string, got ${typeof unit}`);
  }
  if (!VALID_UNITS.has(unit)) {
    throw new RangeError(`expected a duration unit, got ${unit}`);
  }

  const unitMs = parseDuration(`1${unit}`);
  const quotient = Math.floor(ms / unitMs);
  const remainder = ms % unitMs;
  const roundedQuotient = remainder * 2 >= unitMs ? quotient + 1 : quotient;
  const rounded = roundedQuotient * unitMs;

  if (!Number.isSafeInteger(rounded)) {
    throw new RangeError(
      `expected a safe-integer millisecond count, got ${rounded}`,
    );
  }
  return rounded;
}
