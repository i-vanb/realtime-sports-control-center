import type { GameSession } from "../../../domain/game-session/game-session";
import type { GameCommand } from "../../../domain/game/game-command";
import type { GameEvent } from "../../../domain/game/game-event.ts";
import type { GameState } from "../../../domain/game/game-state";

export type GameSnapshot = {
  session: GameSession;
  state: GameState;
};

export type CreateGameInput = {
  courtId: string;
  homeTeamName: string;
  awayTeamName: string;
};

export type CommandResult =
  | {
      ok: true;
      state: GameState;
    }
  | {
      ok: false;
      reason: string;
      state?: GameState;
    };

export type GameHistoryResponse = {
  events: GameEvent[];
};

export type GamesListResponse = {
  games: GameSession[];
};


declare global {
  interface ImportMetaEnv {
    readonly VITE_API_URL?: string;
  }
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? "";

export async function createGame(input: CreateGameInput): Promise<GameSnapshot> {
  const response = await fetch(`${API_BASE_URL}/games`, {
    method: "POST",
    headers: createJsonHeaders(),
    body: JSON.stringify(input),
  });

  return readJson<GameSnapshot>(response);
}

export async function getGameSnapshot(gameId: string): Promise<GameSnapshot> {
  const response = await fetch(`${API_BASE_URL}/games/${gameId}`);

  return readJson<GameSnapshot>(response);
}

export async function sendGameCommand(
  gameId: string,
  command: GameCommand,
): Promise<CommandResult> {
  const response = await fetch(`${API_BASE_URL}/games/${gameId}/commands`, {
    method: "POST",
    headers: createJsonHeaders(),
    body: JSON.stringify(command),
  });

  return readJson<CommandResult>(response);
}

export function createGameEventsUrl(gameId: string): string {
  return `${API_BASE_URL}/games/${gameId}/events`;
}

function createJsonHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json",
  };
}

async function readJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as unknown;

  if (!response.ok) {
    throw new Error(getErrorMessage(data));
  }

  return data as T;
}

function getErrorMessage(data: unknown): string {
  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
  ) {
    return data.error;
  }

  if (
    typeof data === "object" &&
    data !== null &&
    "reason" in data &&
    typeof data.reason === "string"
  ) {
    return data.reason;
  }

  return "Request failed";
}

export async function getGameHistory(gameId: string): Promise<GameHistoryResponse> {
  const response = await fetch(`${API_BASE_URL}/games/${gameId}/history`);

  return readJson<GameHistoryResponse>(response);
}

export async function listGames(): Promise<GamesListResponse> {
  const response = await fetch(`${API_BASE_URL}/games`);

  return readJson<GamesListResponse>(response);
}
