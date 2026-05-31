export type TeamSide = "home" | "away";

export type GameStatus = "not_started" | "in_progress" | "paused" | "finished";

export type TeamState = {
  id: string;
  name: string;
  score: number;
  fouls: number;
  timeouts: number;
};

export type GameClock = {
  remainingMs: number;
  isRunning: boolean;
  startedAt: number | null;
};

export type GamePeriod = {
  current: number;
  total: number;
};

export type GameState = {
  gameId: string;
  status: GameStatus;
  home: TeamState;
  away: TeamState;
  clock: GameClock;
  period: GamePeriod;
  possession: TeamSide | null;
  version: number;
};
