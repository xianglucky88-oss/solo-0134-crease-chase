import { delivery } from './bowler.js';
import { field } from './field.js';

export function briefing(spec, state) {
  if (state.phase !== 'playing') return null;
  const { call, ...visible } = delivery(spec.seed, state.sent, state.legal);
  return { next: visible, field: field(state, spec.target).shape, gap: spec.target - state.score, remaining: state.limit - state.legal };
}
