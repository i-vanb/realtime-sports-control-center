import { useEffect, useState } from "react";

import type { ServerMessage } from "../../../domain/game/server-message";
import type { GameSnapshot } from "../../shared/api/game-api";
import { createGameEventsUrl, getGameSnapshot } from "../../shared/api/game-api";

export type ConnectionStatus = "idle" | "connecting" | "connected" | "disconnected" | "error";

export type UseGameEventsResult = {
  snapshot: GameSnapshot | null;
  connectionStatus: ConnectionStatus;
  error: string | null;
};

export function useGameEvents(gameId: string | null): UseGameEventsResult {
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("idle");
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

        const initialSnapshot = await getGameSnapshot(activeGameId);

        if (!isActive) {
          return;
        }

        setSnapshot(initialSnapshot);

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
    connectionStatus: gameId ? connectionStatus : "idle",
    error: gameId ? error : null,
  };
}
