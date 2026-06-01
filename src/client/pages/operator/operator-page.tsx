import { useState } from "react";

import { Link, useParams } from "react-router-dom";

import type { GameCommand } from "../../../domain/game/game-command";
import { useGameEvents } from "../../features/subscribe-game-events/use-game-events";
import { sendGameCommand } from "../../shared/api/game-api";
import { EventLog } from "../../widgets/event-log/event-log.tsx";
import { LiveScoreboard } from "../../widgets/live-scoreboard/live-scoreboard.tsx";
import { TeamControls } from "./team-controls.tsx";
import "./operator-page.css";

export function OperatorPage() {
  const { gameId } = useParams();
  const { snapshot, events, connectionStatus, error } = useGameEvents(gameId ?? null);
  const [commandError, setCommandError] = useState<string | null>(null);
  const [isSendingCommand, setIsSendingCommand] = useState(false);

  async function handleCommand(command: GameCommand): Promise<void> {
    if (!gameId) {
      return;
    }

    try {
      setIsSendingCommand(true);
      setCommandError(null);

      const result = await sendGameCommand(gameId, command);

      if (!result.ok) {
        setCommandError(result.reason);
      }
    } catch (caughtError) {
      setCommandError(
        caughtError instanceof Error ? caughtError.message : "Failed to send command",
      );
    } finally {
      setIsSendingCommand(false);
    }
  }

  if (!gameId) {
    return <h1>Select game for Operator Panel</h1>;
  }

  if (error) {
    return <p>Error: {error}</p>;
  }

  if (!snapshot) {
    return <p>Loading game...</p>;
  }

  return (
    <main className="operator-page">
      <header className="operator-page__header">
        <div>
          <h1 className="operator-page__title">Operator Panel</h1>
          <p className="operator-page__status">Connection: {connectionStatus}</p>
        </div>

        <Link to={`/scoreboard/${gameId}`}>Open Scoreboard</Link>
      </header>

      {commandError ? <p className="operator-page__error">Command error: {commandError}</p> : null}

      <div className="operator-page__grid">
        <div>
          <LiveScoreboard state={snapshot.state} />
          <EventLog events={events} />
        </div>

        <aside className="operator-page__controls">
          <section className="operator-page__game-controls">
            <h2>Game Controls</h2>

            <div className="operator-page__button-row">
              <button
                className="operator-page__button"
                disabled={isSendingCommand}
                onClick={() => void handleCommand({ type: "START_GAME" })}
              >
                Start Game
              </button>

              <button
                className="operator-page__button"
                disabled={isSendingCommand}
                onClick={() => void handleCommand({ type: "START_CLOCK" })}
              >
                Start Clock
              </button>

              <button
                className="operator-page__button"
                disabled={isSendingCommand}
                onClick={() => void handleCommand({ type: "STOP_CLOCK" })}
              >
                Stop Clock
              </button>

              <button
                className="operator-page__button"
                disabled={isSendingCommand}
                onClick={() => void handleCommand({ type: "END_PERIOD" })}
              >
                End Period
              </button>

              <button
                className="operator-page__button"
                disabled={isSendingCommand}
                onClick={() => void handleCommand({ type: "UNDO" })}
              >
                Undo
              </button>

              <button
                className="operator-page__button"
                disabled={isSendingCommand}
                onClick={() => void handleCommand({ type: "FINISH_GAME" })}
              >
                Finish Game
              </button>
            </div>
          </section>

          <TeamControls
            team="home"
            teamName={snapshot.state.home.name}
            disabled={isSendingCommand}
            onCommand={(command) => {
              void handleCommand(command);
            }}
          />

          <TeamControls
            team="away"
            teamName={snapshot.state.away.name}
            disabled={isSendingCommand}
            onCommand={(command) => {
              void handleCommand(command);
            }}
          />
        </aside>
      </div>
    </main>
  );
}
