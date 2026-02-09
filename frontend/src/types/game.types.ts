export enum GameStatus {
  WAITING = "waiting",
  IN_PROGRESS = "in_progress",
  FINISHED = "finished",
}

export type Cell = {
  revealed: boolean;
  isDiamond: boolean;
  neighborDiamonds: number;
  revealedBy: string | null;
};

export type Player = {
  id: string;
  score: number;
};

export type GameState = {
  gameId: string;
  fieldSize: number;
  field: Cell[][];
  players: Player[];
  status: GameStatus;
  currentPlayerId: string | null;
};

export type GameCreatedEvent = {
  gameId: string;
  playerId: string;
};

export type GameJoinedEvent = {
  gameId: string;
  playerId: string;
};

export type GameOverEvent = {
  winnerId: string | null;
  players: Player[];
};

export type ErrorEvent = {
  message: string;
};

export type PlayerConnectedEvent = {
  playerId: string;
};

export type PlayerDisconnectedEvent = {
  playerId: string;
};
