import type { GameCommand } from "../../domain/game/game-command";
import type { GameEvent } from "../../domain/game/game-event";
import type { GameState } from "../../domain/game/game-state";
import { createInitialGameState } from "../../domain/game/initial-state";
import type { CreateInitialGameStateOptions } from "../../domain/game/initial-state";
import { applyGameEvent } from "../../domain/game/reducer";
import { type GameEngineResult, handleGameCommand } from "../game-engine/game-engine";
import type { EventStore } from "../storage/event-store";

export class GameRuntime {
  private readonly gameId: string;
  private readonly eventStore: EventStore;
  private readonly initialStateOptions: CreateInitialGameStateOptions;
  private state: GameState;
  private events: GameEvent[] = [];
  private isRestored = false;

  constructor(
    gameId: string,
    eventStore: EventStore,
    initialStateOptions: CreateInitialGameStateOptions = {},
  ) {
    this.gameId = gameId;
    this.eventStore = eventStore;
    this.initialStateOptions = {
      ...initialStateOptions,
      gameId,
    };
    this.state = createInitialGameState(this.initialStateOptions);
  }

  async restore(): Promise<void> {
    if (this.isRestored) {
      return;
    }

    this.events = await this.eventStore.loadEvents(this.gameId);
    this.state = rebuildState(createInitialGameState(this.initialStateOptions), this.events);
    this.isRestored = true;
  }

  async getState(): Promise<GameState> {
    await this.restore();
    return this.state;
  }

  async getEvents(): Promise<GameEvent[]> {
    await this.restore();
    return [...this.events];
  }

  async execute(command: GameCommand): Promise<GameEngineResult> {
    await this.restore();

    if (command.type === "UNDO") {
      return this.undo();
    }

    const result = handleGameCommand(this.state, command);

    if (!result.ok) {
      return result;
    }

    if (result.event === null) {
      return result;
    }

    await this.eventStore.appendEvent(this.gameId, result.event);

    this.events.push(result.event);
    this.state = result.state;

    return result;
  }

  private async undo(): Promise<GameEngineResult> {
    if (this.events.length === 0) {
      return {
        ok: false,
        reason: "Cannot undo because event history is empty",
        state: this.state,
      };
    }

    await this.eventStore.deleteLastEvent(this.gameId);

    this.events = this.events.slice(0, -1);
    this.state = rebuildState(createInitialGameState(this.initialStateOptions), this.events);

    return {
      ok: true,
      event: null,
      state: this.state,
    };
  }
}

function rebuildState(initialState: GameState, events: GameEvent[]): GameState {
  return events.reduce(applyGameEvent, initialState);
}
