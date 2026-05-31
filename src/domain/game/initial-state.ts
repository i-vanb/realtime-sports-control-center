import type { GameState } from "./game-state";

export const DEFAULT_PERIOD_LENGTH_MS = 12 * 60 * 1000;

export function createInitialGameState(): GameState {
  return {
    gameId: "game_1",

    status: "not_started",

    home: {
      id: "home",
      name: "Home",
      score: 0,
      fouls: 0,
      timeouts: 7,
    },

    away: {
      id: "away",
      name: "Away",
      score: 0,
      fouls: 0,
      timeouts: 7,
    },

    clock: {
      remainingMs: DEFAULT_PERIOD_LENGTH_MS,
      isRunning: false,
      startedAt: null,
    },

    period: {
      current: 1,
      total: 4,
    },

    possession: null,

    version: 0,
  };
}
