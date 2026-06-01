import type { GameSession } from "../../domain/game-session/game-session";

export type CreateGameSessionInput = {
  courtId: string;
  homeTeamName: string;
  awayTeamName: string;
};

export type GameSessionStore = {
  createSession(input: CreateGameSessionInput): Promise<GameSession>;

  getSession(gameId: string): Promise<GameSession | null>;

  updateSessionStatus(gameId: string, status: GameSession["status"]): Promise<void>;

  listSessions(): Promise<GameSession[]>;
};
