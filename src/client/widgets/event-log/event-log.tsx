import type { GameEvent } from "../../../domain/game/game-event";
import "./event-log.css";

type EventLogProps = {
  events: GameEvent[];
};

export function EventLog({ events }: EventLogProps) {
  if (events.length === 0) {
    return (
      <section className="event-log">
        <h2 className="event-log__title">Event Log</h2>
        <p className="event-log__empty">No events yet.</p>
      </section>
    );
  }

  return (
    <section className="event-log">
      <h2 className="event-log__title">Event Log</h2>

      <ol className="event-log__list">
        {events.map((event) => (
          <li className="event-log__item" key={event.id}>
            <span className="event-log__version">v{event.version}</span>
            <span className="event-log__text">{formatEvent(event)}</span>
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
