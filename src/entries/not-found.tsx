import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "glisse/styles.css";
import "../fonts.css";
import "../styles.css";
import { NotFoundApp } from "../pages/NotFoundApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <NotFoundApp />
  </StrictMode>,
);
