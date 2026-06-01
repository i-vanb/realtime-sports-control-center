import { Link, useParams } from "react-router-dom";

import { useGameEvents } from "../../features/subscribe-game-events/use-game-events";
import { EventLog } from "../../widgets/event-log/event-log.tsx";
import { LiveScoreboard } from "../../widgets/live-scoreboard/live-scoreboard.tsx";
import "./scoreboard-page.css";

export function ScoreboardPage() {
  const { gameId } = useParams();
  const { snapshot, events, connectionStatus, error } = useGameEvents(gameId ?? null);

  if (!gameId) {
    return <h1>Select game for Live Scoreboard</h1>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  if (!snapshot) {
    return <p>Loading scoreboard...</p>;
  }

  return (
    <main className="scoreboard-page">
      <header className="scoreboard-page__header">
        <div>
          <h1 className="scoreboard-page__title">Live Scoreboard</h1>
          <p className="scoreboard-page__status">Connection: {connectionStatus}</p>
        </div>

        <Link to={`/operator/${gameId}`}>Open Operator Panel</Link>
      </header>

      <div className="scoreboard-page__content">
        <LiveScoreboard state={snapshot.state} />
      </div>

      <EventLog events={events} />
    </main>
  );
}
