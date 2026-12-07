import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Glass } from "glisse";

/**
 * Floating circular Glisse Liquid Glass lens that trails the pointer on fine-pointer desktops.
 * Optimized: only updates scale on hover state transitions (not every pointermove frame)
 * and uses GPU-composited quickTo transforms.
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

    const xTo = gsap.quickTo(el, "x", { duration: 0.2, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.2, ease: "power3.out" });
    const scaleTo = gsap.quickTo(el, "scale", { duration: 0.22, ease: "power3.out" });
    const opacityTo = gsap.quickTo(el, "opacity", { duration: 0.18, ease: "power2.out" });

    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0, scale: 0.8, force3D: true });

    let shown = false;
    let isInteractive = false;
    let isPressed = false;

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

      if (!isPressed) {
        const target = e.target as HTMLElement | null;
        const nextInteractive = Boolean(target?.closest("a, button, [role='slider'], [role='tab'], input"));
        if (nextInteractive !== isInteractive) {
          isInteractive = nextInteractive;
          scaleTo(isInteractive ? 1.22 : 1);
        }
      }
    };

    const onDown = () => {
      isPressed = true;
      scaleTo(0.88);
    };
    const onUp = () => {
      isPressed = false;
      scaleTo(isInteractive ? 1.22 : 1);
    };
    const onLeave = () => {
      shown = false;
      isInteractive = false;
      isPressed = false;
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
      style={{ willChange: "transform" }}
    >
      <Glass
        variant="clear"
        style={
          {
            width: 54,
            height: 54,
            borderRadius: "50%",
            "--lg-glass": "rgb(255 255 255 / 0.16)",
            "--lg-glass-clear": "rgb(255 255 255 / 0.16)",
            "--lg-blur": "0.5px",
            "--lg-glass-depth": 1,
            "--lg-glass-zoom": 1.2,
            "--lg-glass-bend": 1.65,
            "--lg-glass-dispersion": 0,
            "--lg-corner-shape": "round",
            "--lg-rim-shine": 1,
          } as React.CSSProperties
        }
      />
    </div>
  );
}
