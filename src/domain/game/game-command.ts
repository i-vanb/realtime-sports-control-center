import type { TeamSide } from "./game-state";

export type AddPointsCommand = {
  type: "ADD_POINTS";
  team: TeamSide;
  points: 1 | 2 | 3;
};

export type RemovePointsCommand = {
  type: "REMOVE_POINTS";
  team: TeamSide;
  points: 1 | 2 | 3;
};

export type AddFoulCommand = {
  type: "ADD_FOUL";
  team: TeamSide;
};

export type TakeTimeoutCommand = {
  type: "TAKE_TIMEOUT";
  team: TeamSide;
};

export type StartClockCommand = {
  type: "START_CLOCK";
};

export type StopClockCommand = {
  type: "STOP_CLOCK";
};

export type SetPossessionCommand = {
  type: "SET_POSSESSION";
  team: TeamSide | null;
};

export type EndPeriodCommand = {
  type: "END_PERIOD";
};

export type StartGameCommand = {
  type: "START_GAME";
};

export type FinishGameCommand = {
  type: "FINISH_GAME";
};

export type UndoCommand = {
  type: "UNDO";
};

export type AdjustClockCommand = {
  type: "ADJUST_CLOCK";
  deltaMs: number;
};

export type SetClockCommand = {
  type: "SET_CLOCK";
  remainingMs: number;
};

export type GameCommand =
  | AddPointsCommand
  | RemovePointsCommand
  | AddFoulCommand
  | TakeTimeoutCommand
  | StartClockCommand
  | StopClockCommand
  | SetPossessionCommand
  | EndPeriodCommand
  | StartGameCommand
  | FinishGameCommand
  | UndoCommand
  | AdjustClockCommand
  | SetClockCommand;
