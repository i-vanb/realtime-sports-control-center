import type { GameCommand } from "./game-command";
import type { GameState } from "./game-state";
import { DEFAULT_PERIOD_LENGTH_MS } from "./initial-state";

export type ValidationResult =
  | {
      ok: true;
    }
  | {
      ok: false;
      reason: string;
    };

export function validateGameCommand(state: GameState, command: GameCommand): ValidationResult {
  switch (command.type) {
    case "ADD_POINTS":
      if (state.status === "finished") {
        return reject("Cannot add points because game is finished");
      }

      return accept();

    case "REMOVE_POINTS": {
      const currentScore = state[command.team].score;

      if (currentScore - command.points < 0) {
        return reject("Cannot remove points below zero");
      }

      return accept();
    }

    case "ADD_FOUL":
      if (state.status === "finished") {
        return reject("Cannot add foul because game is finished");
      }

      return accept();

    case "TAKE_TIMEOUT": {
      const currentTimeouts = state[command.team].timeouts;

      if (currentTimeouts <= 0) {
        return reject("Cannot take timeout because no timeouts left");
      }

      return accept();
    }

    case "START_CLOCK":
      if (state.status !== "in_progress") {
        return reject("Cannot start clock because game is not in progress");
      }

      if (state.clock.isRunning) {
        return reject("Cannot start clock because it is already running");
      }

      return accept();

    case "STOP_CLOCK":
      if (!state.clock.isRunning) {
        return reject("Cannot stop clock because it is already stopped");
      }

      return accept();

    case "ADJUST_CLOCK": {
      const nextRemainingMs = state.clock.remainingMs + command.deltaMs;

      if (state.clock.isRunning) {
        return reject("Cannot adjust clock while it is running");
      }

      if (nextRemainingMs < 0) {
        return reject("Cannot adjust clock below zero");
      }

      if (nextRemainingMs > DEFAULT_PERIOD_LENGTH_MS) {
        return reject("Cannot adjust clock beyond period length");
      }

      return accept();
    }

    case "SET_CLOCK":
      if (state.clock.isRunning) {
        return reject("Cannot set clock while it is running");
      }

      if (command.remainingMs < 0) {
        return reject("Cannot set clock below zero");
      }

      if (command.remainingMs > DEFAULT_PERIOD_LENGTH_MS) {
        return reject("Cannot set clock beyond period length");
      }

      return accept();

    case "SET_POSSESSION":
      if (state.status === "finished") {
        return reject("Cannot set possession because game is finished");
      }

      return accept();

    case "END_PERIOD":
      if (state.period.current >= state.period.total) {
        return reject("Cannot end period because this is the final period");
      }

      return accept();

    case "START_GAME":
      if (state.status !== "not_started") {
        return reject("Cannot start game because it has already started");
      }

      return accept();

    case "FINISH_GAME":
      if (state.status === "finished") {
        return reject("Cannot finish game because it is already finished");
      }

      return accept();

    case "UNDO":
      return accept();

    default: {
      const exhaustiveCheck: never = command;
      return exhaustiveCheck;
    }
  }
}

function accept(): ValidationResult {
  return { ok: true };
}

function reject(reason: string): ValidationResult {
  return {
    ok: false,
    reason,
  };
}
