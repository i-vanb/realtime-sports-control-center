import type { GameState } from "../../../domain/game/game-state";
import { ClockDisplay } from "./clock-display";
import "./live-scoreboard.css";

type LiveScoreboardProps = {
  state: GameState;
};

export function LiveScoreboard({ state }: LiveScoreboardProps) {
  return (
    <section className="live-scoreboard">
      <div className="live-scoreboard__meta">
        <span>
          Period {state.period.current} / {state.period.total}
        </span>

        <ClockDisplay clock={state.clock} />

        <span>Status: {state.status}</span>
      </div>

      <div className="live-scoreboard__score-row">
        <TeamScore name={state.home.name} score={state.home.score} />

        <strong className="live-scoreboard__separator">:</strong>

        <TeamScore name={state.away.name} score={state.away.score} />
      </div>

      <div className="live-scoreboard__details">
        <div className="live-scoreboard__detail">Possession: {state.possession ?? "none"}</div>

        <div className="live-scoreboard__detail">
          Fouls: {state.home.name} {state.home.fouls} · {state.away.name} {state.away.fouls}
        </div>

        <div className="live-scoreboard__detail">
          Timeouts: {state.home.name} {state.home.timeouts} · {state.away.name}{" "}
          {state.away.timeouts}
        </div>
      </div>
    </section>
  );
}

type TeamScoreProps = {
  name: string;
  score: number;
};

function TeamScore({ name, score }: TeamScoreProps) {
  return (
    <div className="live-scoreboard__team">
      <p className="live-scoreboard__team-name">{name}</p>
      <strong className="live-scoreboard__team-score">{score}</strong>
    </div>
  );
}
