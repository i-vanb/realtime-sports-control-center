import type { GameCommand } from "../../domain/game/game-command";
import type { CreateGameSessionInput } from "../storage/game-session-store";

export function parseCreateGameInput(body: unknown): CreateGameSessionInput {
  if (!isRecord(body)) {
    throw new Error("Request body must be an object");
  }

  const { courtId, homeTeamName, awayTeamName } = body;

  if (typeof courtId !== "string" || courtId.trim() === "") {
    throw new Error("courtId must be a non-empty string");
  }

  if (typeof homeTeamName !== "string" || homeTeamName.trim() === "") {
    throw new Error("homeTeamName must be a non-empty string");
  }

  if (typeof awayTeamName !== "string" || awayTeamName.trim() === "") {
    throw new Error("awayTeamName must be a non-empty string");
  }

  return {
    courtId,
    homeTeamName,
    awayTeamName,
  };
}

export function parseGameCommand(body: unknown): GameCommand {
  if (!isRecord(body)) {
    throw new Error("Request body must be an object");
  }

  if (typeof body.type !== "string") {
    throw new Error("command type must be a string");
  }

  return body as GameCommand;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
