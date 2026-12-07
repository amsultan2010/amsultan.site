import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import gsap from "gsap";
import { Glass } from "glisse";

/**
 * Large, tactile monochrome Liquid Glass slide-to-confirm track built with Glisse:
 * - Translucent clear glass pill track bending the dark waves & typography behind it
 * - Chunky 64px circular Glisse Liquid Glass magnifying lens thumb that swells,
 *   stretches with drag velocity, pulls a crisp white trail, and springs to confirm.
 */
export function GlassSlideToBook({
  label = "slide to book a coffee chat",
  confirmedLabel = "opening cal.com",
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
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    maxTravel: number;
    lastX: number;
    lastT: number;
    x: number;
  } | null>(null);

  const [confirmed, setConfirmed] = useState(false);

  const THUMB = 64;
  const PAD = 8;

  const setVisuals = useCallback((x: number, maxTravel: number, stretch = 0) => {
    const progress = maxTravel > 0 ? Math.min(1, Math.max(0, x / maxTravel)) : 0;
    if (thumbRef.current) {
      const sx = 1 + Math.min(0.18, Math.abs(stretch) * 0.14);
      const sy = 1 - Math.min(0.1, Math.abs(stretch) * 0.08);
      gsap.set(thumbRef.current, { x, scaleX: sx, scaleY: sy });
    }
    if (trailRef.current) {
      gsap.set(trailRef.current, { width: Math.max(THUMB + PAD, x + THUMB + PAD) });
    }
    if (labelRef.current) {
      gsap.set(labelRef.current, { opacity: Math.max(0, 1 - progress * 1.45) });
    }
  }, []);

  const triggerConfirm = useCallback(
    (maxTravel: number) => {
      setConfirmed(true);
      if (thumbRef.current) {
        gsap.to(thumbRef.current, {
          x: maxTravel,
          scaleX: 1,
          scaleY: 1,
          duration: 0.34,
          ease: "back.out(1.6)",
        });
      }
      if (trailRef.current) {
        gsap.to(trailRef.current, {
          width: "100%",
          duration: 0.34,
          ease: "power3.out",
        });
      }
      onConfirm();
      window.setTimeout(() => {
        setConfirmed(false);
        if (thumbRef.current) {
          gsap.to(thumbRef.current, { x: 0, scaleX: 1, scaleY: 1, duration: 0.55, ease: "elastic.out(1, 0.72)" });
        }
        if (trailRef.current) {
          gsap.to(trailRef.current, { width: 0, duration: 0.45, ease: "power3.out" });
        }
        if (labelRef.current) {
          gsap.to(labelRef.current, { opacity: 1, duration: 0.35, ease: "power2.out" });
        }
      }, 2200);
    },
    [onConfirm],
  );

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (confirmed || e.button !== 0 || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const maxTravel = Math.max(1, rect.width - THUMB - PAD * 2);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      maxTravel,
      lastX: e.clientX,
      lastT: performance.now(),
      x: 0,
    };
    if (thumbRef.current) {
      gsap.to(thumbRef.current, { scale: 1.09, duration: 0.2, ease: "power3.out" });
    }
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    const vx = (e.clientX - d.lastX) / dt;
    d.lastX = e.clientX;
    d.lastT = now;

    const raw = e.clientX - d.startX;
    const clamped = Math.max(0, Math.min(d.maxTravel, raw));
    d.x = clamped;
    setVisuals(clamped, d.maxTravel, vx);

    if (clamped >= d.maxTravel * 0.94) {
      dragRef.current = null;
      triggerConfirm(d.maxTravel);
    }
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    dragRef.current = null;
    if (d.x >= d.maxTravel * 0.72) {
      triggerConfirm(d.maxTravel);
    } else {
      if (thumbRef.current) {
        gsap.to(thumbRef.current, {
          x: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
          duration: 0.52,
          ease: "elastic.out(1, 0.72)",
        });
      }
      if (trailRef.current) {
        gsap.to(trailRef.current, { width: 0, duration: 0.4, ease: "power3.out" });
      }
      if (labelRef.current) {
        gsap.to(labelRef.current, { opacity: 1, duration: 0.3, ease: "power2.out" });
      }
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (confirmed || !trackRef.current) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
      e.preventDefault();
      const maxTravel = Math.max(1, trackRef.current.getBoundingClientRect().width - THUMB - PAD * 2);
      triggerConfirm(maxTravel);
    }
  };

  return (
    <div ref={trackRef} className="relative w-full max-w-[34rem] select-none touch-none">
      <Glass
        variant="clear"
        style={{
          borderRadius: 999,
          height: THUMB + PAD * 2,
          padding: PAD,
          "--lg-glass": "rgb(255 255 255 / 0.16)",
          "--lg-glass-clear": "rgb(255 255 255 / 0.16)",
          "--lg-blur": "5px",
          "--lg-glass-bend": 1.5,
          "--lg-rim-shine": 1,
        } as React.CSSProperties}
        className="relative flex items-center overflow-hidden"
      >
        {/* Crisp monochrome liquid trail pulled behind the lens */}
        <div
          ref={trailRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 bottom-0 rounded-full bg-white/18"
          style={{ width: 0 }}
        />

        {/* Centered shimmer prompt */}
        <span
          ref={labelRef}
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex items-center justify-center pl-14 pr-6 font-sans-display font-medium text-[1.05rem] sm:text-[1.15rem] tracking-[-0.015em] text-[#efece4]/88"
        >
          {confirmed ? confirmedLabel : label}
        </span>

        {/* Subtle end-of-track target chevrons */}
        {!confirmed && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-6 flex items-center gap-0.5 text-[#efece4]/35"
          >
            <svg className="size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 3.5 4.5 4.5L6 12.5" />
            </svg>
            <svg className="size-4 -ml-2" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 3.5 4.5 4.5L6 12.5" />
            </svg>
          </span>
        )}

        {/* Draggable Circular Glisse Liquid Glass Magnifying Lens Thumb */}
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
            style={
              {
                width: THUMB,
                height: THUMB,
                borderRadius: "50%",
                "--lg-glass": "rgb(255 255 255 / 0.28)",
                "--lg-glass-clear": "rgb(255 255 255 / 0.28)",
                "--lg-blur": "0.5px",
                "--lg-glass-depth": 1,
                "--lg-glass-zoom": 1.28,
                "--lg-glass-bend": 1.75,
                "--lg-glass-dispersion": 0.45,
                "--lg-rim-shine": 1,
              } as React.CSSProperties
            }
            className="flex items-center justify-center text-white"
          >
            {confirmed ? (
              <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 13l4.5 4.5L19 7" />
              </svg>
            ) : (
              <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14m0 0-5.5-5.5M19 12l-5.5 5.5" />
              </svg>
            )}
          </Glass>
        </div>
      </Glass>
    </div>
  );
}
