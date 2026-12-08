import { requireInput } from '../server/errors.js';
import { strokes } from './catalog.js';

export function action(value) {
  requireInput(value && Object.hasOwn(strokes, value.stroke) && Number.isInteger(value.runs) && value.runs >= 0 && value.runs <= 3, '请指定有效击球与 0 至 3 次尝试跑动。');
  return { stroke: value.stroke, runs: value.runs };
}
