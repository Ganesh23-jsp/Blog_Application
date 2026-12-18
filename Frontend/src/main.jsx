import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles/base.css";
import "./styles/shell.css";
import "./styles/cards.css";
import "./styles/reader.css";
import "./styles/forms.css";
import "./styles/auth.css";
import "./styles/overlays.css";
import "./styles/settings.css";
import "./styles/landing.css";
import "./styles/admin.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
