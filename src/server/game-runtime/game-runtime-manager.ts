import type { GameState } from "../../domain/game/game-state";
import type { EventStore } from "../storage/event-store";
import { GameRuntime } from "./game-runtime";

export class GameRuntimeManager {
  private readonly runtimes = new Map<string, GameRuntime>();
  private readonly eventStore: EventStore;

  constructor(eventStore: EventStore) {
    this.eventStore = eventStore;
  }

  getRuntime(gameId: string): GameRuntime {
    const existingRuntime = this.runtimes.get(gameId);

    if (existingRuntime) {
      return existingRuntime;
    }

    const runtime = new GameRuntime(gameId, this.eventStore);

    this.runtimes.set(gameId, runtime);

    return runtime;
  }

  async getGameState(gameId: string): Promise<GameState> {
    const runtime = this.getRuntime(gameId);

    return runtime.getState();
  }
}
