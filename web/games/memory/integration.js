/** Keep URL configuration bounded: upstream accepts zero/negative pair counts.
 * @param {URLSearchParams} params */
export function readOptions(params) {
  const requested = Number(params.get('pairs'));
  return {
    pairs: [4, 6, 8].includes(requested) ? requested : 6,
    theme: params.get('theme') === 'numbers' ? 'numbers' : 'emoji',
  };
}

/** One successful round may notify its parent only once, even after a local restart.
 * No HTTP calls or LED knowledge belong inside the game.
 * @param {string|null} session
 * @param {(message:{type:'advent:win',version:1,game:'memory',session:string})=>void} send */
export function createWinReporter(session, send) {
  let reported = false;
  return () => {
    if (!session || reported) return;
    reported = true;
    send({ type: 'advent:win', version: 1, game: 'memory', session });
  };
}
