import { useEffect, useRef } from "react";
import { initBgField } from "../bg-field.js";

export function BgField({
  theme = "light",
  local = false,
  className = "",
}: {
  theme?: "light" | "dark";
  local?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    return initBgField(canvasRef.current, { theme, local });
  }, [theme, local]);

  return (
    <canvas
      ref={canvasRef}
      data-glisse-backdrop=""
      className={local ? `pointer-events-none absolute inset-0 size-full z-0 ${className}` : `bg-field ${className}`}
      id={local ? undefined : "bg-field"}
      aria-hidden="true"
    />
  );
}
