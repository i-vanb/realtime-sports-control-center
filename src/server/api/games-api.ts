import { Router } from "express";

import type { GameService } from "../application/game-service";
import type { InMemorySseHub } from "../sse/in-memory-sse-hub";
import { parseCreateGameInput, parseGameCommand } from "./request-parsers";

export function createGamesApi(gameService: GameService, sseHub: InMemorySseHub): Router {
  const router = Router();

  router.post("/games", async (request, response) => {
    try {
      const input = parseCreateGameInput(request.body);
      const snapshot = await gameService.createGame(input);

      response.status(201).json(snapshot);
    } catch (error) {
      response.status(400).json({
        error: error instanceof Error ? error.message : "Invalid request body",
      });
    }
  });

  router.get("/games", async (_request, response) => {
    const games = await gameService.listGames();

    response.json({
      games,
    });
  });

  router.get("/games/:gameId", async (request, response) => {
    const snapshot = await gameService.getGameSnapshot(request.params.gameId);

    if (!snapshot) {
      response.status(404).json({
        error: "Game not found",
      });
      return;
    }

    response.json(snapshot);
  });

  router.post("/games/:gameId/commands", async (request, response) => {
    const command = parseGameCommand(request.body);

    const result = await gameService.executeCommand(request.params.gameId, command);

    if (!result.ok) {
      response.status(400).json(result);
      return;
    }

    response.json(result);
  });

  router.get("/games/:gameId/history", async (request, response) => {
    const events = await gameService.getGameEvents(request.params.gameId);

    if (!events) {
      response.status(404).json({
        error: "Game not found",
      });
      return;
    }

    response.json({
      events,
    });
  });

  router.get("/games/:gameId/events", async (request, response) => {
    const snapshot = await gameService.getGameSnapshot(request.params.gameId);

    if (!snapshot) {
      response.status(404).json({
        error: "Game not found",
      });
      return;
    }

    response.setHeader("Content-Type", "text/event-stream");
    response.setHeader("Cache-Control", "no-cache");
    response.setHeader("Connection", "keep-alive");

    response.write(
      `data: ${JSON.stringify({
        type: "GAME_STATE_SYNCED",
        state: snapshot.state,
      })}\n\n`,
    );

    const unsubscribe = sseHub.subscribe(request.params.gameId, {
      write: (message) => {
        response.write(message);
      },
    });

    request.on("close", () => {
      unsubscribe();
      response.end();
    });
  });

  return router;
}
