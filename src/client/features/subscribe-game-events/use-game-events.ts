import { useEffect, useState } from "react";

import type { GameEvent } from "../../../domain/game/game-event.ts";
import type { ServerMessage } from "../../../domain/game/server-message";
import {
  type GameSnapshot,
  createGameEventsUrl,
  getGameHistory,
  getGameSnapshot,
} from "../../shared/api/game-api";

export type ConnectionStatus = "idle" | "connecting" | "connected" | "disconnected" | "error";

export type UseGameEventsResult = {
  snapshot: GameSnapshot | null;
  events: GameEvent[];
  connectionStatus: ConnectionStatus;
  error: string | null;
};

export function useGameEvents(gameId: string | null): UseGameEventsResult {
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("idle");
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!gameId) {
      return;
    }

    const activeGameId = gameId;
    let isActive = true;
    let eventSource: EventSource | null = null;

    async function connect(): Promise<void> {
      try {
        setConnectionStatus("connecting");
        setError(null);

        const [initialSnapshot, history] = await Promise.all([
          getGameSnapshot(activeGameId),
          getGameHistory(activeGameId),
        ]);

        if (!isActive) {
          return;
        }

        setSnapshot(initialSnapshot);
        setEvents(history.events);

        eventSource = new EventSource(createGameEventsUrl(activeGameId));

        eventSource.onopen = () => {
          if (!isActive) {
            return;
          }

          setConnectionStatus("connected");
        };

        eventSource.onmessage = (event) => {
          if (!isActive) {
            return;
          }

          const rawData = String(event.data);
          const message = JSON.parse(rawData) as ServerMessage;

          if (message.type === "GAME_STATE_SYNCED" || message.type === "GAME_UPDATED") {
            setSnapshot((currentSnapshot) => {
              if (!currentSnapshot) {
                return {
                  session: initialSnapshot.session,
                  state: message.state,
                };
              }

              return {
                ...currentSnapshot,
                state: message.state,
              };
            });
          }

          if (message.type === "GAME_UPDATED") {
            if (message.event) {
              const nextEvent = message.event;

              setEvents((currentEvents) => [...currentEvents, nextEvent]);
              return;
            }

            void getGameHistory(activeGameId).then((history) => {
              if (!isActive) {
                return;
              }

              setEvents(history.events);
            });
          }
        };

        eventSource.onerror = () => {
          if (!isActive) {
            return;
          }

          setConnectionStatus("error");
        };
      } catch (caughtError) {
        if (!isActive) {
          return;
        }

        setConnectionStatus("error");
        setError(caughtError instanceof Error ? caughtError.message : "Failed to load game");
      }
    }

    void connect();

    return () => {
      isActive = false;
      eventSource?.close();
      setConnectionStatus("disconnected");
    };
  }, [gameId]);

  return {
    snapshot: gameId ? snapshot : null,
    events: gameId ? events : [],
    connectionStatus: gameId ? connectionStatus : "idle",
    error: gameId ? error : null,
  };
}
