import { roll } from './entropy.js';

export function running({ seed, index, attempts, speed, quality, targetGap, shape }) {
  let runs = 0;
  for (let lap = 0; lap < attempts && runs < targetGap; lap++) {
    const risk = Math.max(0.015, 0.22 + shape.runRisk + lap * 0.18 - speed * 0.031 - Math.max(0, quality) * 0.35);
    if (roll(seed, index, 8 + lap) < risk) return { runs, loss: 'runOut' };
    runs++;
  }
  return { runs, loss: null };
}
