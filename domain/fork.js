import { requireInput } from '../server/errors.js';
import { action } from './action.js';
import { fixture } from './fixture.js';
import { replay } from './replay.js';
import { scorecard } from './scorecard.js';
import { briefing } from './briefing.js';

export function fork(input) {
  const spec = fixture(input?.fixture);
  const { at, plans } = input;
  requireInput(Number.isInteger(at) && at >= 0 && at <= spec.actions.length, '分岔点须对应已记录的投球数。');
  requireInput(Array.isArray(plans) && plans.length === 2, '须提供两条续打方案。');
  const checkpoint = replay({ ...spec, actions: spec.actions.slice(0, at) });
  // A later invalid decision must still invalidate the submitted match.
  replay({ ...spec, actions: spec.actions.slice(at) }, checkpoint.state);
  requireInput(checkpoint.state.phase === 'playing', '分岔点已终局。');
  const branches = plans.map(plan => {
    requireInput(Array.isArray(plan) && plan.length > 0 && plan.length <= Math.min(12, 84 - at), '每条方案须有 1 至 12 球，并满足比赛档的球数上限。');
    const decisions = plan.map(action);
    const { state, actions, log } = replay({ ...spec, actions: decisions }, checkpoint.state, true);
    return {
      state, log, unused: decisions.length - actions.length,
      ...scorecard(spec.batters, [...checkpoint.log, ...log]), briefing: briefing(spec, state),
    };
  });
  return { version: 1, at, checkpoint: checkpoint.state, branches };
}
