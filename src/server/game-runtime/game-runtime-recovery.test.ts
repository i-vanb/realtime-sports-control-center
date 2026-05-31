import { unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { createDatabase } from "../storage/database";
import { SqliteEventStore } from "../storage/sqlite-event-store";
import { GameRuntime } from "./game-runtime";

let databasePath: string | null = null;

afterEach(() => {
  if (!databasePath) {
    return;
  }

  try {
    unlinkSync(databasePath);
    unlinkSync(`${databasePath}-shm`);
    unlinkSync(`${databasePath}-wal`);
  } catch {
    // SQLite may not create all sidecar files.
  }

  databasePath = null;
});

describe("GameRuntime recovery", () => {
  it("restores game state from persisted events", async () => {
    databasePath = join(tmpdir(), `sports-control-center-test-${crypto.randomUUID()}.db`);

    const firstDatabase = createDatabase(databasePath);
    const firstEventStore = new SqliteEventStore(firstDatabase);
    const firstRuntime = new GameRuntime("game_1", firstEventStore);

    await firstRuntime.execute({
      type: "ADD_POINTS",
      team: "home",
      points: 2,
    });

    await firstRuntime.execute({
      type: "ADD_POINTS",
      team: "away",
      points: 3,
    });

    firstDatabase.close();

    const secondDatabase = createDatabase(databasePath);
    const secondEventStore = new SqliteEventStore(secondDatabase);
    const secondRuntime = new GameRuntime("game_1", secondEventStore);

    const restoredState = await secondRuntime.getState();

    expect(restoredState.home.score).toBe(2);
    expect(restoredState.away.score).toBe(3);
    expect(restoredState.version).toBe(2);

    secondDatabase.close();
  });
});
