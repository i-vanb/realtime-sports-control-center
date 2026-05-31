import type Database from "better-sqlite3";

import type { GameEvent } from "../../domain/game/game-event";
import type { EventStore } from "./event-store";

type GameEventRow = {
  payload: string;
};

export class SqliteEventStore implements EventStore {
  private readonly database: Database.Database;

  constructor(database: Database.Database) {
    this.database = database;
  }

  async loadEvents(gameId: string): Promise<GameEvent[]> {
    await resolve();

    const rows = this.database
      .prepare(
        `
          SELECT payload
          FROM game_events
          WHERE game_id = ?
          ORDER BY version ASC
        `,
      )
      .all(gameId) as GameEventRow[];

    return rows.map((row) => JSON.parse(row.payload) as GameEvent);
  }

  async appendEvent(gameId: string, event: GameEvent): Promise<void> {
    await resolve();

    this.database
      .prepare(
        `
          INSERT INTO game_events (
            id,
            game_id,
            version,
            type,
            payload,
            created_at
          )
          VALUES (?, ?, ?, ?, ?, ?)
        `,
      )
      .run(event.id, gameId, event.version, event.type, JSON.stringify(event), event.createdAt);
  }

  async deleteLastEvent(gameId: string): Promise<void> {
    await resolve();

    this.database
      .prepare(
        `
          DELETE FROM game_events
          WHERE id = (
            SELECT id
            FROM game_events
            WHERE game_id = ?
            ORDER BY version DESC
            LIMIT 1
          )
        `,
      )
      .run(gameId);
  }
}

async function resolve(): Promise<void> {
  return Promise.resolve();
}
