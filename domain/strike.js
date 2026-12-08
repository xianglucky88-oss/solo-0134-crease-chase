import { roll } from './entropy.js';

export function strike(context) {
  const { ball, seed, index, stroke, quality, shape, freeHit } = context;
  const risk = roll(seed, index, 4);
  const protectedBall = freeHit || ball.call === 'noBall';
  if (!protectedBall && ball.line === 'stump' && risk < Math.max(0.015, 0.43 - quality)) return 'bowled';
  if (stroke === 'leave') return null;
  if (!protectedBall && stroke !== 'defend' && risk < Math.max(0.025, 0.25 - quality / 4) + shape.catchRisk) return 'caught';
  if (stroke === 'loft' && roll(seed, index, 5) < Math.max(0, quality - 0.58 - shape.boundary)) return 'six';
  if (stroke !== 'defend' && roll(seed, index, 6) < Math.max(0, quality - 0.34 - shape.boundary)) return 'four';
  return null;
}
