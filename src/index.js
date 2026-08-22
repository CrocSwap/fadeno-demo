/**
 * Public surface of the duration utilities.
 *
 * The export list is frozen by the workstream contract: exactly these six
 * symbols, no default export, no namespace object, no renaming. Adding to it
 * or dropping from it is drift, and the integration review checks it.
 */

export { parseDuration, formatDuration } from './duration.js';
export { humanizeDuration } from './humanize.js';
export { clampDuration, roundDuration } from './clamp.js';
export { parseRange } from './range.js';
