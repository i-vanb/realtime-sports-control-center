import type { ServerMessage } from "../../domain/game/server-message";

export type SseClient = {
  write(message: string): void;
  close?: () => void;
};

export type SseHub = {
  broadcast(gameId: string, message: ServerMessage): void;
};
