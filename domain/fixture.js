import { requireInput } from '../server/errors.js';

export function fixture(input) {
  requireInput(input?.version === 1 && Array.isArray(input.actions) && input.actions.length <= 84, '比赛档格式或指令数量有误。');
  const { seed, target, overs, batters, actions } = input;
  requireInput(Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff, '球序编号应为 32 位非负整数。');
  requireInput(Number.isInteger(target) && target >= 1 && target <= 120 && Number.isInteger(overs) && overs >= 1 && overs <= 10, '追分目标或局数超出范围。');
  requireInput(Array.isArray(batters) && batters.length >= 3 && batters.length <= 11, '需登记 3 至 11 位击球员。');
  const names = new Set();
  for (const { name, control, speed } of batters.filter(Boolean)) {
    requireInput(typeof name === 'string' && name.trim() && name.length <= 24 && !names.has(name), '击球员姓名须唯一。');
    requireInput([control, speed].every(value => Number.isInteger(value) && value >= 0 && value <= 5), '击球与跑动属性须为 0 至 5 的整数。');
    names.add(name);
  }
  requireInput(names.size === batters.length, '击球员记录有缺失。');
  return { version: 1, seed, target, overs, batters, actions };
}
