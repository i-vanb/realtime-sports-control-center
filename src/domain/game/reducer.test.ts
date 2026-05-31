import { describe, expect, it } from "vitest";

import { createInitialGameState } from "./initial-state";
import { applyGameEvent } from "./reducer";

describe("applyGameEvent", () => {
  it("applies score changed event", () => {
    const state = createInitialGameState();

    const nextState = applyGameEvent(state, {
      id: "event_1",
      type: "SCORE_CHANGED",
      team: "home",
      previousScore: 0,
      nextScore: 2,
      version: 1,
      createdAt: 1,
    });

    expect(nextState.home.score).toBe(2);
    expect(nextState.away.score).toBe(0);
    expect(nextState.version).toBe(1);
  });
});
