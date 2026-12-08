import { fixture } from './fixture.js';
import { replay } from './replay.js';
import { scorecard } from './scorecard.js';
import { briefing } from './briefing.js';

export function evaluate(input) {
  const spec = fixture(input);
  const { state, actions, log } = replay(spec);
  return { version: 1, fixture: { ...spec, actions }, state, log, ...scorecard(spec.batters, log), briefing: briefing(spec, state) };
}
