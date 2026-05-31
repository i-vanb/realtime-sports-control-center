import type { GameCommand } from "../../../domain/game/game-command";
import type { TeamSide } from "../../../domain/game/game-state";

type TeamControlsProps = {
  team: TeamSide;
  teamName: string;
  disabled: boolean;
  onCommand: (command: GameCommand) => void;
};

export function TeamControls({ team, teamName, disabled, onCommand }: TeamControlsProps) {
  return (
    <section>
      <h2>{teamName}</h2>

      <button
        disabled={disabled}
        onClick={() => onCommand({ type: "ADD_POINTS", team, points: 1 })}
      >
        +1
      </button>

      <button
        disabled={disabled}
        onClick={() => onCommand({ type: "ADD_POINTS", team, points: 2 })}
      >
        +2
      </button>

      <button
        disabled={disabled}
        onClick={() => onCommand({ type: "ADD_POINTS", team, points: 3 })}
      >
        +3
      </button>

      <button
        disabled={disabled}
        onClick={() => onCommand({ type: "REMOVE_POINTS", team, points: 1 })}
      >
        -1
      </button>

      <button
        disabled={disabled}
        onClick={() => onCommand({ type: "REMOVE_POINTS", team, points: 2 })}
      >
        -2
      </button>

      <button
        disabled={disabled}
        onClick={() => onCommand({ type: "REMOVE_POINTS", team, points: 3 })}
      >
        -3
      </button>

      <button disabled={disabled} onClick={() => onCommand({ type: "ADD_FOUL", team })}>
        Foul
      </button>

      <button disabled={disabled} onClick={() => onCommand({ type: "TAKE_TIMEOUT", team })}>
        Timeout
      </button>

      <button disabled={disabled} onClick={() => onCommand({ type: "SET_POSSESSION", team })}>
        Possession
      </button>
    </section>
  );
}
