import { useEffect, useRef, useState } from "react";
import { Glass } from "glisse";
import { canUsePointerPhysics, createSpring, stepSpring } from "@/lib/springs";

/**
 * Floating circular Glisse Liquid Glass lens with damped harmonic spring physics:
 * - Smooth spring tracking + velocity-driven directional droplet stretch/squash
 * - Elastic swell over interactive controls & tactile squeeze on press
 * - Auto-sleeping rAF loop: 0ms CPU/GPU work the instant the cursor rests
 */
export function LiquidCursor() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!canUsePointerPhysics()) return;
    const onFirstPointer = () => {
      setEnabled(true);
      setMounted(true);
    };
    window.addEventListener("pointermove", onFirstPointer, { passive: true, once: true });
    return () => window.removeEventListener("pointermove", onFirstPointer);
  }, []);

  useEffect(() => {
    if (!enabled || !wrapRef.current) return;
    const el = wrapRef.current;

    const sx = createSpring(-100, 30, 0.8);
    const sy = createSpring(-100, 30, 0.8);
    const sc = createSpring(0.8, 28, 0.68);
    const op = createSpring(0, 22, 0.92);

    let rafId = 0;
    let lastT = 0;
    let shown = false;
    let isInteractive = false;
    let isPressed = false;

    el.style.opacity = "0";
    el.style.transform = "translate3d(-100px, -100px, 0) translate(-50%, -50%)";

    const paint = () => {
      // Axis-aligned velocity squash/stretch keeps Chromium's GPU backdrop-filter fast path
      const stretchX = Math.min(0.18, Math.abs(sx.v) / 4800);
      const stretchY = Math.min(0.18, Math.abs(sy.v) / 4800);
      const scaleX = sc.x * (1 + stretchX - stretchY * 0.45);
      const scaleY = sc.x * (1 + stretchY - stretchX * 0.45);
      el.style.visibility = op.x < 0.005 ? "hidden" : "visible";
      el.style.opacity = op.x.toFixed(3);
      el.style.transform = `translate3d(${sx.x.toFixed(2)}px, ${sy.x.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
    };

    const loop = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;

      const moving =
        Number(stepSpring(sx, dt)) |
        Number(stepSpring(sy, dt)) |
        Number(stepSpring(sc, dt)) |
        Number(stepSpring(op, dt));

      paint();

      if (moving) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (rafId) return;
      lastT = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (!shown) {
        shown = true;
        sx.x = sx.target = e.clientX;
        sy.x = sy.target = e.clientY;
        sx.v = sy.v = 0;
        op.target = 1;
        sc.target = 1;
      } else {
        sx.target = e.clientX;
        sy.target = e.clientY;
      }

      if (!isPressed) {
        const target = e.target as HTMLElement | null;
        const nextInteractive = Boolean(target?.closest("a, button, [role='slider'], [role='tab'], input"));
        if (nextInteractive !== isInteractive) {
          isInteractive = nextInteractive;
          sc.target = isInteractive ? 1.24 : 1;
        }
      }
      wake();
    };

    const onDown = () => {
      isPressed = true;
      sc.target = 0.84;
      sc.v -= 1.8;
      wake();
    };

    const onUp = () => {
      isPressed = false;
      sc.target = isInteractive ? 1.24 : 1;
      sc.v += 0.8;
      wake();
    };

    const onLeave = () => {
      shown = false;
      isInteractive = false;
      isPressed = false;
      op.target = 0;
      sc.target = 0.8;
      wake();
    };

    // Hide fixed backdrop-filter droplet while actively scrolling so Chromium never performs
    // an extra full-viewport Metal backdrop readback during 120Hz scroll frames.
    const onScrollHide = () => {
      if (!shown) return;
      shown = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      op.x = op.target = 0;
      op.v = 0;
      el.style.visibility = "hidden";
      el.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", onScrollHide, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScrollHide);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled || !mounted) return null;

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      data-glisse-refraction="off"
      className="pointer-events-none fixed top-0 left-0 z-[70]"
      style={{ willChange: "transform" }}
    >
      <Glass
        variant="clear"
        style={
          {
            width: 66,
            height: 66,
            borderRadius: "50%",
            "--lg-glass": "rgb(255 255 255 / 0.13)",
            "--lg-glass-clear": "rgb(255 255 255 / 0.13)",
            "--lg-blur": "0.35px",
            "--lg-saturate": 1.95,
            "--lg-glass-depth": 1,
            "--lg-glass-zoom": 1.38,
            "--lg-glass-bend": 2.8,
            "--lg-glass-dispersion": 0.85,
            "--lg-corner-shape": "round",
            "--lg-rim-shine": 1,
          } as React.CSSProperties
        }
      />
    </div>
  );
}
