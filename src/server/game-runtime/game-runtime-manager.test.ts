import { describe, expect, it } from "vitest";

import type { GameCommand } from "../../domain/game/game-command";
import { InMemoryEventStore } from "../storage/in-memory-event-store";
import { GameRuntimeManager } from "./game-runtime-manager";

describe("GameRuntimeManager", () => {
  it("keeps different games isolated", async () => {
    const eventStore = new InMemoryEventStore();
    const manager = new GameRuntimeManager(eventStore);

    const addHomePoints: GameCommand = {
      type: "ADD_POINTS",
      team: "home",
      points: 2,
    };

    await manager.getRuntime("game_1").execute(addHomePoints);

    const game1State = await manager.getGameState("game_1");
    const game2State = await manager.getGameState("game_2");

    expect(game1State.home.score).toBe(2);
    expect(game2State.home.score).toBe(0);
  });
});
