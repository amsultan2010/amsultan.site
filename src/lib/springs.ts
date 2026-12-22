/**
 * Lightweight, auto-sleeping damped harmonic spring utilities.
 * - Zero React re-renders: mutates GPU transforms directly on DOM refs.
 * - Zero idle cost: rAF loop shuts down automatically once springs settle.
 * - Respects (hover: hover) + (pointer: fine) and prefers-reduced-motion.
 */

export interface Spring1D {
  x: number;
  v: number;
  target: number;
  omega: number;
  zeta: number;
}

export function createSpring(initial: number, omega = 22, zeta = 0.72): Spring1D {
  return { x: initial, v: 0, target: initial, omega, zeta };
}

export function stepSpring(s: Spring1D, dt: number): boolean {
  // Subdivide into <= 4ms micro-steps so semi-implicit Euler stays unconditionally stable
  // even at high omega or transient frame spikes (zero side-to-side oscillation / tweaking).
  const clampedDt = Math.min(0.05, Math.max(0.0005, dt));
  const steps = Math.max(1, Math.ceil(clampedDt / 0.004));
  const h = clampedDt / steps;

  for (let i = 0; i < steps; i++) {
    const dx = s.x - s.target;
    const a = -s.omega * s.omega * dx - 2 * s.zeta * s.omega * s.v;
    s.v += a * h;
    s.x += s.v * h;
  }

  if (Math.abs(s.x - s.target) < 0.02 && Math.abs(s.v) < 0.1) {
    s.x = s.target;
    s.v = 0;
    return false;
  }
  return true;
}

export function canUsePointerPhysics(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Attach damped 3D spring tilt + subtle magnetic pull + elastic press rebound
 * to any interactive DOM element. Returns a cleanup function.
 */
export function attachSpringTilt(
  el: HTMLElement,
  opts: {
    maxTilt?: number;
    maxShift?: number;
    pressScale?: number;
    hoverScale?: number;
    perspective?: number;
    omega?: number;
    zeta?: number;
  } = {},
): () => void {
  if (!canUsePointerPhysics()) return () => {};

  const maxTilt = opts.maxTilt ?? 4.5;
  const maxShift = opts.maxShift ?? 5;
  const pressScale = opts.pressScale ?? 0.965;
  const hoverScale = opts.hoverScale ?? 1.015;
  const perspective = opts.perspective ?? 900;
  const omega = opts.omega ?? 22;
  const zeta = opts.zeta ?? 0.68;

  const rx = createSpring(0, omega, zeta);
  const ry = createSpring(0, omega, zeta);
  const tx = createSpring(0, omega, zeta);
  const ty = createSpring(0, omega, zeta);
  const sc = createSpring(1, 28, 0.65);

  let rafId = 0;
  let lastT = 0;
  let rect: DOMRect | null = null;
  let hovering = false;

  const paint = () => {
    const idle =
      rx.x === 0 && ry.x === 0 && tx.x === 0 && ty.x === 0 && sc.x === 1;
    if (idle) {
      el.style.transform = "";
      return;
    }
    el.style.transform = `perspective(${perspective}px) translate3d(${tx.x.toFixed(2)}px, ${ty.x.toFixed(2)}px, 0) rotateX(${rx.x.toFixed(2)}deg) rotateY(${ry.x.toFixed(2)}deg) scale(${sc.x.toFixed(4)})`;
  };

  const loop = (now: number) => {
    const dt = Math.min(0.032, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    const moving =
      Number(stepSpring(rx, dt)) |
      Number(stepSpring(ry, dt)) |
      Number(stepSpring(tx, dt)) |
      Number(stepSpring(ty, dt)) |
      Number(stepSpring(sc, dt));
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

  const onEnter = () => {
    if (document.documentElement.classList.contains("is-scrolling")) return;
    hovering = true;
    rect = el.getBoundingClientRect();
    sc.target = hoverScale;
    wake();
  };

  const onMove = (e: PointerEvent) => {
    if (document.documentElement.classList.contains("is-scrolling")) return;
    if (!rect) rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const cx = Math.max(-1, Math.min(1, nx));
    const cy = Math.max(-1, Math.min(1, ny));
    ry.target = cx * maxTilt;
    rx.target = -cy * maxTilt;
    tx.target = cx * maxShift;
    ty.target = cy * maxShift;
    wake();
  };

  const onDown = () => {
    sc.target = pressScale;
    sc.v -= 1.2;
    wake();
  };

  const onUp = () => {
    sc.target = hovering ? hoverScale : 1;
    wake();
  };

  const onLeave = () => {
    hovering = false;
    rect = null;
    rx.target = 0;
    ry.target = 0;
    tx.target = 0;
    ty.target = 0;
    sc.target = 1;
    wake();
  };

  el.addEventListener("pointerenter", onEnter, { passive: true });
  el.addEventListener("pointermove", onMove, { passive: true });
  el.addEventListener("pointerdown", onDown, { passive: true });
  el.addEventListener("pointerup", onUp, { passive: true });
  el.addEventListener("pointerleave", onLeave, { passive: true });

  return () => {
    cancelAnimationFrame(rafId);
    el.removeEventListener("pointerenter", onEnter);
    el.removeEventListener("pointermove", onMove);
    el.removeEventListener("pointerdown", onDown);
    el.removeEventListener("pointerup", onUp);
    el.removeEventListener("pointerleave", onLeave);
    el.style.transform = "";
  };
}
