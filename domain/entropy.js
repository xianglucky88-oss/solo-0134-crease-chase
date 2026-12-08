export function roll(seed, next, lane) {
  let value = (seed + Math.imul(next + 1, 0x9e3779b9) + Math.imul(lane, 0x85ebca6b)) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
  return ((value ^ (value >>> 16)) >>> 0) / 2 ** 32;
}
