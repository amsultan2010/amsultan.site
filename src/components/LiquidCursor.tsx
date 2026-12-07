import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Glass } from "glisse";

/**
 * Floating circular Glisse Liquid Glass lens that trails the pointer on fine-pointer desktops,
 * magnifying and refracting whatever typography, waves, images, or cards sit beneath it.
 */
export function LiquidCursor() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled || !wrapRef.current) return;
    const el = wrapRef.current;

    const xTo = gsap.quickTo(el, "x", { duration: 0.22, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.22, ease: "power3.out" });
    const scaleTo = gsap.quickTo(el, "scale", { duration: 0.24, ease: "power3.out" });
    const opacityTo = gsap.quickTo(el, "opacity", { duration: 0.2, ease: "power2.out" });

    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.75 });

    let shown = false;

    const onMove = (e: PointerEvent) => {
      if (!shown) {
        shown = true;
        gsap.set(el, { x: e.clientX, y: e.clientY });
        opacityTo(1);
        scaleTo(1);
      } else {
        xTo(e.clientX);
        yTo(e.clientY);
      }

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest("a, button, [role='slider'], [role='tab'], input");
      scaleTo(interactive ? 1.24 : 1);
    };

    const onDown = () => scaleTo(0.88);
    const onUp = () => scaleTo(1);
    const onLeave = () => {
      shown = false;
      opacityTo(0);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[70]"
      style={{ willChange: "transform, opacity" }}
    >
      <Glass
        variant="clear"
        style={
          {
            width: 58,
            height: 58,
            borderRadius: "50%",
            "--lg-glass": "rgb(255 255 255 / 0.08)",
            "--lg-blur": "0px",
            "--lg-glass-depth": 1,
            "--lg-glass-zoom": 1.18,
            "--lg-glass-bend": 1.65,
            "--lg-glass-dispersion": 0.95,
            "--lg-rim-shine": 1,
          } as React.CSSProperties
        }
      />
    </div>
  );
}
