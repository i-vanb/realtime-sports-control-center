import type { GameEvent } from "../../domain/game/game-event";

export type EventStore = {
  loadEvents(gameId: string): Promise<GameEvent[]>;

  appendEvent(gameId: string, event: GameEvent): Promise<void>;

  deleteLastEvent(gameId: string): Promise<void>;
};
