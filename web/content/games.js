/** Local, reviewed games only. The host does not contain game-specific branches.
 * @type {Record<string, import('../src/contracts/types.js').GameDefinition>} */
export const games = {
  2048: {
    title: '2048',
    entry: '/games/2048/index.html',
    instructions: 'Wischen oder Pfeiltasten · beliebig oft versuchen',
  },
};
