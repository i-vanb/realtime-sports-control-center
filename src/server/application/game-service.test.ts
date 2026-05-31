import { describe, expect, it, vi } from "vitest";

import type { GameCommand } from "../../domain/game/game-command";
import type { ServerMessage } from "../../domain/game/server-message";
import { GameRuntimeManager } from "../game-runtime/game-runtime-manager";
import type { SseHub } from "../sse/sse-hub";
import { InMemoryEventStore } from "../storage/in-memory-event-store";
import { InMemoryGameSessionStore } from "../storage/in-memory-game-session-store";
import { GameService } from "./game-service";

describe("GameService", () => {
  it("broadcasts game updates only for the target game", async () => {
    const eventStore = new InMemoryEventStore();
    const sessionStore = new InMemoryGameSessionStore();
    const runtimeManager = new GameRuntimeManager(eventStore, sessionStore);

    const broadcast = vi.fn<(gameId: string, message: ServerMessage) => void>();

    const sseHub: SseHub = {
      broadcast,
    };

    const service = new GameService(runtimeManager, sseHub);

    const firstGame = await service.createGame({
      courtId: "court_1",
      homeTeamName: "Spurs",
      awayTeamName: "Knicks",
    });

    const secondGame = await service.createGame({
      courtId: "court_2",
      homeTeamName: "Lakers",
      awayTeamName: "Celtics",
    });

    const command: GameCommand = {
      type: "ADD_POINTS",
      team: "home",
      points: 2,
    };

    await service.executeCommand(firstGame.session.id, command);

    expect(broadcast).toHaveBeenCalledTimes(1);
    expect(broadcast).toHaveBeenCalledWith(
      firstGame.session.id,
      expect.objectContaining({
        type: "GAME_UPDATED",
      }),
    );

    expect(broadcast).not.toHaveBeenCalledWith(secondGame.session.id, expect.anything());
  });
});
