# Real-Time Sports Control Center
A production-style real-time basketball control system where multiple operator panels and scoreboards stay synchronized through server-scoped SSE channels and a persisted event store.

The project demonstrates real-time state synchronization, event-driven architecture, server-authoritative game state, event persistence, undo via replay, and multi-game isolation.

## Key Engineering Decisions

- Server-authoritative game state
- Commands produce domain events
- State rebuilt through reducers
- Event persistence in SQLite
- Undo through event replay
- SSE scoped per game

## Demo

Create Game
→ Open Operator Panel
→ Open Scoreboard
→ Add Points
→ Watch Realtime Update
→ Undo
→ State Rebuild

## Why This Project

Most scoreboard applications can be implemented with a simple CRUD backend.

This project intentionally uses a command → event → state architecture to demonstrate:

- server-authoritative state
- deterministic state reconstruction
- event replay
- realtime synchronization
- multi-game runtime isolation

The goal was not to build a scoreboard.

The goal was to build a production-style realtime control system.

## Core Idea

The frontend never changes the official game state directly.

The Operator Panel sends commands:

~~~txt
ADD_POINTS
REMOVE_POINTS
ADD_FOUL
TAKE_TIMEOUT
START_GAME
START_CLOCK
STOP_CLOCK
SET_POSSESSION
UNDO
~~~

The server validates commands and produces resulting domain events:

~~~txt
SCORE_CHANGED
FOULS_CHANGED
TIMEOUTS_CHANGED
CLOCK_CHANGED
POSSESSION_CHANGED
PERIOD_CHANGED
GAME_STATUS_CHANGED
~~~

The official `GameState` is updated only on the server.

## Highlights
- Server-authoritative game state
- Event-sourced recovery from SQLite
- Scoped SSE per game
- Undo through event replay
- Multi-court ready runtime model

## Architecture

~~~txt
Operator Panel
  ↓ command
Game API
  ↓
GameService
  ↓
GameRuntimeManager
  ↓
GameRuntime
  ↓
GameEngine
  ↓
GameEvent
  ↓
SQLite EventStore
  ↓
Reducer
  ↓
GameState
  ↓
SSE broadcast by gameId
  ↓
Scoreboard / Event Log / Operator Panel
~~~

## Runtime Flow

### 1. Operator sends a command

~~~txt
POST /api/games/:gameId/commands
~~~

Example:

~~~json
{
  "type": "ADD_POINTS",
  "team": "home",
  "points": 2
}
~~~

### 2. Server validates the command

The command is checked against the current official game state.

For example:

- points cannot go below zero
- clock cannot start if it is already running
- timeout cannot be taken if no timeouts are left
- finished games reject further game actions

### 3. Server creates a resulting event

The server does not return a command-like event such as `POINTS_ADDED`.

Instead, it creates a resulting domain event:

~~~json
{
  "type": "SCORE_CHANGED",
  "team": "home",
  "previousScore": 24,
  "nextScore": 26
}
~~~

This keeps the model flexible.

Different commands can produce the same resulting event.

### 4. Event is persisted

Every accepted event is stored in SQLite.

The runtime uses an `EventStore` interface, so the storage implementation can be replaced later.

Current implementation:

~~~txt
SqliteEventStore
~~~

Possible future implementation:

~~~txt
PostgresEventStore
~~~

### 5. State is updated through reducer

The reducer applies the event to the previous state and produces the next official state.

~~~txt
GameState + GameEvent → next GameState
~~~

### 6. Server broadcasts update by gameId

SSE subscriptions are scoped on the server.

Clients connected to one game never receive events for another game.

~~~txt
GET /api/games/:gameId/events
~~~

## Multi-Game Support

The system supports multiple games running at the same time.

Each game has:

- `gameId`
- `courtId`
- home team
- away team
- independent event history
- independent runtime state
- independent SSE channel

The server uses `GameRuntimeManager` to isolate game runtimes.

~~~txt
game_1 → GameRuntime
game_2 → GameRuntime
game_3 → GameRuntime
~~~

## Persistence and Recovery

The game state is not stored as a mutable snapshot.

Instead, the system stores domain events.

On server restart:

~~~txt
load persisted events
  ↓
rebuild GameState with reducer
  ↓
continue game
~~~

This means the game can recover after server restart.

## Undo

Undo is implemented through event replay.

When the operator triggers `UNDO`:

