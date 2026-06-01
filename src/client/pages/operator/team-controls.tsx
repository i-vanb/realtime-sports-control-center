import type { GameCommand } from "../../../domain/game/game-command";
import type { TeamSide } from "../../../domain/game/game-state";
import "./team-controls.css";

type TeamControlsProps = {
  team: TeamSide;
  teamName: string;
  disabled: boolean;
  onCommand: (command: GameCommand) => void;
};

export function TeamControls({ team, teamName, disabled, onCommand }: TeamControlsProps) {
  return (
    <section className="team-controls">
      <h2 className="team-controls__title">{teamName}</h2>

      <div className="team-controls__group">
        <span className="team-controls__label">Score</span>

        <div className="team-controls__buttons">
          <button
            className="team-controls__button"
            disabled={disabled}
            onClick={() => onCommand({ type: "ADD_POINTS", team, points: 1 })}
          >
            +1
          </button>

          <button
            className="team-controls__button"
            disabled={disabled}
            onClick={() => onCommand({ type: "ADD_POINTS", team, points: 2 })}
          >
            +2
          </button>

          <button
            className="team-controls__button"
            disabled={disabled}
            onClick={() => onCommand({ type: "ADD_POINTS", team, points: 3 })}
          >
            +3
          </button>

          <button
            className="team-controls__button"
            disabled={disabled}
            onClick={() => onCommand({ type: "REMOVE_POINTS", team, points: 1 })}
          >
            -1
          </button>

          <button
            className="team-controls__button"
            disabled={disabled}
            onClick={() => onCommand({ type: "REMOVE_POINTS", team, points: 2 })}
          >
            -2
          </button>

          <button
            className="team-controls__button"
            disabled={disabled}
            onClick={() => onCommand({ type: "REMOVE_POINTS", team, points: 3 })}
          >
            -3
          </button>
        </div>
      </div>

      <div className="team-controls__group">
        <span className="team-controls__label">Actions</span>

        <div className="team-controls__buttons">
          <button
            className="team-controls__button"
            disabled={disabled}
            onClick={() => onCommand({ type: "ADD_FOUL", team })}
          >
            Foul
          </button>

          <button
            className="team-controls__button"
            disabled={disabled}
            onClick={() => onCommand({ type: "TAKE_TIMEOUT", team })}
          >
            Timeout
          </button>

          <button
            className="team-controls__button"
            disabled={disabled}
            onClick={() => onCommand({ type: "SET_POSSESSION", team })}
          >
            Possession
          </button>
        </div>
      </div>
    </section>
  );
}
