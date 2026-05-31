export type GameSessionStatus = "scheduled" | "live" | "finished";

export type GameSession = {
  id: string;
  courtId: string;
  homeTeamName: string;
  awayTeamName: string;
  status: GameSessionStatus;
  createdAt: number;
};
