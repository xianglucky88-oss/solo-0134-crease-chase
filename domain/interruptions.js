import { requireInput } from '../server/errors.js';
import { settle } from './settlement.js';

export function ruling(spec, state, clock, event) {
  requireInput(Number.isInteger(event?.at) && event.at === state.sent, '裁定必须落在当前已实际投出的球之后。');
  if (event.type === 'suspend') {
    requireInput(clock === 'open' && state.phase === 'playing', '仅进行中的比赛可暂停。');
    return { spec, state, clock: 'suspended' };
  }
  requireInput(clock === 'suspended', '复赛或弃赛须先暂停。');
  if (event.type === 'abandon') return { spec, state: { ...state, phase: 'abandoned' }, clock: 'closed' };
  requireInput(event.type === 'resume', '未知比赛裁定。');
  const { target, legalLimit } = event;
  requireInput(Number.isInteger(target) && target >= 1 && target <= 120, '修订目标须为 1 至 120。');
  requireInput(Number.isInteger(legalLimit) && legalLimit >= state.legal && legalLimit <= state.limit, '合法球上限不得超过当前上限或撤销已投合法球。');
  const revised = { ...spec, target };
  const next = { ...state, limit: legalLimit };
  next.phase = settle(revised, next);
  return { spec: revised, state: next, clock: next.phase === 'playing' ? 'open' : 'closed' };
}
