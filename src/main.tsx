import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { MSW_ENABLED } from "@shared/config/api";

import { App } from "@app/App";

import "./index.css";

async function bootstrap() {
  if (MSW_ENABLED && import.meta.env.DEV) {
    const { worker } = await import("@mocks/browser");
    await worker.start({ onUnhandledRequest: "bypass" });
  }

  const rootElement = document.getElementById("root");

  if (rootElement) {
    createRoot(rootElement).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  }
}

void bootstrap();
