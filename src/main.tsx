import "@fontsource/kanit/600.css";
import "@fontsource/kanit/600-italic.css";
import "@fontsource/kanit/900-italic.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./styles/base.css";
import "./styles/screens.css";
import { ErrorBoundary } from "./ui/ErrorBoundary.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary label="The menu">
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
