import { useParams } from "react-router-dom";

import { useGameEvents } from "../../features/subscribe-game-events/use-game-events";

export function ScoreboardPage() {
  const { gameId } = useParams();
  const { snapshot, connectionStatus, error } = useGameEvents(gameId ?? null);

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
    <main>
      <h1>Live Scoreboard</h1>

      <p>Connection: {connectionStatus}</p>

      <section>
        <h2>
          {snapshot.state.home.name} {snapshot.state.home.score} : {snapshot.state.away.score}{" "}
          {snapshot.state.away.name}
        </h2>

        <p>
          Period {snapshot.state.period.current} / {snapshot.state.period.total}
        </p>
      </section>
    </main>
  );
}
