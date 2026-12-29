/**
 * Clamp a value in a given range.
 * @see https://github.com/studiometa/js-toolkit/blob/develop/packages/js-toolkit/utils/math/clamp.ts
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export default function clamp(value: number, min: number, max: number) {
  return min < max
    ? value < min
      ? min
      : value > max
      ? max
      : value
    : value < max
    ? max
    : value > min
    ? min
    : value;
}