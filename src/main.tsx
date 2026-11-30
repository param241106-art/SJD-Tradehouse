import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App, { preloadCurrentRoute } from "./App";
import { startAnalytics } from "./lib/site";
import "./index.css";
startAnalytics();
preloadCurrentRoute()
  .then(() => {
    createRoot(document.getElementById("root")!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  })
  .catch(() => {
    // Keep the static content and native links usable if a chunk fails.
    const notice = document.createElement("p");
    notice.className = "note";
    notice.setAttribute("role", "alert");
    notice.textContent =
      "Interactive features could not load. Please refresh, or email contact@sjdtradehouse.com.";
    document
      .querySelectorAll<HTMLButtonElement>('form button[type="submit"]')
      .forEach((button) => {
        button.disabled = true;
      });
    document.querySelector("main")?.prepend(notice);
  });
