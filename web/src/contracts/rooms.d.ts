export interface RoomAction {
  id: number;
  payload: Record<string, unknown>;
}
export interface RoomState {
  room: string;
  role: 0 | 1;
  ready: boolean;
  joined: boolean;
  revision: number;
  snapshot: Record<string, unknown> | null;
  action: RoomAction | null;
  receivedAction: number;
  processedAction: number;
  guestSeen: number;
}
export interface RoomCredentials {
  room: string;
  token: string;
}
