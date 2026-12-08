import { lengths, lines } from './catalog.js';
import { roll } from './entropy.js';

export function delivery(seed, index, legal) {
  const line = lines[Math.floor(roll(seed, index, 1) * lines.length)];
  const length = lengths[Math.floor(roll(seed, index, 2) * lengths.length)];
  const umpire = roll(seed, index, 3);
  const call = umpire < 0.08 ? 'wide' : umpire < 0.15 ? 'noBall' : 'fair';
  return { line, length, call, pace: legal % 12 < 6 ? 'seam' : 'spin' };
}
