// Local declarations for the unchanged upstream module; not part of the ESP export.
export interface Card {
  id: number;
  value: string;
  flipped: boolean;
  matched: boolean;
}
export interface GameState {
  cards: Card[];
  firstCard: number | null;
  moves: number;
  matches: number;
  started: boolean;
  startedAt: number | null;
  theme: string;
  pairCount: number;
}
export const THEMES: Record<
  string,
  { label: { en: string; ja: string }; values: string[] }
>;
export function shuffle<T>(array: T[]): T[];
export function getThemeValues(theme: string, count: number): string[];
export function createGame(pairCount: number, theme?: string): GameState;
export function flipCard(
  state: GameState,
  cardId: number,
  now?: number,
): GameState;
export function checkMatch(state: GameState): GameState;
export function isWin(state: GameState): boolean;
export function getElapsed(state: GameState, now: number): number;
