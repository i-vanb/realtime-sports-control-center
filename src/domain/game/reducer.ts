import type { GameEvent } from "./game-event";
import type { GameState } from "./game-state";

export function applyGameEvent(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case "SCORE_CHANGED":
      return {
        ...state,
        [event.team]: {
          ...state[event.team],
          score: event.nextScore,
        },
        version: event.version,
      };

    case "FOULS_CHANGED":
      return {
        ...state,
        [event.team]: {
          ...state[event.team],
          fouls: event.nextFouls,
        },
        version: event.version,
      };

    case "TIMEOUTS_CHANGED":
      return {
        ...state,
        [event.team]: {
          ...state[event.team],
          timeouts: event.nextTimeouts,
        },
        version: event.version,
      };

    case "CLOCK_CHANGED":
      return {
        ...state,
        clock: event.nextClock,
        version: event.version,
      };

    case "POSSESSION_CHANGED":
      return {
        ...state,
        possession: event.nextPossession,
        version: event.version,
      };

    case "PERIOD_CHANGED":
      return {
        ...state,
        period: event.nextPeriod,
        version: event.version,
      };

    case "GAME_STATUS_CHANGED":
      return {
        ...state,
        status: event.nextStatus,
        version: event.version,
      };

    default: {
      const exhaustiveCheck: never = event;
      return exhaustiveCheck;
    }
  }
}
