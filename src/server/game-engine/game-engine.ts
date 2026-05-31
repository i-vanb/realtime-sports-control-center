import type { GameCommand } from "../../domain/game/game-command";
import type { GameEvent } from "../../domain/game/game-event";
import type { GameState } from "../../domain/game/game-state";
import { applyGameEvent } from "../../domain/game/reducer";
import { validateGameCommand } from "../../domain/game/validation";

export type GameEngineResult =
  | {
      ok: true;
      event: GameEvent | null;
      state: GameState;
    }
  | {
      ok: false;
      reason: string;
      state: GameState;
    };

export function handleGameCommand(state: GameState, command: GameCommand): GameEngineResult {
  const validation = validateGameCommand(state, command);

  if (!validation.ok) {
    return {
      ok: false,
      reason: validation.reason,
      state,
    };
  }

  const event = createEventFromCommand(state, command);
  const nextState = applyGameEvent(state, event);

  return {
    ok: true,
    event,
    state: nextState,
  };
}

function createEventFromCommand(state: GameState, command: GameCommand): GameEvent {
  const base = createEventBase(state);

  switch (command.type) {
    case "ADD_POINTS": {
      const previousScore = state[command.team].score;
      const nextScore = previousScore + command.points;

      return {
        ...base,
        type: "SCORE_CHANGED",
        team: command.team,
        previousScore,
        nextScore,
      };
    }

    case "REMOVE_POINTS": {
      const previousScore = state[command.team].score;
      const nextScore = previousScore - command.points;

      return {
        ...base,
        type: "SCORE_CHANGED",
        team: command.team,
        previousScore,
        nextScore,
      };
    }

    case "ADD_FOUL": {
      const previousFouls = state[command.team].fouls;
      const nextFouls = previousFouls + 1;

      return {
        ...base,
        type: "FOULS_CHANGED",
        team: command.team,
        previousFouls,
        nextFouls,
      };
    }

    case "TAKE_TIMEOUT": {
      const previousTimeouts = state[command.team].timeouts;
      const nextTimeouts = previousTimeouts - 1;

      return {
        ...base,
        type: "TIMEOUTS_CHANGED",
        team: command.team,
        previousTimeouts,
        nextTimeouts,
      };
    }

    case "START_CLOCK":
      return {
        ...base,
        type: "CLOCK_CHANGED",
        previousClock: state.clock,
        nextClock: {
          ...state.clock,
          isRunning: true,
          startedAt: Date.now(),
        },
      };

    case "STOP_CLOCK": {
      const now = Date.now();

      const elapsedMs = state.clock.startedAt === null ? 0 : now - state.clock.startedAt;

      const nextRemainingMs = Math.max(0, state.clock.remainingMs - elapsedMs);

      return {
        ...base,
        type: "CLOCK_CHANGED",
        previousClock: state.clock,
        nextClock: {
          remainingMs: nextRemainingMs,
          isRunning: false,
          startedAt: null,
        },
      };
    }

    case "ADJUST_CLOCK":
      return {
        ...base,
        type: "CLOCK_CHANGED",
        previousClock: state.clock,
        nextClock: {
          ...state.clock,
          remainingMs: state.clock.remainingMs + command.deltaMs,
        },
      };

    case "SET_CLOCK":
      return {
        ...base,
        type: "CLOCK_CHANGED",
        previousClock: state.clock,
        nextClock: {
          ...state.clock,
          remainingMs: command.remainingMs,
        },
      };

    case "SET_POSSESSION":
      return {
        ...base,
        type: "POSSESSION_CHANGED",
        previousPossession: state.possession,
        nextPossession: command.team,
      };

    case "END_PERIOD":
      return {
        ...base,
        type: "PERIOD_CHANGED",
        previousPeriod: state.period,
        nextPeriod: {
          ...state.period,
          current: state.period.current + 1,
        },
      };

    case "START_GAME":
      return {
        ...base,
        type: "GAME_STATUS_CHANGED",
        previousStatus: state.status,
        nextStatus: "in_progress",
      };

    case "FINISH_GAME":
      return {
        ...base,
        type: "GAME_STATUS_CHANGED",
        previousStatus: state.status,
        nextStatus: "finished",
      };

    case "UNDO":
      throw new Error("UNDO is handled by event history, not by createEventFromCommand");

    default: {
      const exhaustiveCheck: never = command;
      return exhaustiveCheck;
    }
  }
}

function createEventBase(state: GameState) {
  return {
    id: crypto.randomUUID(),
    version: state.version + 1,
    createdAt: Date.now(),
  };
}
