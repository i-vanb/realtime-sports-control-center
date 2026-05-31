import { describe, expect, it, vi } from "vitest";

import type { ServerMessage } from "../../domain/game/server-message";
import { InMemorySseHub } from "./in-memory-sse-hub";
import type { SseClient } from "./sse-hub";

describe("InMemorySseHub", () => {
  it("broadcasts messages only to clients subscribed to the target game", () => {
    const hub = new InMemorySseHub();

    const firstClientWrite = vi.fn<(message: string) => void>();
    const secondClientWrite = vi.fn<(message: string) => void>();

    const firstClient: SseClient = {
      write: firstClientWrite,
    };

    const secondClient: SseClient = {
      write: secondClientWrite,
    };

    hub.subscribe("game_1", firstClient);
    hub.subscribe("game_2", secondClient);

    const message: ServerMessage = {
      type: "COMMAND_REJECTED",
      reason: "Test message",
    };

    hub.broadcast("game_1", message);

    expect(firstClientWrite).toHaveBeenCalledTimes(1);
    expect(secondClientWrite).not.toHaveBeenCalled();
  });

  it("unsubscribes clients", () => {
    const hub = new InMemorySseHub();

    const write = vi.fn<(message: string) => void>();

    const client: SseClient = {
      write,
    };

    const unsubscribe = hub.subscribe("game_1", client);

    unsubscribe();

    hub.broadcast("game_1", {
      type: "COMMAND_REJECTED",
      reason: "Test message",
    });

    expect(write).not.toHaveBeenCalled();
  });
});
