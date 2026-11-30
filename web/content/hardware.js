/** Provisional physical mapping, zero-based. Confirm on the assembled tree.
 * @type {import('../src/contracts/types.js').HardwareConfig} */
export const hardware = {
  pixelCount: 50,
  gifts: Object.fromEntries(
    Array.from({ length: 24 }, (_, index) => [
      index + 1,
      [index * 2, index * 2 + 1],
    ]),
  ),
};
