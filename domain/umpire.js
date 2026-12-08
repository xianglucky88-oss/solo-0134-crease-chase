import { strike } from './strike.js';
import { running } from './running.js';
import { contact } from './contact.js';

export function adjudicate(spec, state, ball, shape, action) {
  if (ball.call === 'wide') return { label: 'wide', extras: 1, runs: 0, legal: false, loss: null };
  const extras = Number(ball.call === 'noBall');
  const legal = ball.call === 'fair';
  const hitter = spec.batters[state.striker];
  const quality = contact(ball, action.stroke, hitter);
  const choice = strike({ ball, shape, quality, seed: spec.seed, index: state.sent, stroke: action.stroke, freeHit: state.freeHit });
  if (choice === 'caught' || choice === 'bowled') return { label: choice, extras, runs: 0, legal, loss: choice };
  if (choice === 'six' || choice === 'four') return { label: choice, extras, runs: choice === 'six' ? 6 : 4, legal, loss: null, boundary: true };
  const runner = spec.batters[state.partner];
  const attempts = action.stroke === 'leave' ? 0 : action.runs;
  const { runs, loss } = running({ seed: spec.seed, index: state.sent, attempts, speed: Math.min(hitter.speed, runner.speed), quality, targetGap: spec.target - state.score - extras, shape });
  const label = loss ?? (extras ? 'noBall' : runs ? 'runs' : 'dot');
  return { label, extras, runs, legal, loss };
}
