import { describe, expect, it } from "vitest";

import type { GameCommand } from "../../domain/game/game-command";
import { InMemoryEventStore } from "../storage/in-memory-event-store";
import { InMemoryGameSessionStore } from "../storage/in-memory-game-session-store";
import { GameRuntimeManager } from "./game-runtime-manager";

describe("GameRuntimeManager", () => {
  it("keeps different games isolated", async () => {
    const eventStore = new InMemoryEventStore();
    const sessionStore = new InMemoryGameSessionStore();
    const manager = new GameRuntimeManager(eventStore, sessionStore);

    const firstGame = await manager.createGame({
      courtId: "court_1",
      homeTeamName: "Spurs",
      awayTeamName: "Knicks",
    });

    const secondGame = await manager.createGame({
      courtId: "court_2",
      homeTeamName: "Lakers",
      awayTeamName: "Celtics",
    });

    const addHomePoints: GameCommand = {
      type: "ADD_POINTS",
      team: "home",
      points: 2,
    };

    await manager.executeCommand(firstGame.session.id, addHomePoints);

    const firstSnapshot = await manager.getSnapshot(firstGame.session.id);
    const secondSnapshot = await manager.getSnapshot(secondGame.session.id);

    expect(firstSnapshot?.state.home.score).toBe(2);
    expect(secondSnapshot?.state.home.score).toBe(0);
  });
});
