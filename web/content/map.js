/** Replace these coordinates to change the journey without changing its days or games.
 * @type {import('../src/contracts/types.js').MapLayout} */
export const mapLayout = {
  width: 600,
  height: 400,
  points: Array.from({ length: 24 }, (_, index) => {
    const row = Math.floor(index / 6);
    const column = row % 2 ? 5 - (index % 6) : index % 6;
    return { day: index + 1, x: 65 + column * 94, y: 65 + row * 90 };
  }),
};
