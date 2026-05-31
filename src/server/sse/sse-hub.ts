import type { ServerMessage } from "../../domain/game/server-message";

export type SseHub = {
  broadcast(gameId: string, message: ServerMessage): void;
};
