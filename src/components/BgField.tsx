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

  if (local) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      >
        <canvas
          ref={canvasRef}
          className={`sticky top-0 block w-full h-[100vh] ${className}`}
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className={`bg-field ${className}`}
      id="bg-field"
      aria-hidden="true"
    />
  );
}
