import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "glisse/styles.css";
import "../fonts.css";
import "../styles.css";
import { ResumeApp } from "../pages/ResumeApp";

window.clearTimeout((window as Window & { __bootTimer?: number }).__bootTimer);
document.documentElement.classList.remove("js-boot");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ResumeApp />
  </StrictMode>,
);
