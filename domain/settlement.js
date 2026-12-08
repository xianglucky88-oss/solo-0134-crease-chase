export function settle(spec, state) {
  if (state.score >= spec.target) return 'won';
  if (state.outs >= spec.batters.length - 1) return 'allOut';
  if (state.legal === state.limit) return 'ballsUsed';
  return 'playing';
}
