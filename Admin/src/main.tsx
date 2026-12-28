import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./styles/base.css";
import { App } from "./app/App";

const rootEl = document.getElementById("root");
if (!rootEl) {
	throw new Error("Root element #root not found.");
}

createRoot(rootEl).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
