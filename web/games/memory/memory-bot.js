/** A fallible memory opponent: learns only publicly revealed cards.
 * @param {{random?:()=>number,recall?:number}} [options] */
export function createMemoryBot({ random = Math.random, recall = 0.7 } = {}) {
  /** @type {Map<number,string>} */ const remembered = new Map();
  const observed = new Set();
  let round = 0;
  let revision = -1;
  return {
    /** @param {import('./duel-types.js').DuelView} state */
    observe(state) {
      if (round !== state.round) {
        remembered.clear();
        observed.clear();
        round = state.round;
      }
      if (revision !== state.revision) {
        observed.clear();
        revision = state.revision;
      }
      for (const card of state.cards) {
        if (card.matched) {
          remembered.delete(card.id);
          continue;
        }
        if (card.value === null) continue;
        const key = `${state.revision}:${card.id}`;
        if (observed.has(key)) continue;
        observed.add(key);
        if (random() < recall) remembered.set(card.id, card.value);
      }
    },
    /** @param {import('./duel-types.js').DuelView} state @returns {number|null} */
    choose(state) {
      if (state.phase !== 'playing' || state.turn !== 1) return null;
      const available = state.cards.filter((c) => !c.matched && !c.flipped);
      const first = state.cards.find((c) => c.flipped && !c.matched);
      if (first) {
        const partner = available.find(
          (c) => remembered.get(c.id) === first.value,
        );
        if (partner) return partner.id;
      } else {
        for (const card of available) {
          const value = remembered.get(card.id);
          if (
            value &&
            available.some(
              (other) =>
                other.id !== card.id && remembered.get(other.id) === value,
            )
          )
            return card.id;
        }
      }
      const unknown = available.filter((c) => !remembered.has(c.id));
      const choices = unknown.length ? unknown : available;
      return choices.length
        ? choices[
            Math.min(choices.length - 1, Math.floor(random() * choices.length))
          ].id
        : null;
    },
  };
}
