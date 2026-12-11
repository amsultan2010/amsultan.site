import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "glisse/styles.css";
import "../fonts.css";
import "../styles.css";
import { LinksApp } from "../pages/LinksApp";

window.clearTimeout((window as Window & { __bootTimer?: number }).__bootTimer);
document.documentElement.classList.remove("js-boot");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LinksApp />
  </StrictMode>,
);
