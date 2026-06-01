import type { GameSession } from "../../domain/game-session/game-session";
import type { GameCommand } from "../../domain/game/game-command";
import type { GameEvent } from "../../domain/game/game-event.ts";
import type { GameState } from "../../domain/game/game-state";
import type { GameEngineResult } from "../game-engine/game-engine";
import type { EventStore } from "../storage/event-store";
import type { CreateGameSessionInput, GameSessionStore } from "../storage/game-session-store";
import { GameRuntime } from "./game-runtime";

export type GameRuntimeSnapshot = {
  session: GameSession;
  state: GameState;
};

export class GameRuntimeManager {
  private readonly runtimes = new Map<string, GameRuntime>();
  private readonly eventStore: EventStore;
  private readonly sessionStore: GameSessionStore;

  constructor(eventStore: EventStore, sessionStore: GameSessionStore) {
    this.eventStore = eventStore;
    this.sessionStore = sessionStore;
  }

  async executeCommand(gameId: string, command: GameCommand): Promise<GameEngineResult | null> {
    const session = await this.sessionStore.getSession(gameId);

    if (!session) {
      return null;
    }

    const runtime = this.getOrCreateRuntime(session);

    return runtime.execute(command);
  }

  async createGame(input: CreateGameSessionInput): Promise<GameRuntimeSnapshot> {
    const session = await this.sessionStore.createSession(input);

    const runtime = new GameRuntime(session.id, this.eventStore, {
      gameId: session.id,
      homeTeamName: session.homeTeamName,
      awayTeamName: session.awayTeamName,
    });

    this.runtimes.set(session.id, runtime);

    const state = await runtime.getState();

    return {
      session,
      state,
    };
  }

  async getSnapshot(gameId: string): Promise<GameRuntimeSnapshot | null> {
    const session = await this.sessionStore.getSession(gameId);

    if (!session) {
      return null;
    }

    const runtime = this.getOrCreateRuntime(session);
    const state = await runtime.getState();

    return {
      session,
      state,
    };
  }

  private getOrCreateRuntime(session: GameSession): GameRuntime {
    const existingRuntime = this.runtimes.get(session.id);

    if (existingRuntime) {
      return existingRuntime;
    }

    const runtime = new GameRuntime(session.id, this.eventStore, {
      gameId: session.id,
      homeTeamName: session.homeTeamName,
      awayTeamName: session.awayTeamName,
    });

    this.runtimes.set(session.id, runtime);

    return runtime;
  }

  async getGameEvents(gameId: string): Promise<GameEvent[] | null> {
    const session = await this.sessionStore.getSession(gameId);

    if (!session) {
      return null;
    }

    const runtime = this.getOrCreateRuntime(session);

    return runtime.getEvents();
  }

  async listGames(): Promise<GameSession[]> {
    return this.sessionStore.listSessions();
  }
}
