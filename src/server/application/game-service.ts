import type { GameSession } from "../../domain/game-session/game-session";
import type { GameCommand } from "../../domain/game/game-command";
import type { GameEvent } from "../../domain/game/game-event";
import type { GameState } from "../../domain/game/game-state";
import type { ServerMessage } from "../../domain/game/server-message";
import { GameRuntimeManager } from "../game-runtime/game-runtime-manager";
import type { SseHub } from "../sse/sse-hub";
import type { CreateGameSessionInput } from "../storage/game-session-store";

export type GameCommandResult =
  | {
      ok: true;
      event: GameEvent | null;
      state: GameState;
    }
  | {
      ok: false;
      reason: string;
      state?: GameState;
    };

export type GameSnapshot = {
  session: GameSession;
  state: GameState;
};

export class GameService {
  private readonly runtimeManager: GameRuntimeManager;
  private readonly sseHub: SseHub;

  constructor(runtimeManager: GameRuntimeManager, sseHub: SseHub) {
    this.runtimeManager = runtimeManager;
    this.sseHub = sseHub;
  }

  async createGame(input: CreateGameSessionInput): Promise<GameSnapshot> {
    return this.runtimeManager.createGame(input);
  }

  async getGameSnapshot(gameId: string): Promise<GameSnapshot | null> {
    return this.runtimeManager.getSnapshot(gameId);
  }

  async executeCommand(gameId: string, command: GameCommand): Promise<GameCommandResult> {
    const result = await this.runtimeManager.executeCommand(gameId, command);

    if (!result) {
      return {
        ok: false,
        reason: "Game not found",
      };
    }

    if (!result.ok) {
      return result;
    }

    const message: ServerMessage = {
      type: "GAME_UPDATED",
      event: result.event,
      state: result.state,
    };

    this.sseHub.broadcast(gameId, message);

    return result;
  }

  async getGameEvents(gameId: string): Promise<GameEvent[] | null> {
    return this.runtimeManager.getGameEvents(gameId);
  }

  async listGames(): Promise<GameSession[]> {
    return this.runtimeManager.listGames();
  }
}
