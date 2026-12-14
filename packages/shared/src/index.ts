export const MAX_PLAYERS_PER_ROOM = 4;
export const MAX_PLAYER_NAME_LENGTH = 20;

export interface PlayerSummary {
  id: string;
  name: string;
}

export interface RoomJoinedPayload {
  roomId: string;
  playerId: string;
  players: PlayerSummary[];
}

export interface RoomPlayersPayload {
  players: PlayerSummary[];
}

export interface RoomErrorPayload {
  message: string;
}

export interface ClientToServerEvents {
  "room:create": (payload: { playerName: string }) => void;
  "room:join": (payload: { roomId: string; playerName: string }) => void;
  "room:leave": () => void;
}

export interface ServerToClientEvents {
  "room:joined": (payload: RoomJoinedPayload) => void;
  "room:players": (payload: RoomPlayersPayload) => void;
  "room:left": () => void;
  "room:error": (payload: RoomErrorPayload) => void;
}

export function readPlayerName(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const name = value.trim();
  if (name.length === 0 || name.length > MAX_PLAYER_NAME_LENGTH) return null;

  return name;
}

export function readRoomId(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const roomId = value.trim().toUpperCase();
  return /^[A-F0-9]{6}$/.test(roomId) ? roomId : null;
}