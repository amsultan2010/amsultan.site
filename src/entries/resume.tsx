import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "glisse/styles.css";
import "../fonts.css";
import "../styles.css";
import { ResumeApp } from "../pages/ResumeApp";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ResumeApp />
  </StrictMode>,
);
