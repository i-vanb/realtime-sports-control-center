import { BrowserRouter, Link, Route, Routes } from "react-router-dom";

import { OperatorPage } from "../pages/operator/operator-page";
import { ScoreboardPage } from "../pages/scoreboard/scoreboard-page";

export function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/operator">Operator</Link>
        {" | "}
        <Link to="/scoreboard">Scoreboard</Link>
      </nav>

      <Routes>
        <Route path="/operator" element={<OperatorPage />} />
        <Route path="/scoreboard" element={<ScoreboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}
