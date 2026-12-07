import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "glisse/styles.css";
import "../fonts.css";
import "../styles.css";
import { LinksApp } from "../pages/LinksApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LinksApp />
  </StrictMode>,
);
