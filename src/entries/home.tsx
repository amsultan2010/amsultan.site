import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "glisse/styles.css";
import "../fonts.css";
import "../styles.css";
import { HomeApp } from "../pages/HomeApp";

declare global {
  interface Window {
    __bootTimer?: number;
  }
}

window.clearTimeout(window.__bootTimer);
document.documentElement.classList.remove("js-boot");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HomeApp />
  </StrictMode>,
);
