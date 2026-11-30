export type LightMode = 'off' | 'white' | 'color' | 'rainbow';
export type GameOptions = Record<string, string | number | boolean>;
export interface Station {
  day: number;
  title: string;
  story: string;
  game: string | null;
  goal: string;
  options: GameOptions;
}
export interface GameDefinition {
  title: string;
  entry: string;
  instructions: string;
}
export interface MapLayout {
  width: number;
  height: number;
  points: { day: number; x: number; y: number }[];
}
export interface HardwareConfig {
  pixelCount: number;
  gifts: Record<number, number[]>;
}
export interface LightSettings {
  mode: LightMode;
  color: string;
  brightness: number;
}
export interface LightState extends LightSettings {
  apiVersion: 1;
  simulated: boolean;
  pixelCount: number;
  giftDay: number | null;
  giftPixels: number[];
}
export interface GameSession {
  id: string;
  day: number;
  game: string;
  options: GameOptions;
}
export interface Controller {
  state(): Promise<LightState>;
  lights(settings: LightSettings): Promise<LightState>;
  start(day: number): Promise<GameSession>;
  win(session: GameSession): Promise<LightState>;
  cancel(session: GameSession): Promise<LightState>;
}
