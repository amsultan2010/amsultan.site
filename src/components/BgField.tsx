import { useEffect, useRef } from "react";
import { initBgField } from "../bg-field.js";

export function BgField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    return initBgField(canvasRef.current);
  }, []);

  return <canvas ref={canvasRef} data-glisse-backdrop="" className="bg-field" id="bg-field" aria-hidden="true" />;
}
