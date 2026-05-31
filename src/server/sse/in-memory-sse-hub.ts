import type { ServerMessage } from "../../domain/game/server-message";
import type { SseClient, SseHub } from "./sse-hub";

export class InMemorySseHub implements SseHub {
  private readonly clientsByGameId = new Map<string, Set<SseClient>>();

  subscribe(gameId: string, client: SseClient): () => void {
    const clients = this.getClients(gameId);

    clients.add(client);

    return () => {
      clients.delete(client);

      if (clients.size === 0) {
        this.clientsByGameId.delete(gameId);
      }
    };
  }

  broadcast(gameId: string, message: ServerMessage): void {
    const clients = this.clientsByGameId.get(gameId);

    if (!clients) {
      return;
    }

    const serializedMessage = `data: ${JSON.stringify(message)}\n\n`;

    for (const client of clients) {
      client.write(serializedMessage);
    }
  }

  private getClients(gameId: string): Set<SseClient> {
    const existingClients = this.clientsByGameId.get(gameId);

    if (existingClients) {
      return existingClients;
    }

    const clients = new Set<SseClient>();

    this.clientsByGameId.set(gameId, clients);

    return clients;
  }
}
