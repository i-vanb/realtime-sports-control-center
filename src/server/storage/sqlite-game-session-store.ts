import type Database from "better-sqlite3";

import type { GameSession } from "../../domain/game-session/game-session";
import type { CreateGameSessionInput, GameSessionStore } from "./game-session-store";

type GameSessionRow = {
  id: string;
  court_id: string;
  home_team_name: string;
  away_team_name: string;
  status: GameSession["status"];
  created_at: number;
};

export class SqliteGameSessionStore implements GameSessionStore {
  private readonly database: Database.Database;

  constructor(database: Database.Database) {
    this.database = database;
  }

  async createSession(input: CreateGameSessionInput): Promise<GameSession> {
    await resolve();

    const session: GameSession = {
      id: crypto.randomUUID(),
      courtId: input.courtId,
      homeTeamName: input.homeTeamName,
      awayTeamName: input.awayTeamName,
      status: "scheduled",
      createdAt: Date.now(),
    };

    this.database
      .prepare(
        `
          INSERT INTO game_sessions (
            id,
            court_id,
            home_team_name,
            away_team_name,
            status,
            created_at
          )
          VALUES (?, ?, ?, ?, ?, ?)
        `,
      )
      .run(
        session.id,
        session.courtId,
        session.homeTeamName,
        session.awayTeamName,
        session.status,
        session.createdAt,
      );

    return session;
  }

  async getSession(gameId: string): Promise<GameSession | null> {
    await resolve();

    const row = this.database
      .prepare(
        `
          SELECT
            id,
            court_id,
            home_team_name,
            away_team_name,
            status,
            created_at
          FROM game_sessions
          WHERE id = ?
        `,
      )
      .get(gameId) as GameSessionRow | undefined;

    if (!row) {
      return null;
    }

    return mapRowToGameSession(row);
  }

  async updateSessionStatus(gameId: string, status: GameSession["status"]): Promise<void> {
    await resolve();

    this.database
      .prepare(
        `
          UPDATE game_sessions
          SET status = ?
          WHERE id = ?
        `,
      )
      .run(status, gameId);
  }

  async listSessions(): Promise<GameSession[]> {
    await resolve();

    const rows = this.database
      .prepare(
        `
        SELECT
          id,
          court_id,
          home_team_name,
          away_team_name,
          status,
          created_at
        FROM game_sessions
        ORDER BY created_at DESC
      `,
      )
      .all() as GameSessionRow[];

    return rows.map(mapRowToGameSession);
  }
}

function mapRowToGameSession(row: GameSessionRow): GameSession {
  return {
    id: row.id,
    courtId: row.court_id,
    homeTeamName: row.home_team_name,
    awayTeamName: row.away_team_name,
    status: row.status,
    createdAt: row.created_at,
  };
}

async function resolve(): Promise<void> {
  return Promise.resolve();
}
