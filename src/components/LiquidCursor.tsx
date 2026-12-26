import { useEffect, useRef, useState } from "react";
import { Glass } from "glisse";
import { canUsePointerPhysics, createSpring, stepSpring } from "@/lib/springs";

/**
 * Floating circular Glisse Liquid Glass lens:
 * - Authentic Glisse <Glass variant="clear"> with specular rim & optical clarity
 * - Critically damped position springs (zeta = 1.0) -> silky follow with ZERO oscillation
 * - Caches last hovered EventTarget + skips redundant style writes -> minimal CPU
 * - Cleanly hides while scrolling so Chromium skips fixed backdrop-filter readbacks
 * - Deferred mount until first pointermove + auto-sleeping rAF loop: 0% idle CPU/GPU
 */
export function LiquidCursor() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!canUsePointerPhysics()) return;
    const onFirstPointer = () => setEnabled(true);
    window.addEventListener("pointermove", onFirstPointer, { passive: true, once: true });
    return () => window.removeEventListener("pointermove", onFirstPointer);
  }, []);

  useEffect(() => {
    if (!enabled || !wrapRef.current) return;
    const el = wrapRef.current;

    const sx = createSpring(-100, 26, 1.0);
    const sy = createSpring(-100, 26, 1.0);
    const sc = createSpring(0.85, 22, 0.85);
    const op = createSpring(0, 22, 1.0);

    let rafId = 0;
    let lastT = 0;
    let hasPosition = false;
    let isInteractive = false;
    let isPressed = false;
    let scrollPaused = false;
    let scrollResumeTimer = 0;
    let lastTarget: EventTarget | null = null;
    let lastHidden = true;
    let lastOpStr = "0";

    el.style.visibility = "hidden";
    el.style.opacity = "0";
    el.style.transform = "translate3d(-100px, -100px, 0) translate(-50%, -50%)";

    const paint = () => {
      const hidden = op.x < 0.01;
      if (hidden !== lastHidden) {
        lastHidden = hidden;
        el.style.visibility = hidden ? "hidden" : "visible";
      }
      const opStr = hidden ? "0" : op.x.toFixed(2);
      if (opStr !== lastOpStr) {
        lastOpStr = opStr;
        el.style.opacity = opStr;
      }
      if (!hidden) {
        const px = Math.round(sx.x * 2) / 2;
        const py = Math.round(sy.x * 2) / 2;
        el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) scale(${sc.x.toFixed(3)})`;
      }
    };

    const loop = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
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
      if (rafId || document.hidden) return;
      lastT = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (!hasPosition) {
        hasPosition = true;
        sx.x = sx.target = e.clientX;
        sy.x = sy.target = e.clientY;
        sx.v = sy.v = 0;
      } else {
        sx.target = e.clientX;
        sy.target = e.clientY;
      }

      if (scrollPaused) return;

      op.target = 1;
      if (!isPressed && e.target !== lastTarget) {
        lastTarget = e.target;
        const target = e.target as HTMLElement | null;
        const nextInteractive = Boolean(
          target?.closest("a, button, [role='slider'], [role='tab'], input"),
        );
        if (nextInteractive !== isInteractive) {
          isInteractive = nextInteractive;
          sc.target = isInteractive ? 1.2 : 1;
        } else if (sc.target < 0.95) {
          sc.target = 1;
        }
      }
      wake();
    };

    const onDown = () => {
      if (scrollPaused) return;
      isPressed = true;
      sc.target = 0.86;
      wake();
    };

    const onUp = () => {
      isPressed = false;
      if (!scrollPaused) {
        sc.target = isInteractive ? 1.2 : 1;
        wake();
      }
    };

    const onLeave = () => {
      lastTarget = null;
      isInteractive = false;
      isPressed = false;
      op.target = 0;
      sc.target = 0.85;
      wake();
    };

    const onScrollActivity = () => {
      scrollPaused = true;
      if (op.x > 0 || op.target > 0) {
        op.x = op.target = 0;
        op.v = 0;
        if (!lastHidden) {
          lastHidden = true;
          el.style.visibility = "hidden";
        }
        if (lastOpStr !== "0") {
          lastOpStr = "0";
          el.style.opacity = "0";
        }
      }
      window.clearTimeout(scrollResumeTimer);
      scrollResumeTimer = window.setTimeout(() => {
        scrollPaused = false;
      }, 180);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("wheel", onScrollActivity, { passive: true });
    window.addEventListener("scroll", onScrollActivity, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(scrollResumeTimer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("wheel", onScrollActivity);
      window.removeEventListener("scroll", onScrollActivity);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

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
            width: 62,
            height: 62,
            borderRadius: "50%",
            "--lg-glass": "rgb(255 255 255 / 0.13)",
            "--lg-glass-clear": "rgb(255 255 255 / 0.13)",
            "--lg-blur": "0.35px",
            "--lg-saturate": 1.9,
            "--lg-glass-depth": 1,
            "--lg-glass-zoom": 1.32,
            "--lg-glass-bend": 2.4,
            "--lg-glass-dispersion": 0.72,
            "--lg-corner-shape": "round",
            "--lg-rim-shine": 1,
          } as React.CSSProperties
        }
      />
    </div>
  );
}
