import { useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import type { GameSession } from "../../../domain/game-session/game-session";
import { createGame, listGames } from "../../shared/api/game-api";

export function CreateGamePage() {
  const navigate = useNavigate();

  const [courtId, setCourtId] = useState("court_1");
  const [homeTeamName, setHomeTeamName] = useState("Spurs");
  const [awayTeamName, setAwayTeamName] = useState("Knicks");
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [games, setGames] = useState<GameSession[]>([]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setIsCreating(true);
      setError(null);

      const snapshot = await createGame({
        courtId,
        homeTeamName,
        awayTeamName,
      });

      void navigate(`/operator/${snapshot.session.id}`);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Failed to create game");
    } finally {
      setIsCreating(false);
    }
  }

  useEffect(() => {
    let isActive = true;

    async function loadGames(): Promise<void> {
      const response = await listGames();

      if (!isActive) {
        return;
      }

      setGames(response.games);
    }

    void loadGames();

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <main>
      <h1>Create Game</h1>

      <form onSubmit={(event) => void handleSubmit(event)}>
        <label>
          Court ID
          <input value={courtId} onChange={(event) => setCourtId(event.target.value)} />
        </label>

        <label>
          Home Team
          <input value={homeTeamName} onChange={(event) => setHomeTeamName(event.target.value)} />
        </label>

        <label>
          Away Team
          <input value={awayTeamName} onChange={(event) => setAwayTeamName(event.target.value)} />
        </label>

        {error ? <p>{error}</p> : null}

        <button disabled={isCreating} type="submit">
          {isCreating ? "Creating..." : "Create Game"}
        </button>
      </form>

      <section>
        <h2>Existing Games</h2>

        {games.length === 0 ? (
          <p>No games yet.</p>
        ) : (
          <ul>
            {games.map((game) => (
              <li key={game.id}>
                {game.homeTeamName} vs {game.awayTeamName} · {game.courtId}{" "}
                <Link to={`/operator/${game.id}`}>Operator</Link>{" "}
                <Link to={`/scoreboard/${game.id}`}>Scoreboard</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
