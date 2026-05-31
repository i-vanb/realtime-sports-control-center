import type { GameEvent } from "../../domain/game/game-event";
import type { EventStore } from "./event-store";

export class InMemoryEventStore implements EventStore {
  private readonly eventsByGameId = new Map<string, GameEvent[]>();

  async loadEvents(gameId: string): Promise<GameEvent[]> {
    await resolve();

    return [...this.getEvents(gameId)];
  }

  async appendEvent(gameId: string, event: GameEvent): Promise<void> {
    await resolve();

    this.getEvents(gameId).push(event);
  }

  async deleteLastEvent(gameId: string): Promise<void> {
    await resolve();

    const events = this.getEvents(gameId);

    events.pop();
  }

  private getEvents(gameId: string): GameEvent[] {
    const existingEvents = this.eventsByGameId.get(gameId);

    if (existingEvents) {
      return existingEvents;
    }

    const events: GameEvent[] = [];

    this.eventsByGameId.set(gameId, events);

    return events;
  }
}

async function resolve(): Promise<void> {
  return Promise.resolve();
}
