import { useEffect, useRef } from "react";
import { gsap, scrollState } from "@/lib/motion";

const SHAPE_W = 1440;
const SHAPE_H = 960;
const WAVE_W = 720;
const WAVE_H = 390;

type Theme = "light" | "dark";
type DepthTier = "far" | "mid" | "near";
type ShapeKind = "ring" | "square" | "rect" | "triangle" | "line" | "pill" | "dot" | "cross";

interface LayerSpec {
  tier: DepthTier;
  /** Viewport-relative scroll speed (0 = fixed to screen, 1 = moves with document) */
  speed: number;
  /** Horizontal pointer shift amplitude in px */
  pointerX: number;
  /** Vertical pointer shift amplitude in px */
  pointerY: number;
}

const DEPTH_LAYERS: readonly LayerSpec[] = [
  { tier: "far", speed: 0.12, pointerX: 8, pointerY: 5 },
  { tier: "mid", speed: 0.44, pointerX: 20, pointerY: 12 },
  { tier: "near", speed: 0.78, pointerX: 36, pointerY: 20 },
] as const;

const WAVE_SPEED_Y = 0.12;
const WAVE_SPEED_X = 0.24;

interface ShapeNode {
  kind: ShapeKind;
  x: number;
  y: number;
  rad: number;
  size: number;
  off: number;
  sw: number;
  alpha: number;
  stroke: string;
  fill: string;
  shadowStroke: string;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildDepthShapes(isDark: boolean, tier: DepthTier): ShapeNode[] {
  const seedBase = isDark ? 20261208 : 20261129;
  const tierOffset = tier === "far" ? 101 : tier === "mid" ? 307 : 619;
  const rand = mulberry32(seedBase + tierOffset);
  const types: readonly ShapeKind[] = ["ring", "square", "rect", "triangle", "line", "pill", "dot", "cross"];
  const fill = isDark ? "#0a0a0c" : "#efece4";

  // Distinct scale, shadow depth, opacity, and density per parallax plane (18 shapes/tile)
  const config =
    tier === "far"
      ? { cols: 4, rows: 2, scale: 0.72, off: 2.2, strokeW: 1.4, alphaMin: 0.22, alphaMax: 0.34, gutterBias: 0.18 }
      : tier === "mid"
        ? { cols: 3, rows: 2, scale: 1.12, off: 4.0, strokeW: 1.85, alphaMin: 0.42, alphaMax: 0.58, gutterBias: 0.38 }
        : { cols: 2, rows: 2, scale: 1.56, off: 6.2, strokeW: 2.25, alphaMin: 0.58, alphaMax: 0.78, gutterBias: 0.68 };

  const nodes: ShapeNode[] = [];
  const total = config.cols * config.rows;

  for (let idx = 0; idx < total; idx++) {
    const kind = types[(idx + (tier === "mid" ? 2 : tier === "near" ? 5 : 0)) % types.length];
    const col = idx % config.cols;
    const row = Math.floor(idx / config.cols);

    let xNorm = (col + 0.16 + rand() * 0.68) / config.cols;
    if (rand() < config.gutterBias) {
      xNorm = rand() < 0.5 ? 0.03 + rand() * 0.16 : 0.81 + rand() * 0.16;
    }
    const x = xNorm * SHAPE_W;
    const y = ((row + 0.16 + rand() * 0.68) / config.rows) * SHAPE_H;
    const rad = (((rand() - 0.5) * 58) * Math.PI) / 180;
    const darkStroke = tier === "near" ? rand() > 0.22 : rand() > 0.42;
    const stroke = isDark
      ? darkStroke
        ? "#efece4"
        : "#b7b2a6"
      : darkStroke
        ? "#0f0f0e"
        : "#444340";

    const alpha = config.alphaMin + rand() * (config.alphaMax - config.alphaMin) + (isDark ? 0.04 : 0);

    const baseSize =
      kind === "dot"
        ? 11 + rand() * 7
        : kind === "cross"
          ? 24 + rand() * 20
          : kind === "line"
            ? 46 + rand() * 44
            : kind === "pill"
              ? 46 + rand() * 38
              : kind === "rect"
                ? 36 + rand() * 40
                : kind === "triangle"
                  ? 28 + rand() * 30
                  : 28 + rand() * 42;

    const shadowStroke =
      kind === "cross"
        ? isDark
          ? "rgba(239,236,228,0.34)"
          : "rgba(68,67,64,0.48)"
        : isDark
          ? "rgba(239,236,228,0.35)"
          : "rgba(68,67,64,0.55)";

    nodes.push({
      kind,
      x,
      y,
      rad,
      size: baseSize * config.scale,
      off: config.off,
      sw: config.strokeW,
      alpha,
      stroke,
      fill,
      shadowStroke,
    });
  }

  return nodes;
}

const SHAPE_DATA: Record<Theme, Record<DepthTier, ShapeNode[]>> = {
  light: {
    far: buildDepthShapes(false, "far"),
    mid: buildDepthShapes(false, "mid"),
    near: buildDepthShapes(false, "near"),
  },
  dark: {
    far: buildDepthShapes(true, "far"),
    mid: buildDepthShapes(true, "mid"),
    near: buildDepthShapes(true, "near"),
  },
};

const WAVE_STROKES: Record<Theme, readonly { color: string; width: number }[]> = {
  light: [
    { color: "rgba(15,15,14,0.18)", width: 1.35 },
    { color: "rgba(68,67,64,0.13)", width: 1.15 },
    { color: "rgba(90,88,83,0.09)", width: 1.0 },
  ],
  dark: [
    { color: "rgba(239,236,228,0.24)", width: 1.4 },
    { color: "rgba(239,236,228,0.16)", width: 1.2 },
    { color: "rgba(239,236,228,0.10)", width: 1.0 },
  ],
};

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

function drawShape(
  ctx: CanvasRenderingContext2D,
  n: ShapeNode,
  tx: number,
  ty: number,
  scale: number,
) {
  ctx.save();
  ctx.globalAlpha = n.alpha;
  ctx.translate(tx, ty);
  ctx.rotate(n.rad);

  const size = n.size * scale;
  const off = n.off * scale;
  const sw = Math.max(1.1, n.sw * scale);
  const { kind, stroke, fill, shadowStroke } = n;

  if (kind === "ring" || kind === "dot") {
    const r = size * 0.5;
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(off, off, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "square") {
    const half = size * 0.5;
    ctx.fillStyle = stroke;
    ctx.fillRect(-half + off, -half + off, size, size);

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    ctx.fillRect(-half, -half, size, size);
    ctx.strokeRect(-half, -half, size, size);
  } else if (kind === "rect") {
    const rw = size * 1.45;
    const rh = size * 0.65;
    ctx.fillStyle = stroke;
    ctx.fillRect(-rw / 2 + off, -rh / 2 + off, rw, rh);

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
    ctx.strokeRect(-rw / 2, -rh / 2, rw, rh);
  } else if (kind === "triangle") {
    const r = size * 0.58;
    const drawTri = (dx: number, dy: number) => {
      ctx.beginPath();
      ctx.moveTo(dx, dy - r);
      ctx.lineTo(dx + r * 0.88, dy + r * 0.68);
      ctx.lineTo(dx - r * 0.88, dy + r * 0.68);
      ctx.closePath();
    };
    ctx.fillStyle = stroke;
    drawTri(off, off);
    ctx.fill();

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    ctx.lineJoin = "miter";
    drawTri(0, 0);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "pill") {
    const pw = size;
    const ph = Math.max(14, size * 0.28);
    const pr = ph / 2;
    ctx.fillStyle = stroke;
    drawRoundedRect(ctx, -pw / 2 + off, -ph / 2 + off, pw, ph, pr);
    ctx.fill();

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    drawRoundedRect(ctx, -pw / 2, -ph / 2, pw, ph, pr);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "cross") {
    const arm = size * 0.45;
    const o = off * 0.65;
    ctx.lineCap = "round";
    ctx.lineWidth = sw + 0.9;

    ctx.strokeStyle = shadowStroke;
    ctx.beginPath();
    ctx.moveTo(-arm + o, o);
    ctx.lineTo(arm + o, o);
    ctx.moveTo(o, -arm + o);
    ctx.lineTo(o, arm + o);
    ctx.stroke();

    ctx.strokeStyle = stroke;
    ctx.beginPath();
    ctx.moveTo(-arm, 0);
    ctx.lineTo(arm, 0);
    ctx.moveTo(0, -arm);
    ctx.lineTo(0, arm);
    ctx.stroke();
  } else if (kind === "line") {
    const half = size * 0.5;
    const o = off * 0.7;
    ctx.lineCap = "round";
    ctx.lineWidth = 3;

    ctx.strokeStyle = shadowStroke;
    ctx.beginPath();
    ctx.moveTo(-half + o, o);
    ctx.lineTo(half + o, o);
    ctx.stroke();

    ctx.strokeStyle = stroke;
    ctx.beginPath();
    ctx.moveTo(-half, 0);
    ctx.lineTo(half, 0);
    ctx.stroke();
  }

  ctx.restore();
}

function drawWaves(
  ctx: CanvasRenderingContext2D,
  theme: Theme,
  w: number,
  h: number,
  offsetX: number,
  offsetY: number,
) {
  const strokes = WAVE_STROKES[theme];
  const spacing = 130;
  const amp = 28;
  const steps = 24;
  const stepX = WAVE_W / steps;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let i = 0; i < strokes.length; i++) {
    const st = strokes[i];
    ctx.strokeStyle = st.color;
    ctx.lineWidth = st.width;
    const yBase = i * spacing + 65;
    const xOff = i * 64;

    for (let tileY = offsetY; tileY < h + WAVE_H; tileY += WAVE_H) {
      const rowY = tileY + yBase;
      if (rowY + amp < -4 || rowY - amp > h + 4) continue;

      ctx.beginPath();
      let started = false;
      for (let tileX = offsetX; tileX < w + WAVE_W; tileX += WAVE_W) {
        for (let s = 0; s <= steps; s++) {
          const lx = s * stepX;
          const px = tileX + lx;
          if (px < -stepX || px > w + stepX) continue;
          const theta = ((lx + xOff) / WAVE_W) * Math.PI * 2;
          const py = rowY + Math.sin(theta) * amp;
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
      }
      ctx.stroke();
    }
  }

  ctx.restore();
}

function paintCanvas(
  inst: BgInstance,
  scrollY: number,
  pointerX: number,
  pointerY: number,
) {
  const canvas = inst.canvas;
  if (!canvas || !inst.visible || inst.w === 0 || inst.h === 0) return;

  const ctx = inst.ctx;
  if (!ctx) return;

  const w = inst.w;
  const h = inst.h;

  ctx.setTransform(inst.dpr, 0, 0, inst.dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  // 1. Scroll-driven parallel sine waves (zero idle drift -> zero backdrop-filter cache invalidation)
  const wx = wrapWaveX(scrollY * WAVE_SPEED_X + pointerX * 6);
  const wy = wrapWaveY(-scrollY * WAVE_SPEED_Y);
  drawWaves(ctx, inst.theme, w, h, wx, wy);

  // 2. Three geometric parallax depth planes (proportionally scaled on mobile so all tiers stay crisp and visible)
  const shapeScale = w < 640 ? 0.56 : w < 1024 ? 0.78 : 1;
  const tileW = w < 768 ? Math.max(w, 420) : SHAPE_W;
  const xScale = tileW / SHAPE_W;
  const themeShapes = SHAPE_DATA[inst.theme];
  for (let l = 0; l < DEPTH_LAYERS.length; l++) {
    const spec = DEPTH_LAYERS[l];
    const nodes = themeShapes[spec.tier];
    const baseY = wrapShapeY(-scrollY * spec.speed) + pointerY * spec.pointerY;
    const baseX = pointerX * spec.pointerX;

    for (let tileY = baseY; tileY < h + SHAPE_H; tileY += SHAPE_H) {
      if (tileY + SHAPE_H < -120 || tileY > h + 120) continue;
      for (let tileX = -tileW; tileX < w + tileW; tileX += tileW) {
        const originX = tileX + baseX;
        if (originX + tileW < -120 || originX > w + 120) continue;
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const px = originX + n.x * xScale;
          const py = tileY + n.y;
          if (px < -140 || px > w + 140 || py < -140 || py > h + 140) continue;
          drawShape(ctx, n, px, py, shapeScale);
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Single shared idle-sleeping coordinator across all mounted BgField instances.
// Draws ONLY when scrollY or pointer parallax actually changes — 0ms CPU/GPU
// at rest, and frees offscreen local canvas backing stores immediately.
// ---------------------------------------------------------------------------
interface BgInstance {
  theme: Theme;
  local: boolean;
  visible: boolean;
  dirty: boolean;
  w: number;
  h: number;
  dpr: number;
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null;
}

const activeInstances = new Set<BgInstance>();
let tickerAttached = false;
let listenersBound = false;
let finePointerBound = false;
let reducedMotion = false;

let lastPaintedScrollY = Number.NaN;
let pointerNormX = 0;
let pointerNormY = 0;
let targetPointerX = 0;
let targetPointerY = 0;
let cachedVw = typeof window !== "undefined" ? Math.max(1, window.innerWidth) : 1440;
let cachedVh = typeof window !== "undefined" ? Math.max(1, window.innerHeight) : 900;

const wrapShapeY = gsap.utils.wrap(-SHAPE_H, 0);
const wrapWaveX = gsap.utils.wrap(-WAVE_W, 0);
const wrapWaveY = gsap.utils.wrap(-WAVE_H, 0);

function syncCanvasSize(inst: BgInstance) {
  const canvas = inst.canvas;
  if (!canvas) return;
  if (!inst.visible) {
    // Release GPU backing store when offscreen
    if (canvas.width !== 0 || canvas.height !== 0) {
      canvas.width = 0;
      canvas.height = 0;
    }
    inst.w = 0;
    inst.h = 0;
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width || cachedVw));
  const h = Math.max(1, Math.round(rect.height || cachedVh));
  const dpr = 1;
  // Avoid mid-scroll canvas reallocation jitter when mobile browser chrome shrinks height slightly
  if (inst.w === w && inst.dpr === dpr && inst.h >= h && inst.h - h < 140) {
    return;
  }
  const bw = Math.round(w * dpr);
  const bh = Math.round(h * dpr);
  if (canvas.width !== bw || canvas.height !== bh || inst.dpr !== dpr) {
    canvas.width = bw;
    canvas.height = bh;
    inst.w = w;
    inst.h = h;
    inst.dpr = dpr;
    inst.ctx = canvas.getContext("2d", { alpha: true });
    inst.dirty = true;
  }
}

function wakeTicker() {
  if (tickerAttached || activeInstances.size === 0) return;
  tickerAttached = true;
  gsap.ticker.add(tickBgFields);
}

function sleepTicker() {
  if (!tickerAttached) return;
  tickerAttached = false;
  gsap.ticker.remove(tickBgFields);
}

function tickBgFields(_time: number, deltaTime: number) {
  if (document.hidden || activeInstances.size === 0) {
    sleepTicker();
    return;
  }

  const dt = Math.min(0.05, deltaTime / 1000);
  const scrollY = reducedMotion ? 0 : scrollState.y;

  let pointerMoving = false;
  if (!reducedMotion) {
    const dx = targetPointerX - pointerNormX;
    const dy = targetPointerY - pointerNormY;
    if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
      const pLerp = Math.min(1, dt * 5.5);
      pointerNormX += dx * pLerp;
      pointerNormY += dy * pLerp;
      pointerMoving = true;
    } else {
      pointerNormX = targetPointerX;
      pointerNormY = targetPointerY;
    }
  }

  const scrollChanged = scrollY !== lastPaintedScrollY;
  let anyDirty = false;
  for (const inst of activeInstances) {
    if (inst.visible && inst.dirty) {
      anyDirty = true;
      break;
    }
  }

  if (scrollChanged || pointerMoving || anyDirty) {
    lastPaintedScrollY = scrollY;
    for (const inst of activeInstances) {
      if (!inst.visible) continue;
      if (scrollChanged || pointerMoving || inst.dirty) {
        inst.dirty = false;
        paintCanvas(inst, scrollY, pointerNormX, pointerNormY);
      }
    }
  }

  // Auto-sleep once pointer lerp settles and scroll stops changing
  if (!pointerMoving && !scrollChanged && Math.abs(scrollState.velocity) < 0.001) {
    sleepTicker();
  }
}

function onViewportResize() {
  cachedVw = Math.max(1, window.innerWidth);
  cachedVh = Math.max(1, window.innerHeight);
  for (const inst of activeInstances) {
    syncCanvasSize(inst);
  }
  wakeTicker();
}

function onPointerMove(e: PointerEvent) {
  targetPointerX = (e.clientX / cachedVw - 0.5) * 2;
  targetPointerY = (e.clientY / cachedVh - 0.5) * 2;
  wakeTicker();
}

function onWakeScroll() {
  if (!reducedMotion && Math.abs(scrollState.velocity) < 0.001) {
    scrollState.y = window.scrollY || 0;
  }
  wakeTicker();
}

function bindGlobalListeners() {
  if (listenersBound) return;
  listenersBound = true;
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  cachedVw = Math.max(1, window.innerWidth);
  cachedVh = Math.max(1, window.innerHeight);
  window.addEventListener("resize", onViewportResize, { passive: true });
  window.addEventListener("scroll", onWakeScroll, { passive: true });
  window.addEventListener("wheel", onWakeScroll, { passive: true });
  window.addEventListener("touchmove", onWakeScroll, { passive: true });

  if (!reducedMotion && !finePointerBound && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    finePointerBound = true;
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }
}

function unbindGlobalListenersIfIdle() {
  if (activeInstances.size > 0) return;
  sleepTicker();
  if (!listenersBound) return;
  listenersBound = false;
  window.removeEventListener("resize", onViewportResize);
  window.removeEventListener("scroll", onWakeScroll);
  window.removeEventListener("wheel", onWakeScroll);
  window.removeEventListener("touchmove", onWakeScroll);
  if (finePointerBound) {
    finePointerBound = false;
    window.removeEventListener("pointermove", onPointerMove);
  }
}

export function wakeBgFields() {
  wakeTicker();
}

/**
 * Single-canvas GPU-friendly parallax backdrop:
 * - Scroll-driven parallel sine waves + 3 geometric parallax depth planes
 * - Zero oversized will-change layers, zero PNG blob keepalives, zero idle GPU work
 * - Offscreen local sections immediately release their canvas backing store (0 MB VRAM)
 */
export function BgField({
  theme = "light",
  local = false,
  pinned = false,
  className = "",
}: {
  theme?: Theme;
  local?: boolean;
  /** Set true when mounted inside an already viewport-pinned sticky stage (e.g. Work Cinema) */
  pinned?: boolean;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const inst: BgInstance = {
      theme,
      local,
      visible: !local,
      dirty: true,
      w: 0,
      h: 0,
      dpr: 1,
      canvas: canvasRef.current,
      ctx: null,
    };

    activeInstances.add(inst);
    bindGlobalListeners();

    if (inst.visible) {
      syncCanvasSize(inst);
      wakeTicker();
    }

    let obs: IntersectionObserver | null = null;
    if (local && hostRef.current) {
      obs = new IntersectionObserver(
        (entries) => {
          const nextVisible = entries[0]?.isIntersecting ?? false;
          if (nextVisible !== inst.visible) {
            inst.visible = nextVisible;
            syncCanvasSize(inst);
            if (nextVisible) wakeTicker();
          }
        },
        { rootMargin: "320px 0px" },
      );
      obs.observe(hostRef.current);
    }

    return () => {
      obs?.disconnect();
      if (inst.canvas) {
        inst.canvas.width = 0;
        inst.canvas.height = 0;
      }
      activeInstances.delete(inst);
      unbindGlobalListenersIfIdle();
    };
  }, [theme, local, pinned]);

  if (local) {
    return (
      <div
        ref={hostRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-clip z-0 rounded-[inherit] ${className}`}
      >
        {pinned ? (
          <canvas ref={canvasRef} width={0} height={0} className="block size-full" />
        ) : (
          <div className="sticky top-0 h-[100lvh] w-full">
            <canvas ref={canvasRef} width={0} height={0} className="block size-full" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      id="bg-field"
      aria-hidden="true"
      className={`bg-field overflow-clip ${className}`}
      style={{ contain: "strict" }}
    >
      <canvas ref={canvasRef} width={0} height={0} className="block size-full" />
    </div>
  );
}
