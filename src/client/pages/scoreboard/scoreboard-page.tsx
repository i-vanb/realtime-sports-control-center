import { useParams } from "react-router-dom";

import { useGameEvents } from "../../features/subscribe-game-events/use-game-events";
import { formatClock } from "../../shared/lib/format-clock.ts";
import { getDisplayRemainingMs } from "../../shared/lib/get-display-clock.ts";
import { useNow } from "../../shared/lib/use-now.ts";
import { EventLog } from "../../widgets/event-log/event-log.tsx";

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

      <p>Connection: {connectionStatus}</p>

      <h3>{formatClock(displayRemainingMs)}</h3>

      <section>
        <h2>
          {snapshot.state.home.name} {snapshot.state.home.score} : {snapshot.state.away.score}{" "}
          {snapshot.state.away.name}
        </h2>

        <p>
          Period {snapshot.state.period.current} / {snapshot.state.period.total}
        </p>
      </section>

      <EventLog events={events} />
    </main>
  );
}
