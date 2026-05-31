import cors from "cors";
import express from "express";

import { createGamesApi } from "./api/games-api";
import { GameService } from "./application/game-service";
import { GameRuntimeManager } from "./game-runtime/game-runtime-manager";
import { InMemorySseHub } from "./sse/in-memory-sse-hub";
import { createDatabase } from "./storage/database";
import { SqliteEventStore } from "./storage/sqlite-event-store";
import { SqliteGameSessionStore } from "./storage/sqlite-game-session-store";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: false,
  }),
);

app.use(express.json());

const database = createDatabase();

const eventStore = new SqliteEventStore(database);
const sessionStore = new SqliteGameSessionStore(database);
const runtimeManager = new GameRuntimeManager(eventStore, sessionStore);
const sseHub = new InMemorySseHub();
const gameService = new GameService(runtimeManager, sseHub);

app.use("/api", createGamesApi(gameService, sseHub));

const port = 3001;

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`, gameService);
});
