import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";

import { CreateGamePage } from "../pages/create-game/create-game-page.tsx";
import { OperatorPage } from "../pages/operator/operator-page";
import { ScoreboardPage } from "../pages/scoreboard/scoreboard-page";
import "./app.css";

export function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <nav className="app-nav">
          <Link to="/create-game">Create Game</Link>
          {" | "}
          <Link to="/operator">Operator</Link>
          {" | "}
          <Link to="/scoreboard">Scoreboard</Link>
        </nav>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<Navigate to="/create-game" replace />} />
            <Route path="/create-game" element={<CreateGamePage />} />
            <Route path="/operator" element={<OperatorPage />} />
            <Route path="/operator/:gameId" element={<OperatorPage />} />
            <Route path="/scoreboard" element={<ScoreboardPage />} />
            <Route path="/scoreboard/:gameId" element={<ScoreboardPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
