import type { GameEvent } from "./game-event";
import type { GameState } from "./game-state";

export type GameStateSyncedMessage = {
  type: "GAME_STATE_SYNCED";
  state: GameState;
};

export type GameUpdatedMessage = {
  type: "GAME_UPDATED";
  event: GameEvent | null;
  state: GameState;
};

export type CommandRejectedMessage = {
  type: "COMMAND_REJECTED";
  commandId?: string;
  reason: string;
};

export type ServerMessage = GameStateSyncedMessage | GameUpdatedMessage | CommandRejectedMessage;
