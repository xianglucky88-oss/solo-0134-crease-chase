import { assignEnds } from './ends.js';
import { settle } from './settlement.js';

export function advance(spec, state, outcome) {
  const next = {
    ...state, ...assignEnds(state, outcome),
    score: state.score + outcome.extras + outcome.runs,
    legal: state.legal + Number(outcome.legal), sent: state.sent + 1,
    outs: state.outs + Number(Boolean(outcome.loss)),
    freeHit: outcome.legal ? false : (state.freeHit || outcome.label === 'noBall' || outcome.extras > 0 && outcome.label !== 'wide'),
  };
  next.phase = settle(spec, next);
  return next;
}
