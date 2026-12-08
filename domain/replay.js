import { requireInput } from '../server/errors.js';
import { action } from './action.js';
import { createInnings } from './state.js';
import { delivery } from './bowler.js';
import { field } from './field.js';
import { adjudicate } from './umpire.js';
import { advance } from './advance.js';

export function replay(spec, start = createInnings(spec), stopAtFinish = false) {
  let state = start;
  const log = [];
  const actions = [];
  for (const raw of spec.actions) {
    if (stopAtFinish && state.phase !== 'playing') break;
    requireInput(state.phase === 'playing', '比赛已结束，不能追加投球。');
    const decision = action(raw);
    const ball = delivery(spec.seed, state.sent, state.legal);
    const shape = field(state, spec.target);
    const outcome = adjudicate(spec, state, ball, shape, decision);
    const next = advance(spec, state, outcome);
    log.push({ index: next.sent, batter: state.striker, partner: state.partner, shape: shape.shape, ball, decision, outcome, score: next.score, legal: next.legal });
    actions.push(decision);
    state = next;
  }
  return { state, actions, log };
}
