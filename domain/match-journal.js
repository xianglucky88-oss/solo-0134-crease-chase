import { requireInput } from '../server/errors.js';
import { fixture } from './fixture.js';
import { createInnings } from './state.js';
import { replay } from './replay.js';
import { ruling } from './interruptions.js';
import { scorecard } from './scorecard.js';
import { briefing } from './briefing.js';

export function adjudicateJournal(input) {
  const initial = fixture(input?.fixture);
  const { events } = input;
  requireInput(Array.isArray(events) && events.length <= 24, '比赛档最多附带 24 条裁定。');
  let context = { spec: initial, state: createInnings(initial), clock: 'open' };
  const deliveries = [];
  const actions = [];
  const decisions = [];
  const journal = [];
  const playTo = end => {
    if (end === context.state.sent) return;
    requireInput(context.clock === 'open', '暂停或终局后不能继续投球。');
    const { spec, state } = context;
    const segment = replay({ ...spec, actions: initial.actions.slice(state.sent, end) }, state);
    context.state = segment.state;
    if (segment.state.phase !== 'playing') context.clock = 'closed';
    deliveries.push(...segment.log);
    actions.push(...segment.actions);
  };
  for (const event of events) {
    requireInput(Number.isInteger(event?.at) && event.at >= context.state.sent && event.at <= initial.actions.length, '裁定须按实际投球顺序落在比赛档内。');
    playTo(event.at);
    const previous = context;
    context = ruling(previous.spec, previous.state, previous.clock, event);
    const { at, type } = event;
    journal.push(type === 'resume' ? { at, type, target: event.target, legalLimit: event.legalLimit } : { at, type });
    decisions.push({ at: event.at, type: event.type, from: previous.clock, to: context.clock, legal: previous.state.legal,
      target: context.spec.target, limit: context.state.limit, phase: context.state.phase });
  }
  playTo(initial.actions.length);
  const { spec, state, clock } = context;
  return { version: 1, fixture: { ...initial, actions }, events: journal, decisions, clock, target: spec.target, state, log: deliveries,
    ...scorecard(spec.batters, deliveries), briefing: clock === 'open' ? briefing(spec, state) : null };
}
