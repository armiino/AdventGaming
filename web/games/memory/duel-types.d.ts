export type Player = 0 | 1;
export interface DuelCard {
  id: number;
  value: string | null;
  flipped: boolean;
  matched: boolean;
}
export interface DuelView {
  revision: number;
  round: number;
  pairCount: number;
  cards: DuelCard[];
  phase: 'playing' | 'checking' | 'finished';
  turn: Player;
  scores: [number, number];
  winner: Player | 'draw' | null;
  moves: number;
  matches: number;
}
export interface FlipAction {
  cardId: number;
  revision: number;
  round: number;
}
