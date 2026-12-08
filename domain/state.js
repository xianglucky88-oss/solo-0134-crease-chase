export function createInnings({ overs }) {
  return { score: 0, legal: 0, sent: 0, limit: overs * 6, outs: 0, striker: 0, partner: 1, freeHit: false, phase: 'playing' };
}
