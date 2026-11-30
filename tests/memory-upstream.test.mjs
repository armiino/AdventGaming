/**
 * memory.test.js — Unit tests for pure game logic
 * Run with: node --test tests/memory.test.js
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createGame,
  flipCard,
  checkMatch,
  isWin,
  getElapsed,
  getThemeValues,
  shuffle,
  THEMES,
} from "../web/games/memory/vendor/memory.js";

// ── THEMES ───────────────────────────────────────────────────────────────────

describe("THEMES", () => {
  it("all expected themes exist", () => {
    assert.ok(THEMES.emoji,    "emoji theme missing");
    assert.ok(THEMES.numbers,  "numbers theme missing");
    assert.ok(THEMES.alphabet, "alphabet theme missing");
    assert.ok(THEMES.shapes,   "shapes theme missing");
    assert.ok(THEMES.hiragana, "hiragana theme missing");
  });

  it("each theme has at least 32 values", () => {
    for (const [name, th] of Object.entries(THEMES)) {
      assert.ok(
        th.values.length >= 32,
        `Theme "${name}" has only ${th.values.length} values (need 32+)`
      );
    }
  });

  it("each theme has a label with en and ja", () => {
    for (const [name, th] of Object.entries(THEMES)) {
      assert.ok(th.label?.en, `Theme "${name}" missing label.en`);
      assert.ok(th.label?.ja, `Theme "${name}" missing label.ja`);
    }
  });
});

// ── shuffle ───────────────────────────────────────────────────────────────────

describe("shuffle", () => {
  it("returns a new array (does not mutate input)", () => {
    const original = [1, 2, 3, 4, 5];
    const copy = original.slice();
    const result = shuffle(original);
    assert.deepEqual(original, copy, "original should not be mutated");
    assert.notEqual(result, original, "should return a new array reference");
  });

  it("result has the same length as input", () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8];
    assert.equal(shuffle(arr).length, arr.length);
  });

  it("result contains the same elements (sorted check)", () => {
    const arr = [10, 20, 30, 40, 50];
    const result = shuffle(arr);
    assert.deepEqual([...result].sort((a, b) => a - b), [...arr].sort((a, b) => a - b));
  });

  it("shuffles an empty array without error", () => {
    assert.deepEqual(shuffle([]), []);
  });

  it("shuffles a single-element array without error", () => {
    assert.deepEqual(shuffle([42]), [42]);
  });
});

// ── getThemeValues ───────────────────────────────────────────────────────────

describe("getThemeValues", () => {
  it("returns exactly count values for emoji theme", () => {
    const vals = getThemeValues("emoji", 6);
    assert.equal(vals.length, 6);
  });

  it("all returned values are unique", () => {
    const vals = getThemeValues("numbers", 10);
    const unique = new Set(vals);
    assert.equal(unique.size, 10);
  });

  it("throws for unknown theme", () => {
    assert.throws(() => getThemeValues("nonexistent", 5), /Unknown theme/);
  });

  it("throws when count exceeds pool size", () => {
    const pool = THEMES.emoji.values;
    assert.throws(() => getThemeValues("emoji", pool.length + 1), /only/);
  });

  it("works for all themes with count=8", () => {
    for (const name of Object.keys(THEMES)) {
      const vals = getThemeValues(name, 8);
      assert.equal(vals.length, 8, `${name} should return 8 values`);
    }
  });
});

// ── createGame ───────────────────────────────────────────────────────────────

describe("createGame", () => {
  it("creates correct total number of cards (pairCount × 2)", () => {
    const state = createGame(8, "emoji");
    assert.equal(state.cards.length, 16);
  });

  it("each value appears exactly twice", () => {
    const state = createGame(10, "numbers");
    const counts = {};
    for (const card of state.cards) {
      counts[card.value] = (counts[card.value] || 0) + 1;
    }
    for (const [val, count] of Object.entries(counts)) {
      assert.equal(count, 2, `Value "${val}" appears ${count} times, expected 2`);
    }
  });

  it("all cards start unflipped and unmatched", () => {
    const state = createGame(6, "emoji");
    assert.ok(state.cards.every(c => !c.flipped && !c.matched));
  });

  it("initial state has moves=0, matches=0, started=false", () => {
    const state = createGame(6, "emoji");
    assert.equal(state.moves, 0);
    assert.equal(state.matches, 0);
    assert.equal(state.started, false);
    assert.equal(state.startedAt, null);
  });

  it("works with default theme (emoji)", () => {
    const state = createGame(6);
    assert.equal(state.cards.length, 12);
    assert.equal(state.theme, "emoji");
  });

  it("each card has a unique id", () => {
    const state = createGame(8, "emoji");
    const ids = state.cards.map(c => c.id);
    const unique = new Set(ids);
    assert.equal(unique.size, ids.length);
  });
});

// ── flipCard ─────────────────────────────────────────────────────────────────

describe("flipCard", () => {
  it("flips an unflipped card", () => {
    const state = createGame(6, "emoji");
    const cardId = state.cards[0].id;
    const next = flipCard(state, cardId, 1000);
    assert.equal(next.cards[0].flipped, true);
  });

  it("does not mutate original state (immutable)", () => {
    const state = createGame(6, "emoji");
    const cardId = state.cards[0].id;
    flipCard(state, cardId, 1000);
    assert.equal(state.cards[0].flipped, false, "original state should be unchanged");
  });

  it("sets started=true on first flip", () => {
    const state = createGame(6, "emoji");
    const next = flipCard(state, state.cards[0].id, 2000);
    assert.equal(next.started, true);
    assert.equal(next.startedAt, 2000);
  });

  it("does not overwrite startedAt on second flip", () => {
    const state = createGame(6, "emoji");
    const s1 = flipCard(state, state.cards[0].id, 1000);
    const s2 = flipCard(s1,  state.cards[1].id, 2000);
    assert.equal(s2.startedAt, 1000);
  });

  it("ignores flip of already-matched card", () => {
    let state = createGame(6, "emoji");
    // Manually set a matched card
    state = {
      ...state,
      cards: state.cards.map((c, i) => i === 0 ? { ...c, matched: true, flipped: true } : c),
    };
    const next = flipCard(state, state.cards[0].id, 1000);
    assert.equal(next, state, "should return the same state object");
  });

  it("ignores flip when two unmatched cards are already flipped", () => {
    let state = createGame(6, "emoji");
    // Pre-flip two unmatched cards manually
    state = {
      ...state,
      cards: state.cards.map((c, i) =>
        i === 0 || i === 1 ? { ...c, flipped: true } : c
      ),
    };
    const result = flipCard(state, state.cards[2].id, 1000);
    assert.equal(result.cards[2].flipped, false, "third card should not flip");
  });

  it("sets firstCard on first flip of a pair", () => {
    const state = createGame(6, "emoji");
    const next = flipCard(state, state.cards[0].id, 1000);
    assert.equal(next.firstCard, state.cards[0].id);
  });
});

// ── checkMatch ────────────────────────────────────────────────────────────────

describe("checkMatch", () => {
  /** Helper: find two cards with the same value */
  function findMatchingPair(state) {
    const seen = {};
    for (const card of state.cards) {
      if (seen[card.value] !== undefined) return [seen[card.value], card.id];
      seen[card.value] = card.id;
    }
    return null;
  }

  /** Helper: find two cards with different values */
  function findNonMatchingPair(state) {
    const cards = state.cards;
    for (let i = 0; i < cards.length; i++) {
      for (let j = i + 1; j < cards.length; j++) {
        if (cards[i].value !== cards[j].value) return [cards[i].id, cards[j].id];
      }
    }
    return null;
  }

  it("marks cards as matched when values are the same", () => {
    let state = createGame(6, "emoji");
    const [id1, id2] = findMatchingPair(state);
    state = flipCard(state, id1, 1000);
    state = flipCard(state, id2, 2000);
    const next = checkMatch(state);
    assert.ok(next.cards.find(c => c.id === id1).matched);
    assert.ok(next.cards.find(c => c.id === id2).matched);
  });

  it("increments matches when a pair is found", () => {
    let state = createGame(6, "emoji");
    const [id1, id2] = findMatchingPair(state);
    state = flipCard(state, id1, 1000);
    state = flipCard(state, id2, 2000);
    const next = checkMatch(state);
    assert.equal(next.matches, 1);
  });

  it("flips cards back when values differ", () => {
    let state = createGame(6, "emoji");
    const [id1, id2] = findNonMatchingPair(state);
    state = flipCard(state, id1, 1000);
    state = flipCard(state, id2, 2000);
    const next = checkMatch(state);
    assert.equal(next.cards.find(c => c.id === id1).flipped, false);
    assert.equal(next.cards.find(c => c.id === id2).flipped, false);
  });

  it("increments moves regardless of match outcome", () => {
    // Matching pair
    let state = createGame(6, "emoji");
    const [m1, m2] = findMatchingPair(state);
    state = flipCard(state, m1, 1000);
    state = flipCard(state, m2, 2000);
    const afterMatch = checkMatch(state);
    assert.equal(afterMatch.moves, 1);

    // Non-matching pair
    let state2 = createGame(6, "emoji");
    const [n1, n2] = findNonMatchingPair(state2);
    state2 = flipCard(state2, n1, 1000);
    state2 = flipCard(state2, n2, 2000);
    const afterNoMatch = checkMatch(state2);
    assert.equal(afterNoMatch.moves, 1);
  });

  it("resets firstCard to null after check", () => {
    let state = createGame(6, "emoji");
    const [id1, id2] = findMatchingPair(state);
    state = flipCard(state, id1, 1000);
    state = flipCard(state, id2, 2000);
    const next = checkMatch(state);
    assert.equal(next.firstCard, null);
  });

  it("does not mutate original state", () => {
    let state = createGame(6, "emoji");
    const [id1, id2] = findMatchingPair(state);
    state = flipCard(state, id1, 1000);
    state = flipCard(state, id2, 2000);
    const snapshot = JSON.stringify(state);
    checkMatch(state);
    assert.equal(JSON.stringify(state), snapshot);
  });

  it("does nothing when fewer than 2 cards are flipped", () => {
    const state = createGame(6, "emoji");
    const result = checkMatch(state);
    assert.equal(result, state);
  });
});

// ── isWin ─────────────────────────────────────────────────────────────────────

describe("isWin", () => {
  it("returns false on fresh game", () => {
    const state = createGame(6, "emoji");
    assert.equal(isWin(state), false);
  });

  it("returns true when all pairs are matched", () => {
    const state = createGame(2, "emoji");
    // Manually set all as matched
    const allMatched = {
      ...state,
      matches: 2,
      cards: state.cards.map(c => ({ ...c, flipped: true, matched: true })),
    };
    assert.equal(isWin(allMatched), true);
  });

  it("returns false when only some pairs are matched", () => {
    const state = createGame(4, "emoji");
    const partial = { ...state, matches: 3 };
    assert.equal(isWin(partial), false);
  });
});

// ── getElapsed ────────────────────────────────────────────────────────────────

describe("getElapsed", () => {
  it("returns 0 before game starts", () => {
    const state = createGame(4, "emoji");
    assert.equal(getElapsed(state, Date.now()), 0);
  });

  it("returns elapsed ms after game starts", () => {
    const state = flipCard(createGame(4, "emoji"), 0, 1000);
    const elapsed = getElapsed(state, 3500);
    assert.equal(elapsed, 2500);
  });
});
