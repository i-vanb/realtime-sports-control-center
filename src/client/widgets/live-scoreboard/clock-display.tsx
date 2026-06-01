import type { GameClock } from "../../../domain/game/game-state";
import { formatClock } from "../../shared/lib/format-clock";
import { getDisplayRemainingMs } from "../../shared/lib/get-display-clock";
import { useNow } from "../../shared/lib/use-now";

type ClockDisplayProps = {
  clock: GameClock;
};

export function ClockDisplay({ clock }: ClockDisplayProps) {
  const now = useNow();
  const displayRemainingMs = getDisplayRemainingMs(clock, now);

  return <div className="live-scoreboard__clock">{formatClock(displayRemainingMs)}</div>;
}
