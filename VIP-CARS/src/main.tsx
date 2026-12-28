import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/global.css";
import { PublicInventoryProvider } from "./context/PublicInventoryContext";
import { PublicSettingsProvider } from "./context/PublicSettingsContext";
import { App } from "./app/App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PublicSettingsProvider>
      <PublicInventoryProvider>
        <App />
      </PublicInventoryProvider>
    </PublicSettingsProvider>
  </StrictMode>,
);
