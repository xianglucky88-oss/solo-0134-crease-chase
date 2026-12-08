export function assignEnds(state, outcome) {
  let { striker, partner } = state;
  if (!outcome.boundary && outcome.runs % 2) [striker, partner] = [partner, striker];
  if (outcome.loss) striker = state.outs + 2;
  if (outcome.legal && (state.legal + 1) % 6 === 0) [striker, partner] = [partner, striker];
  return { striker, partner };
}
