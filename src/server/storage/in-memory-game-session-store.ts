import type { GameSession } from "../../domain/game-session/game-session";
import type { CreateGameSessionInput, GameSessionStore } from "./game-session-store";

export class InMemoryGameSessionStore implements GameSessionStore {
  private readonly sessionsById = new Map<string, GameSession>();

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

    this.sessionsById.set(session.id, session);

    return session;
  }

  async getSession(gameId: string): Promise<GameSession | null> {
    await resolve();

    return this.sessionsById.get(gameId) ?? null;
  }

  async updateSessionStatus(gameId: string, status: GameSession["status"]): Promise<void> {
    await resolve();

    const session = this.sessionsById.get(gameId);

    if (!session) {
      return;
    }

    this.sessionsById.set(gameId, {
      ...session,
      status,
    });
  }

  async listSessions(): Promise<GameSession[]> {
    await resolve();

    return [...this.sessionsById.values()];
  }
}

async function resolve(): Promise<void> {
  return Promise.resolve();
}
