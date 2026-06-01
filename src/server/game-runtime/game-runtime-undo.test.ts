import { describe, expect, it } from "vitest";

import { InMemoryEventStore } from "../storage/in-memory-event-store";
import { GameRuntime } from "./game-runtime";

describe("GameRuntime undo", () => {
  it("removes the last event and rebuilds state", async () => {
    const eventStore = new InMemoryEventStore();
    const runtime = new GameRuntime("game_1", eventStore);

    await runtime.execute({
      type: "ADD_POINTS",
      team: "home",
      points: 2,
    });

    await runtime.execute({
      type: "ADD_POINTS",
      team: "away",
      points: 3,
    });

    const undoResult = await runtime.execute({
      type: "UNDO",
    });

    const state = await runtime.getState();
    const events = await runtime.getEvents();

    expect(undoResult.ok).toBe(true);
    expect(state.home.score).toBe(2);
    expect(state.away.score).toBe(0);
    expect(state.version).toBe(1);
    expect(events).toHaveLength(1);
  });
});
