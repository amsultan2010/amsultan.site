import { useCallback, useEffect, useRef } from "react";

interface Basin {
  x: number;
  y: number;
  depth: number;
  sigma2: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  trail: Array<{ x: number; y: number }>;
}

const STATIC_BASINS: readonly Basin[] = [
  { x: 0.28, y: 0.44, depth: 1.05, sigma2: 0.036 },
  { x: 0.72, y: 0.56, depth: 1.22, sigma2: 0.044 },
  { x: 0.52, y: 0.24, depth: 0.72, sigma2: 0.028 },
];

const PARTICLE_COUNT = 26;
const TRAIL_LEN = 18;

/**
 * Interactive real-time monochrome gradient-descent & loss-contour canvas.
 * Particles follow the analytical negative gradient (-∇L) with momentum.
 * Moving the pointer warps the loss landscape in real time; clicking bursts
 * fresh optimization seeds from the clicked coordinates.
 */
export function NeuralFieldCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<((nx?: number, ny?: number) => void) | null>(null);

  const handleReseed = useCallback(() => {
    burstRef.current?.();
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let rafId = 0;
    let visible = false;
    let t = 0;

    // Live interactive pointer basin (normalized 0..1)
    let pointerActive = false;
    let targetPx = 0.5;
    let targetPy = 0.5;
    let px = 0.5;
    let py = 0.5;
    let pointerStrength = 0;

    const spawnParticle = (nx?: number, ny?: number): Particle => {
      const x = nx !== undefined ? Math.min(0.96, Math.max(0.04, nx + (Math.random() - 0.5) * 0.08)) : 0.06 + Math.random() * 0.88;
      const y = ny !== undefined ? Math.min(0.94, Math.max(0.06, ny + (Math.random() - 0.5) * 0.08)) : 0.08 + Math.random() * 0.84;
      return {
        x,
        y,
        vx: (Math.random() - 0.5) * 0.002,
        vy: (Math.random() - 0.5) * 0.002,
        age: 0,
        maxAge: 140 + Math.floor(Math.random() * 140),
        trail: [{ x, y }],
      };
    };

    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, () => spawnParticle());

    burstRef.current = (nx?: number, ny?: number) => {
      if (nx !== undefined && ny !== undefined) {
        for (let i = 0; i < 8; i++) {
          const idx = Math.floor(Math.random() * particles.length);
          const angle = (i / 8) * Math.PI * 2;
          particles[idx] = {
            x: nx + Math.cos(angle) * 0.035,
            y: ny + Math.sin(angle) * 0.045,
            vx: Math.cos(angle) * 0.003,
            vy: Math.sin(angle) * 0.003,
            age: 0,
            maxAge: 160 + Math.floor(Math.random() * 90),
            trail: [{ x: nx, y: ny }],
          };
        }
      } else {
        for (let i = 0; i < particles.length; i++) {
          particles[i] = spawnParticle();
        }
      }
      if (reduced) drawFrame();
    };

    // Analytical loss L(x, y) and gradient ∇L(x, y)
    const evalGrad = (x: number, y: number): [number, number] => {
      let gx = 0;
      let gy = 0;

      for (let i = 0; i < STATIC_BASINS.length; i++) {
        const b = STATIC_BASINS[i];
        const bx = b.x + Math.sin(t * 0.35 + i * 2.1) * 0.022;
        const by = b.y + Math.cos(t * 0.28 + i * 1.7) * 0.026;
        const dx = x - bx;
        const dy = y - by;
        const g = b.depth * Math.exp(-(dx * dx + dy * dy) / b.sigma2);
        const factor = (2 * g) / b.sigma2;
        gx += dx * factor;
        gy += dy * factor;
      }

      if (pointerStrength > 0.01) {
        const dx = x - px;
        const dy = y - py;
        const s2 = 0.032;
        const g = 1.65 * pointerStrength * Math.exp(-(dx * dx + dy * dy) / s2);
        const factor = (2 * g) / s2;
        gx += dx * factor;
        gy += dy * factor;
      }

      // Gentle bowl confinement near edges so particles never escape
      gx += (x - 0.5) * 0.9;
      gy += (y - 0.5) * 0.9;

      return [gx, gy];
    };

    const drawFieldGrid = () => {
      // Draw crisp directional gradient vector field ticks + concentric basin contour rings
      const cols = 15;
      const rows = 6;
      ctx.save();
      ctx.strokeStyle = "rgba(239, 236, 228, 0.14)";
      ctx.lineWidth = 1;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx = (c + 0.5) / cols;
          const ny = (r + 0.5) / rows;
          const [gx, gy] = evalGrad(nx, ny);
          const mag = Math.hypot(gx, gy) + 1e-4;
          const len = Math.min(10, 3 + Math.min(7, mag * 0.22));
          const ux = (-gx / mag) * len;
          const uy = (-gy / mag) * len;
          const cx = nx * w;
          const cy = ny * h;

          ctx.beginPath();
          ctx.moveTo(cx - ux * 0.4, cy - uy * 0.4);
          ctx.lineTo(cx + ux * 0.6, cy + uy * 0.6);
          ctx.stroke();
        }
      }

      // Contour ellipses around the static minima
      for (let i = 0; i < STATIC_BASINS.length; i++) {
        const b = STATIC_BASINS[i];
        const bx = (b.x + Math.sin(t * 0.35 + i * 2.1) * 0.022) * w;
        const by = (b.y + Math.cos(t * 0.28 + i * 1.7) * 0.026) * h;
        for (let ring = 1; ring <= 3; ring++) {
          const rx = ring * w * 0.055;
          const ry = ring * h * 0.125;
          ctx.beginPath();
          ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(239, 236, 228, ${(0.18 - ring * 0.042).toFixed(3)})`;
          ctx.stroke();
        }
        // Core minimum crosshair dot
        ctx.beginPath();
        ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(239, 236, 228, 0.55)";
        ctx.fill();
      }

      // Live cursor sculpted loss well
      if (pointerStrength > 0.03) {
        const bx = px * w;
        const by = py * h;
        for (let ring = 1; ring <= 3; ring++) {
          ctx.beginPath();
          ctx.arc(bx, by, ring * 22 * pointerStrength, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(239, 236, 228, ${(0.34 * pointerStrength / ring).toFixed(3)})`;
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const stepParticles = () => {
      const lr = 0.00048;
      const momentum = 0.88;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const [gx, gy] = evalGrad(p.x, p.y);
        p.vx = p.vx * momentum - gx * lr;
        p.vy = p.vy * momentum - gy * lr;

        // Clamp max step speed
        const spd = Math.hypot(p.vx, p.vy);
        if (spd > 0.015) {
          p.vx = (p.vx / spd) * 0.015;
          p.vy = (p.vy / spd) * 0.015;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.age++;

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > TRAIL_LEN) p.trail.shift();

        if (p.age > p.maxAge || (p.age > 36 && spd < 0.00028)) {
          particles[i] = spawnParticle();
        }
      }
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, w, h);
      drawFieldGrid();

      // Render smooth fading gradient descent trajectories
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const len = p.trail.length;
        if (len < 2) continue;

        const lifeAlpha = Math.min(1, p.age / 18) * Math.min(1, (p.maxAge - p.age) / 22);
        for (let j = 1; j < len; j++) {
          const prev = p.trail[j - 1];
          const curr = p.trail[j];
          const segAlpha = (j / len) * 0.72 * lifeAlpha;
          ctx.beginPath();
          ctx.moveTo(prev.x * w, prev.y * h);
          ctx.lineTo(curr.x * w, curr.y * h);
          ctx.strokeStyle = `rgba(239, 236, 228, ${segAlpha.toFixed(3)})`;
          ctx.lineWidth = 1.15 + (j / len) * 0.9;
          ctx.stroke();
        }

        // Leading optimizer head
        const head = p.trail[len - 1];
        ctx.beginPath();
        ctx.arc(head.x * w, head.y * h, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.94 * lifeAlpha).toFixed(3)})`;
        ctx.fill();
      }
      ctx.restore();
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) {
        for (let step = 0; step < 26; step++) stepParticles();
        drawFrame();
      }
    };

    const loop = () => {
      if (!visible || document.hidden || reduced) {
        rafId = 0;
        return;
      }
      t += 0.016;
      px += (targetPx - px) * 0.14;
      py += (targetPy - py) * 0.14;
      pointerStrength += ((pointerActive ? 1 : 0) - pointerStrength) * 0.1;

      stepParticles();
      drawFrame();
      rafId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (!reduced && visible && !rafId && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetPx = Math.min(0.96, Math.max(0.04, (e.clientX - rect.left) / Math.max(1, rect.width)));
      targetPy = Math.min(0.94, Math.max(0.06, (e.clientY - rect.top) / Math.max(1, rect.height)));
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = Math.min(0.96, Math.max(0.04, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const ny = Math.min(0.94, Math.max(0.06, (e.clientY - rect.top) / Math.max(1, rect.height)));
      targetPx = nx;
      targetPy = ny;
      pointerActive = true;
      burstRef.current?.(nx, ny);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) start();
        else {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(wrap);

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        start();
      }
    };

    resize();
    document.addEventListener("visibilitychange", onVis);
    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerdown", onPointerDown);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerdown", onPointerDown);
      burstRef.current = null;
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative w-full h-[11.5rem] sm:h-[13rem] rounded-[16px] overflow-hidden border border-white/14 bg-[#07070b]"
    >
      <canvas
        ref={canvasRef}
        aria-label="interactive gradient descent loss landscape"
        className="block size-full cursor-crosshair touch-none"
      />
      <button
        type="button"
        onClick={handleReseed}
        className="absolute right-2.5 bottom-2.5 rounded-full border border-white/18 bg-[#0a0a0c]/75 px-3 py-1 font-sans-display text-[0.78rem] font-medium text-[#efece4]/88 hover:bg-white/14 hover:text-white active:scale-[0.97] transition-[background-color,color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        reseed
      </button>
    </div>
  );
}
