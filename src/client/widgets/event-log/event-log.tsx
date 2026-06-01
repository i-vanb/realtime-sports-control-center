import type { GameEvent } from "../../../domain/game/game-event";

type EventLogProps = {
  events: GameEvent[];
};

export function EventLog({ events }: EventLogProps) {
  if (events.length === 0) {
    return <p>No events yet.</p>;
  }

  return (
    <section>
      <h2>Event Log</h2>

      <ol>
        {events.map((event) => (
          <li key={event.id}>
            v{event.version} · {formatEvent(event)}
          </li>
        ))}
      </ol>
    </section>
  );
}

function formatEvent(event: GameEvent): string {
  switch (event.type) {
    case "SCORE_CHANGED":
      return `${event.team} score ${event.previousScore} → ${event.nextScore}`;

    case "FOULS_CHANGED":
      return `${event.team} fouls ${event.previousFouls} → ${event.nextFouls}`;

    case "TIMEOUTS_CHANGED":
      return `${event.team} timeouts ${event.previousTimeouts} → ${event.nextTimeouts}`;

    case "CLOCK_CHANGED":
      return "Clock changed";

    case "POSSESSION_CHANGED":
      return `Possession ${event.previousPossession ?? "none"} → ${event.nextPossession ?? "none"}`;

    case "PERIOD_CHANGED":
      return `Period ${event.previousPeriod.current} → ${event.nextPeriod.current}`;

    case "GAME_STATUS_CHANGED":
      return `Status ${event.previousStatus} → ${event.nextStatus}`;

    default: {
      const exhaustiveCheck: never = event;
      return exhaustiveCheck;
    }
  }
}
