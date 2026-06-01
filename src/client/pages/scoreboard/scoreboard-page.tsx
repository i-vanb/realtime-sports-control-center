import { Link, useParams } from "react-router-dom";

import { useGameEvents } from "../../features/subscribe-game-events/use-game-events";
import { formatClock } from "../../shared/lib/format-clock.ts";
import { getDisplayRemainingMs } from "../../shared/lib/get-display-clock.ts";
import { useNow } from "../../shared/lib/use-now.ts";
import { EventLog } from "../../widgets/event-log/event-log.tsx";
import { LiveScoreboard } from "../../widgets/live-scoreboard/live-scoreboard.tsx";

export function ScoreboardPage() {
  const { gameId } = useParams();
  const { snapshot, events, connectionStatus, error } = useGameEvents(gameId ?? null);
  const now = useNow();

  if (!gameId) {
    return <h1>Select game for Live Scoreboard</h1>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  if (!snapshot) {
    return <p>Loading scoreboard...</p>;
  }

  const displayRemainingMs = getDisplayRemainingMs(snapshot.state.clock, now);

  return (
    <main>
      <h1>Live Scoreboard</h1>

      <p>
        <Link to={`/operator/${gameId}`}>Open Operator Panel</Link>
      </p>

      <p>Connection: {connectionStatus}</p>

      <h3>{formatClock(displayRemainingMs)}</h3>

      <LiveScoreboard state={snapshot.state} />

      <EventLog events={events} />
    </main>
  );
}
