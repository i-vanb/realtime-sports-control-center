import type { GameClock } from "../../../domain/game/game-state";

export function getDisplayRemainingMs(clock: GameClock, now: number): number {
  if (!clock.isRunning || clock.startedAt === null) {
    return clock.remainingMs;
  }

  return Math.max(0, clock.remainingMs - (now - clock.startedAt));
}
