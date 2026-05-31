import type { GameClock, GamePeriod, GameStatus, TeamSide } from "./game-state";

export type GameEventBase = {
  id: string;
  version: number;
  createdAt: number;
  commandId?: string;
};

export type ScoreChangedEvent = GameEventBase & {
  type: "SCORE_CHANGED";
  team: TeamSide;
  previousScore: number;
  nextScore: number;
};

export type FoulsChangedEvent = GameEventBase & {
  type: "FOULS_CHANGED";
  team: TeamSide;
  previousFouls: number;
  nextFouls: number;
};

export type TimeoutsChangedEvent = GameEventBase & {
  type: "TIMEOUTS_CHANGED";
  team: TeamSide;
  previousTimeouts: number;
  nextTimeouts: number;
};

export type ClockChangedEvent = GameEventBase & {
  type: "CLOCK_CHANGED";
  previousClock: GameClock;
  nextClock: GameClock;
};

export type PossessionChangedEvent = GameEventBase & {
  type: "POSSESSION_CHANGED";
  previousPossession: TeamSide | null;
  nextPossession: TeamSide | null;
};

export type PeriodChangedEvent = GameEventBase & {
  type: "PERIOD_CHANGED";
  previousPeriod: GamePeriod;
  nextPeriod: GamePeriod;
};

export type GameStatusChangedEvent = GameEventBase & {
  type: "GAME_STATUS_CHANGED";
  previousStatus: GameStatus;
  nextStatus: GameStatus;
};

export type GameEvent =
  | ScoreChangedEvent
  | FoulsChangedEvent
  | TimeoutsChangedEvent
  | ClockChangedEvent
  | PossessionChangedEvent
  | PeriodChangedEvent
  | GameStatusChangedEvent;
