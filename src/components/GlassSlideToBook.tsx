import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Glass } from "glisse";

const THUMB = 68;
const PAD = 8;
const TRACK_H = THUMB + PAD * 2; // 84px precision capsule

/**
 * Apple-grade Liquid Glass Slide-to-Book control:
 * - Real damped spring physics loop (velocity stretch/squash like a liquid droplet)
 * - Rubber-band boundary damping at both track ends
 * - Flick-to-confirm momentum (Emil Kowalski velocity threshold)
 * - Magnetic finish zone + glowing liquid trail + Apple shimmer text + cascading chevrons
 * - Gentle idle hint nudge until interacted with
 */
export function GlassSlideToBook({
  label = "slide to book a coffee chat",
  confirmedLabel = "opening cal.com…",
  onConfirm,
}: {
  label?: string;
  confirmedLabel?: string;
  onConfirm: () => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const chevronsRef = useRef<HTMLSpanElement>(null);
  const goalRingRef = useRef<HTMLSpanElement>(null);

  const [confirmed, setConfirmed] = useState(false);

  // Spring physics state (mutated directly in rAF — zero React re-renders during drag)
  const sim = useRef({
    x: 0,
    v: 0,
    targetX: 0,
    scale: 1,
    scaleV: 0,
    targetScale: 1,
    dragging: false,
    confirmed: false,
    touched: false,
    maxTravel: 320,
    pointerId: -1,
    startX: 0,
    startThumbX: 0,
    trail: [] as { x: number; t: number }[],
    rafId: 0,
    lastTime: 0,
  });

  const paint = useCallback(() => {
    const s = sim.current;
    const progress = s.maxTravel > 0 ? Math.max(0, Math.min(1, s.x / s.maxTravel)) : 0;

    // Velocity-driven liquid droplet stretch along drag axis
    const speed = Math.min(1.6, Math.abs(s.v) / 1400);
    const sx = s.scale * (1 + speed * 0.22);
    const sy = s.scale * (1 - speed * 0.11);

    if (thumbRef.current) {
      thumbRef.current.style.transform = `translate3d(${s.x.toFixed(2)}px, 0, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    }
    if (trailRef.current) {
      const clampedX = Math.max(0, s.x);
      const stretchExtra = Math.max(0, (sx - 1) * THUMB * 0.5);
      const fillW = s.confirmed
        ? s.maxTravel + THUMB + PAD * 2
        : Math.min(s.maxTravel + THUMB + PAD * 2, clampedX + THUMB + PAD * 2 + stretchExtra);
      trailRef.current.style.width = `${fillW.toFixed(1)}px`;
      trailRef.current.style.opacity = s.confirmed
        ? "1"
        : progress > 0.005 || s.dragging
          ? `${Math.min(1, 0.14 + progress * 0.86).toFixed(3)}`
          : "0";
    }
    if (sheenRef.current) {
      sheenRef.current.style.transform = `translate3d(${(PAD + s.x + THUMB * 0.5).toFixed(1)}px, 0, 0)`;
      sheenRef.current.style.opacity = s.dragging || progress > 0.04 ? `${Math.min(1, 0.35 + progress * 0.65).toFixed(3)}` : "0";
    }
    if (labelRef.current) {
      labelRef.current.style.opacity = s.confirmed ? "1" : `${Math.max(0, 1 - progress * 1.35).toFixed(3)}`;
    }
    if (chevronsRef.current) {
      chevronsRef.current.style.opacity = s.confirmed ? "0" : `${Math.max(0, 1 - progress * 2.2).toFixed(3)}`;
    }
    if (goalRingRef.current) {
      const glow = Math.max(0, (progress - 0.55) / 0.45);
      goalRingRef.current.style.opacity = s.confirmed ? "0" : `${(0.16 + glow * 0.72).toFixed(3)}`;
      goalRingRef.current.style.transform = `scale(${(0.92 + glow * 0.12).toFixed(3)})`;
    }
  }, []);

  const ensureLoop = useCallback(() => {
    const s = sim.current;
    if (s.rafId) return;
    s.lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - s.lastTime) / 1000));
      s.lastTime = now;

      // Sub-step damped harmonic springs (dt <= 0.008s) so high-stiffness drag stays unconditionally stable at any frame rate
      const omega = s.dragging ? 44 : s.confirmed ? 24 : 18;
      const zeta = s.dragging ? 0.92 : s.confirmed ? 0.86 : 0.74;
      const sOmega = 26;
      const sZeta = 0.78;
      const steps = Math.max(1, Math.ceil(dt / 0.008));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        const dx = s.x - s.targetX;
        const ax = -omega * omega * dx - 2 * zeta * omega * s.v;
        s.v += ax * h;
        s.x += s.v * h;

        const ds = s.scale - s.targetScale;
        const as = -sOmega * sOmega * ds - 2 * sZeta * sOmega * s.scaleV;
        s.scaleV += as * h;
        s.scale += s.scaleV * h;
      }

      paint();

      const settled =
        !s.dragging &&
        Math.abs(s.x - s.targetX) < 0.12 &&
        Math.abs(s.v) < 0.8 &&
        Math.abs(s.scale - s.targetScale) < 0.001 &&
        Math.abs(s.scaleV) < 0.01;

      if (settled) {
        s.x = s.targetX;
        s.v = 0;
        s.scale = s.targetScale;
        s.scaleV = 0;
        paint();
        s.rafId = 0;
        return;
      }

      s.rafId = requestAnimationFrame(step);
    };

    s.rafId = requestAnimationFrame(step);
  }, [paint]);

  const measure = useCallback(() => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    sim.current.maxTravel = Math.max(1, rect.width - THUMB - PAD * 2);
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure, { passive: true });

    // Gentle idle hint nudge every 4.6s ONLY when the slider is actually in the viewport
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let inView = false;
    let io: IntersectionObserver | null = null;
    if (trackRef.current && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? false;
          trackRef.current?.classList.toggle("slide-paused", !inView);
        },
        { threshold: 0.05 },
      );
      io.observe(trackRef.current);
    }

    let hintTimer = 0;
    if (!reduced) {
      hintTimer = window.setInterval(() => {
        const s = sim.current;
        if (!inView || s.touched || s.dragging || s.confirmed || document.hidden) return;
        s.v = 260;
        s.targetX = 0;
        ensureLoop();
      }, 4600);
    }

    return () => {
      window.removeEventListener("resize", measure);
      io?.disconnect();
      window.clearInterval(hintTimer);
      cancelAnimationFrame(sim.current.rafId);
      sim.current.rafId = 0;
    };
  }, [measure, ensureLoop]);

  const triggerConfirm = useCallback(() => {
    const s = sim.current;
    if (s.confirmed) return;
    measure();
    s.confirmed = true;
    s.dragging = false;
    s.targetX = s.maxTravel;
    s.targetScale = 1.04;
    setConfirmed(true);
    ensureLoop();
    onConfirm();

    window.setTimeout(() => {
      s.confirmed = false;
      s.targetX = 0;
      s.targetScale = 1;
      setConfirmed(false);
      ensureLoop();
    }, 2400);
  }, [measure, ensureLoop, onConfirm]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (s.confirmed || e.button !== 0) return;
    measure();
    e.currentTarget.setPointerCapture(e.pointerId);
    s.touched = true;
    s.dragging = true;
    s.pointerId = e.pointerId;
    s.startX = e.clientX;
    s.startThumbX = s.x;
    s.targetScale = 1.1;
    s.trail = [{ x: e.clientX, t: e.timeStamp }];
    ensureLoop();
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.dragging || e.pointerId !== s.pointerId) return;

    s.trail.push({ x: e.clientX, t: e.timeStamp });
    while (s.trail.length > 2 && e.timeStamp - s.trail[0].t > 90) {
      s.trail.shift();
    }

    const raw = s.startThumbX + (e.clientX - s.startX);

    // Soft rubber-band resistance at left and right track boundaries
    let next: number;
    if (raw < 0) {
      next = raw * 0.22;
    } else if (raw > s.maxTravel) {
      next = s.maxTravel + (raw - s.maxTravel) * 0.22;
    } else {
      next = raw;
    }

    s.targetX = next;
    ensureLoop();

    if (raw >= s.maxTravel * 0.96) {
      triggerConfirm();
    }
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.dragging || e.pointerId !== s.pointerId) return;
    s.dragging = false;
    s.pointerId = -1;

    // Flick velocity (px/ms over last ~90ms)
    const first = s.trail[0];
    const last = s.trail[s.trail.length - 1];
    const dt = last && first ? Math.max(1, last.t - first.t) : 100;
    const flickVel = last && first ? (last.x - first.x) / dt : 0;

    const progress = s.x / s.maxTravel;
    const flicked = flickVel > 0.42 && progress > 0.36;

    if (progress >= 0.72 || flicked) {
      triggerConfirm();
    } else {
      s.targetX = 0;
      s.targetScale = 1;
      ensureLoop();
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (sim.current.confirmed) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
      e.preventDefault();
      sim.current.touched = true;
      triggerConfirm();
    }
  };

  return (
    <div ref={trackRef} data-glisse-refraction="off" className="slide-paused relative w-full max-w-[35rem] select-none touch-none">
      <Glass
        variant="clear"
        style={
          {
            borderRadius: 999,
            height: TRACK_H,
            padding: PAD,
            "--lg-glass": "rgb(255 255 255 / 0.08)",
            "--lg-glass-clear": "rgb(255 255 255 / 0.08)",
            "--lg-blur": "1.25px",
            "--lg-saturate": 1.85,
            "--lg-glass-bend": 2.35,
            "--lg-glass-dispersion": 0.65,
            "--lg-corner-shape": "round",
            "--lg-rim-shine": 1,
            boxShadow:
              "inset 0 1px 0 rgba(255, 255, 255, 0.24), inset 0 -1px 0 rgba(255, 255, 255, 0.08), 0 22px 54px rgba(0, 0, 0, 0.45)",
          } as React.CSSProperties
        }
        className="relative flex items-center overflow-hidden"
      >
        {/* Luminous monochrome liquid trail pulled behind the lens */}
        <div
          ref={trailRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 bottom-0 rounded-full bg-gradient-to-r from-white/10 via-white/22 to-white/36"
          style={{ width: 0, opacity: 0 }}
        />

        {/* Soft specular light glow tracking under the lens */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-28 h-20 rounded-full bg-white/25 blur-xl"
          style={{ opacity: 0, willChange: "transform, opacity" }}
        />

        {/* Subtle destination target ring at the right end */}
        <span
          ref={goalRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute right-[10px] size-[64px] rounded-full border border-dashed border-white/40 transition-colors"
          style={{ opacity: 0.16, transform: "scale(0.92)" }}
        />

        {/* Apple-style shimmer text */}
        <span
          ref={labelRef}
          aria-live="polite"
          className={`pointer-events-none absolute inset-0 flex items-center justify-center pl-16 pr-14 font-sans-display font-medium text-[1.06rem] sm:text-[1.16rem] tracking-[-0.015em] ${
            confirmed ? "text-white" : "slide-shimmer-text"
          }`}
        >
          {confirmed ? confirmedLabel : label}
        </span>

        {/* Cascading animated chevrons */}
        <span
          ref={chevronsRef}
          aria-hidden="true"
          className="pointer-events-none absolute right-7 flex items-center text-white/75"
        >
          <svg
            className="size-4 slide-chevron"
            style={{ animationDelay: "0ms" }}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 3.5 4.5 4.5L6 12.5" />
          </svg>
          <svg
            className="size-4 -ml-2 slide-chevron"
            style={{ animationDelay: "180ms" }}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 3.5 4.5 4.5L6 12.5" />
          </svg>
          <svg
            className="size-4 -ml-2 slide-chevron"
            style={{ animationDelay: "360ms" }}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 3.5 4.5 4.5L6 12.5" />
          </svg>
        </span>

        {/* Draggable 68px Circular Glisse Liquid Glass Magnifying Droplet Thumb */}
        <div
          ref={thumbRef}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={confirmed ? 100 : 0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          className="relative z-10 cursor-grab active:cursor-grabbing outline-none rounded-full focus-visible:ring-2 focus-visible:ring-white"
          style={{ width: THUMB, height: THUMB, willChange: "transform" }}
        >
          <Glass
            variant="clear"
            interactive
            data-glisse-refraction="on"
            style={
              {
                width: THUMB,
                height: THUMB,
                borderRadius: "50%",
                "--lg-glass": "rgb(255 255 255 / 0.15)",
                "--lg-glass-clear": "rgb(255 255 255 / 0.15)",
                "--lg-blur": "0.4px",
                "--lg-glass-depth": 1,
                "--lg-glass-zoom": 1.4,
                "--lg-glass-bend": 2.8,
                "--lg-glass-dispersion": 0.85,
                "--lg-corner-shape": "round",
                "--lg-rim-shine": 1,
                boxShadow:
                  "inset 0 1.5px 1px rgba(255, 255, 255, 0.55), 0 8px 24px rgba(0, 0, 0, 0.38)",
              } as React.CSSProperties
            }
            className="flex items-center justify-center text-white"
          >
            {confirmed ? (
              <svg
                className="size-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 13l4.5 4.5L19 7" />
              </svg>
            ) : (
              <svg
                className="size-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14m0 0-5.5-5.5M19 12l-5.5 5.5" />
              </svg>
            )}
          </Glass>
        </div>
      </Glass>
    </div>
  );
}
