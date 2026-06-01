import { useState } from "react";

import { useParams } from "react-router-dom";

import type { GameCommand } from "../../../domain/game/game-command";
import { useGameEvents } from "../../features/subscribe-game-events/use-game-events";
import { sendGameCommand } from "../../shared/api/game-api";
import { formatClock } from "../../shared/lib/format-clock";
import { getDisplayRemainingMs } from "../../shared/lib/get-display-clock";
import { useNow } from "../../shared/lib/use-now";
import { EventLog } from "../../widgets/event-log/event-log.tsx";
import { TeamControls } from "./team-controls.tsx";

export function OperatorPage() {
  const { gameId } = useParams();
  const { snapshot, events, connectionStatus, error } = useGameEvents(gameId ?? null);
  const [commandError, setCommandError] = useState<string | null>(null);
  const [isSendingCommand, setIsSendingCommand] = useState(false);
  const now = useNow();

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

  const displayRemainingMs = getDisplayRemainingMs(snapshot.state.clock, now);

  return (
    <main>
      <h1>Operator Panel</h1>

      <p>Connection: {connectionStatus}</p>

      {commandError ? <p>Command error: {commandError}</p> : null}

      <p>Clock: {formatClock(displayRemainingMs)}</p>
      <p>Status: {snapshot.state.status}</p>
      <p>Clock running: {snapshot.state.clock.isRunning ? "yes" : "no"}</p>

      <section>
        <h2>
          {snapshot.state.home.name} {snapshot.state.home.score} : {snapshot.state.away.score}{" "}
          {snapshot.state.away.name}
        </h2>

        <p>
          Period {snapshot.state.period.current} / {snapshot.state.period.total}
        </p>
      </section>

      <section>
        <h2>Game Controls</h2>

        <button
          disabled={isSendingCommand}
          onClick={() => void handleCommand({ type: "START_GAME" })}
        >
          Start Game
        </button>

        <button
          disabled={isSendingCommand}
          onClick={() => void handleCommand({ type: "START_CLOCK" })}
        >
          Start Clock
        </button>

        <button
          disabled={isSendingCommand}
          onClick={() => void handleCommand({ type: "STOP_CLOCK" })}
        >
          Stop Clock
        </button>

        <button
          disabled={isSendingCommand}
          onClick={() => void handleCommand({ type: "END_PERIOD" })}
        >
          End Period
        </button>

        <button disabled={isSendingCommand} onClick={() => void handleCommand({ type: "UNDO" })}>
          Undo
        </button>

        <button
          disabled={isSendingCommand}
          onClick={() => void handleCommand({ type: "FINISH_GAME" })}
        >
          Finish Game
        </button>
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

      <EventLog events={events} />
    </main>
  );
}