~~~txt
remove latest event
  ↓
rebuild state from remaining events
  ↓
broadcast rebuilt state
~~~

The frontend receives the updated state through SSE.

If the event log changes because of undo, the frontend refreshes the history from the backend.

## Features

### Operator Panel

The Operator Panel can:

- add points
- remove points
- add fouls
- take timeouts
- set possession
- start game
- start clock
- stop clock
- end period
- undo last event
- finish game

### Live Scoreboard

The Live Scoreboard shows:

- home team
- away team
- score
- game clock
- period
- possession
- fouls
- timeouts
- game status
- connection status

### Event Log

The Event Log displays accepted domain events in real time.

Examples:

~~~txt
v1 · home score 0 → 2
v2 · away score 0 → 3
v3 · home fouls 0 → 1
~~~

## API

~~~txt
POST /api/games
GET  /api/games
GET  /api/games/:gameId
GET  /api/games/:gameId/history
POST /api/games/:gameId/commands
GET  /api/games/:gameId/events
~~~

### Create Game

~~~txt
POST /api/games
~~~

Body:

~~~json
{
  "courtId": "court_1",
  "homeTeamName": "Spurs",
  "awayTeamName": "Knicks"
}
~~~

### Get Games

~~~txt
GET /api/games
~~~

### Get Game Snapshot

~~~txt
GET /api/games/:gameId
~~~

Returns:

~~~json
{
  "session": {
    "id": "game-id",
    "courtId": "court_1",
    "homeTeamName": "Spurs",
    "awayTeamName": "Knicks",
    "status": "scheduled",
    "createdAt": 1780247619359
  },
  "state": {
    "gameId": "game-id",
    "status": "not_started",
    "home": {
      "id": "home",
      "name": "Spurs",
      "score": 0,
      "fouls": 0,
      "timeouts": 7
    },
    "away": {
      "id": "away",
      "name": "Knicks",
      "score": 0,
      "fouls": 0,
      "timeouts": 7
    }
  }
}
~~~

### Send Command

~~~txt
POST /api/games/:gameId/commands
~~~

Example:

~~~json
{
  "type": "ADD_POINTS",
  "team": "home",
  "points": 2
}
~~~

### Subscribe to Game Events

~~~txt
GET /api/games/:gameId/events
~~~

The server sends:

~~~txt
GAME_STATE_SYNCED
GAME_UPDATED
COMMAND_REJECTED
~~~

## Project Structure

~~~txt
src/
  client/
    app/
    features/
    pages/
    shared/
    widgets/

  domain/
    game/
    game-session/

  server/
    api/
    application/
    game-engine/
    game-runtime/
    sse/
    storage/
~~~

## Main Layers

### Domain

Contains pure types and logic:

~~~txt
GameState
GameCommand
GameEvent
Reducer
Validation
Initial State
~~~

The domain layer does not depend on React, Express, SQLite or browser APIs.

### Game Engine

Transforms valid commands into resulting domain events.

~~~txt
GameCommand + GameState → GameEvent
~~~

### Game Runtime

Owns runtime state for a single game.

It can:

- restore state from persisted events
- execute commands
- persist events
- rebuild state
- undo latest event

### Game Runtime Manager

Manages multiple independent game runtimes.

### Storage

Storage is accessed through interfaces:

~~~txt
EventStore
GameSessionStore
~~~

Current implementations:

~~~txt
SqliteEventStore
SqliteGameSessionStore
InMemoryEventStore
InMemoryGameSessionStore
~~~

### Application Service

`GameService` is the main server-side application facade.

API routes talk to `GameService`, not directly to runtime or storage.

### SSE Hub

SSE connections are grouped by `gameId`.

Only clients subscribed to a specific game receive updates for that game.

## Run Locally

Install dependencies:

~~~bash
npm install
~~~

Start backend:

~~~bash
npm run server:dev
~~~

Start frontend:

~~~bash
npm run dev
~~~

Frontend:

~~~txt
http://localhost:5173
~~~

Backend:

~~~txt
http://localhost:3001
~~~

## Quality Checks

~~~bash
npm run quality
~~~

This runs:

~~~txt
typecheck
lint
format check
tests
~~~

## Tech Stack

- React
- TypeScript
- Node.js
- Express
- Server-Sent Events
- SQLite
- Vite
- Vitest
- ESLint
- Prettier
