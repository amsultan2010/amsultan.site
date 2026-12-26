import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Glass } from "glisse";

const THUMB = 68;
const PAD = 8;
const TRACK_H = THUMB + PAD * 2; // 84px precision capsule

/**
 * Spring-Physics Liquid Glass Slide-to-Book control:
 * - Solid machined Obsidian capsule track + GPU-only scaleX trail (zero layout on drag)
 * - Frosted Glisse Liquid Glass droplet thumb with crisp specular rim (`data-glisse-refraction="off"`,
 *   eliminating the 23-primitive SVG feDisplacementMap GPU stall)
 * - Flick-to-confirm momentum + rubber-band boundary damping + offscreen/hidden animation pause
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
  const labelRef = useRef<HTMLSpanElement>(null);
  const chevronsRef = useRef<HTMLSpanElement>(null);
  const goalRingRef = useRef<HTMLSpanElement>(null);

  const [confirmed, setConfirmed] = useState(false);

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
    trackWidth: 404,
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
        ? s.trackWidth
        : Math.min(s.trackWidth, clampedX + THUMB + PAD * 2 + stretchExtra);
      const scaleX = s.trackWidth > 0 ? Math.max(0, Math.min(1, fillW / s.trackWidth)) : 0;
      trailRef.current.style.transform = `scaleX(${scaleX.toFixed(4)})`;
      trailRef.current.style.opacity = s.confirmed
        ? "1"
        : progress > 0.005 || s.dragging
          ? `${Math.min(1, 0.16 + progress * 0.84).toFixed(3)}`
          : "0";
    }
    if (labelRef.current) {
      labelRef.current.style.opacity = s.confirmed ? "1" : `${Math.max(0, 1 - progress * 1.35).toFixed(3)}`;
    }
    if (chevronsRef.current) {
      chevronsRef.current.style.opacity = s.confirmed ? "0" : `${Math.max(0, 1 - progress * 2.2).toFixed(3)}`;
    }
    if (goalRingRef.current) {
      const glow = Math.max(0, (progress - 0.55) / 0.45);
      goalRingRef.current.style.opacity = s.confirmed ? "0" : `${(0.18 + glow * 0.72).toFixed(3)}`;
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
    sim.current.trackWidth = Math.max(1, rect.width);
    sim.current.maxTravel = Math.max(1, rect.width - THUMB - PAD * 2);
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure, { passive: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hintTimer = 0;
    const stopHint = () => {
      if (hintTimer) {
        window.clearInterval(hintTimer);
        hintTimer = 0;
      }
    };
    const startHint = () => {
      if (reduced || hintTimer) return;
      hintTimer = window.setInterval(() => {
        const s = sim.current;
        if (s.touched || s.dragging || s.confirmed || document.hidden) return;
        s.v = 260;
        s.targetX = 0;
        ensureLoop();
      }, 4600);
    };

    let visibleNow = false;
    const syncAnimState = () => {
      const shouldRun = visibleNow && !document.hidden;
      trackRef.current?.classList.toggle("slide-paused", !shouldRun);
      if (shouldRun) startHint();
      else stopHint();
    };

    let io: IntersectionObserver | null = null;
    if (trackRef.current && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          visibleNow = entries[0]?.isIntersecting ?? false;
          syncAnimState();
        },
        { threshold: 0.05 },
      );
      io.observe(trackRef.current);
    }

    document.addEventListener("visibilitychange", syncAnimState);

    return () => {
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", syncAnimState);
      io?.disconnect();
      stopHint();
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
    <div
      ref={trackRef}
      style={{ contain: "layout style" }}
      className="slide-paused relative w-full max-w-[35rem] select-none touch-none"
    >
      <div
        style={{ height: TRACK_H, padding: PAD }}
        className="relative flex items-center overflow-hidden rounded-full bg-[#131318] border border-white/18 shadow-[inset_0_2px_10px_rgba(0,0,0,0.6),0_22px_54px_rgba(0,0,0,0.45)]"
      >
        <div
          ref={trailRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full origin-left bg-gradient-to-r from-white/10 via-white/22 to-white/36"
          style={{ transform: "scaleX(0)", opacity: 0 }}
        />

        <span
          ref={goalRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute right-[10px] size-[64px] rounded-full border border-dashed border-white/40"
          style={{ opacity: 0.18, transform: "scale(0.92)" }}
        />

        <span
          ref={labelRef}
          aria-live="polite"
          className={`pointer-events-none absolute inset-0 flex items-center justify-center pl-[5.25rem] pr-14 sm:pl-20 sm:pr-16 font-sans-display font-medium type-sm sm:type-body tracking-[-0.015em] whitespace-nowrap ${
            confirmed ? "text-white" : "slide-shimmer-text"
          }`}
        >
          {confirmed ? (
            confirmedLabel
          ) : (
            <>
              <span className="sm:hidden">slide to book</span>
              <span className="hidden sm:inline">{label}</span>
            </>
          )}
        </span>

        <span
          ref={chevronsRef}
          aria-hidden="true"
          className="pointer-events-none absolute right-4 sm:right-7 flex items-center text-white/75"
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

        {/* Draggable 68px Circular Frosted Glisse Liquid Glass Droplet Thumb */}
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
          style={{ width: THUMB, height: THUMB }}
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
                "--lg-blur": "0.35px",
                "--lg-glass-depth": 1,
                "--lg-glass-zoom": 1.4,
                "--lg-glass-bend": 2.8,
                "--lg-glass-dispersion": 0.85,
                "--lg-corner-shape": "round",
                "--lg-rim-shine": 1,
                boxShadow:
                  "inset 0 1.5px 1px rgba(255, 255, 255, 0.55), 0 8px 24px rgba(0, 0, 0, 0.42)",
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
      </div>
    </div>
  );
}
