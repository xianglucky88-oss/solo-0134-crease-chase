export function field(state, target) {
  const need = target - state.score;
  const spare = state.limit - state.legal;
  if (spare <= 6 && need > spare) return { shape: 'deep', catchRisk: 0.09, runRisk: 0.04, boundary: 0.13 };
  if (need <= 4) return { shape: 'ring', catchRisk: 0.02, runRisk: 0.24, boundary: -0.08 };
  return { shape: 'balanced', catchRisk: 0.05, runRisk: 0.11, boundary: 0 };
}
