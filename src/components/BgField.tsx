import { useEffect, useRef } from "react";
import { gsap, scrollState } from "@/lib/motion";

const WAVE_TILE_W = 720;
const WAVE_TILE_H = 390;
const SHAPE_TILE_W = 1440;
const SHAPE_TILE_H = 960;

type Theme = "light" | "dark";
type DepthTier = "far" | "mid" | "near";
type ShapeKind = "ring" | "square" | "rect" | "triangle" | "line" | "pill" | "dot" | "cross";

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

  // 3 distinct depth tiers scattered evenly across the full viewport width (NOT trapped on sides)
  const config =
    tier === "far"
      ? {
          cols: 4,
          rows: 2,
          scale: 0.72,
          off: 2.8,
          strokeW: 1.5,
          alphaMin: isDark ? 0.34 : 0.24,
          alphaMax: isDark ? 0.48 : 0.36,
        }
      : tier === "mid"
        ? {
            cols: 3,
            rows: 2,
            scale: 1.12,
            off: 5.0,
            strokeW: 2.0,
            alphaMin: isDark ? 0.54 : 0.44,
            alphaMax: isDark ? 0.72 : 0.62,
          }
        : {
            cols: 2,
            rows: 2,
            scale: 1.52,
            off: 7.5,
            strokeW: 2.4,
            alphaMin: isDark ? 0.74 : 0.62,
            alphaMax: isDark ? 0.92 : 0.82,
          };

  const nodes: ShapeNode[] = [];
  const total = config.cols * config.rows;

  for (let idx = 0; idx < total; idx++) {
    const kind = types[(idx + (tier === "mid" ? 2 : tier === "near" ? 5 : 0)) % types.length];
    const col = idx % config.cols;
    const row = Math.floor(idx / config.cols);

    const xNorm = (col + 0.14 + rand() * 0.72) / config.cols;
    const x = xNorm * SHAPE_TILE_W;
    const y = ((row + 0.14 + rand() * 0.72) / config.rows) * SHAPE_TILE_H;
    const rad = (((rand() - 0.5) * 58) * Math.PI) / 180;
    const primaryStroke = tier === "near" ? rand() > 0.18 : rand() > 0.38;
    const stroke = isDark
      ? primaryStroke
        ? "#efece4"
        : "#c9c4b8"
      : primaryStroke
        ? "#0f0f0e"
        : "#444340";

    const alpha = config.alphaMin + rand() * (config.alphaMax - config.alphaMin);

    const baseSize =
      kind === "dot"
        ? 12 + rand() * 7
        : kind === "cross"
          ? 24 + rand() * 20
          : kind === "line"
            ? 46 + rand() * 44
            : kind === "pill"
              ? 48 + rand() * 38
              : kind === "rect"
                ? 36 + rand() * 40
                : kind === "triangle"
                  ? 28 + rand() * 30
                  : 28 + rand() * 42;

    const shadowStroke = isDark ? "rgba(239,236,228,0.48)" : "rgba(44,43,40,0.52)";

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

const WAVE_STROKES: Record<Theme, readonly { color: string; width: number }[]> = {
  light: [
    { color: "rgba(15,15,14,0.18)", width: 1.35 },
    { color: "rgba(68,67,64,0.13)", width: 1.15 },
    { color: "rgba(90,88,83,0.09)", width: 1.0 },
  ],
  dark: [
    { color: "rgba(239,236,228,0.28)", width: 1.45 },
    { color: "rgba(239,236,228,0.19)", width: 1.2 },
    { color: "rgba(239,236,228,0.12)", width: 1.0 },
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

/**
 * Draws crisp outline-first 3D extruded graphic shapes (double-rim extrusion + crisp hollow face)
 */
function drawShape(ctx: CanvasRenderingContext2D, n: ShapeNode, tx: number, ty: number) {
  ctx.save();
  ctx.globalAlpha = n.alpha;
  ctx.translate(tx, ty);
  ctx.rotate(n.rad);

  const { size, off, sw, kind, stroke, fill, shadowStroke } = n;
  const midOff = off * 0.52;

  if (kind === "ring" || kind === "dot") {
    const r = size * 0.5;
    // Back 3D extruded silhouette
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(off, off, r, 0, Math.PI * 2);
    ctx.fill();

    // Mid rim for crisp 3D thickness
    ctx.fillStyle = fill;
    ctx.strokeStyle = shadowStroke;
    ctx.lineWidth = sw * 0.75;
    ctx.beginPath();
    ctx.arc(midOff, midOff, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front crisp outline face
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (kind === "ring") {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
      ctx.lineWidth = sw * 0.72;
      ctx.stroke();
    }
  } else if (kind === "square") {
    const half = size * 0.5;
    const rad = Math.min(10, size * 0.16);
    ctx.fillStyle = stroke;
    drawRoundedRect(ctx, -half + off, -half + off, size, size, rad);
    ctx.fill();

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    drawRoundedRect(ctx, -half, -half, size, size, rad);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "rect") {
    const rw = size * 1.45;
    const rh = size * 0.65;
    const rad = Math.min(8, rh * 0.22);
    ctx.fillStyle = stroke;
    drawRoundedRect(ctx, -rw / 2 + off, -rh / 2 + off, rw, rh, rad);
    ctx.fill();

    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    drawRoundedRect(ctx, -rw / 2, -rh / 2, rw, rh, rad);
    ctx.fill();
    ctx.stroke();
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
    ctx.lineJoin = "round";
    drawTri(0, 0);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "pill") {
    const pw = size;
    const ph = Math.max(15, size * 0.28);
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
    const o = off * 0.72;
    ctx.lineCap = "round";
    ctx.lineWidth = sw + 1.1;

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
    const o = off * 0.72;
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

function renderTierTile(isDark: boolean, tier: DepthTier): string {
  const c = document.createElement("canvas");
  c.width = SHAPE_TILE_W;
  c.height = SHAPE_TILE_H;
  const ctx = c.getContext("2d");
  if (ctx) {
    const nodes = buildDepthShapes(isDark, tier);
    for (const n of nodes) {
      for (const ox of [-SHAPE_TILE_W, 0, SHAPE_TILE_W]) {
        for (const oy of [-SHAPE_TILE_H, 0, SHAPE_TILE_H]) {
          const px = n.x + ox;
          const py = n.y + oy;
          if (px < -140 || px > SHAPE_TILE_W + 140 || py < -140 || py > SHAPE_TILE_H + 140) continue;
          drawShape(ctx, n, px, py);
        }
      }
    }
  }
  const url = c.toDataURL("image/png");
  c.width = 0;
  c.height = 0;
  return url;
}

interface ThemeTiles {
  waveUrl: string;
  farUrl: string;
  midUrl: string;
  nearUrl: string;
}

const tileCache = new Map<Theme, ThemeTiles>();

function getThemeTiles(theme: Theme): ThemeTiles {
  const existing = tileCache.get(theme);
  if (existing) return existing;

  const waveCanvas = document.createElement("canvas");
  waveCanvas.width = WAVE_TILE_W;
  waveCanvas.height = WAVE_TILE_H;
  const wCtx = waveCanvas.getContext("2d");
  if (wCtx) {
    const strokes = WAVE_STROKES[theme];
    const spacing = 130;
    const amp = 28;
    const steps = 36;
    const stepX = WAVE_TILE_W / steps;
    wCtx.lineCap = "round";
    wCtx.lineJoin = "round";
    for (let i = 0; i < strokes.length; i++) {
      const st = strokes[i];
      wCtx.strokeStyle = st.color;
      wCtx.lineWidth = st.width;
      const yBase = i * spacing + 65;
      const xOff = i * 64;
      wCtx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const lx = s * stepX;
        const theta = ((lx + xOff) / WAVE_TILE_W) * Math.PI * 2;
        const py = yBase + Math.sin(theta) * amp;
        if (s === 0) wCtx.moveTo(lx, py);
        else wCtx.lineTo(lx, py);
      }
      wCtx.stroke();
    }
  }
  const waveUrl = waveCanvas.toDataURL("image/png");
  waveCanvas.width = 0;
  waveCanvas.height = 0;

  const isDark = theme === "dark";
  const tiles: ThemeTiles = {
    waveUrl,
    farUrl: renderTierTile(isDark, "far"),
    midUrl: renderTierTile(isDark, "mid"),
    nearUrl: renderTierTile(isDark, "near"),
  };
  tileCache.set(theme, tiles);
  return tiles;
}

// ---------------------------------------------------------------------------
// Single shared GPU-composited multi-speed parallax coordinator across all
// mounted BgField instances (4 independent depth layers moving at 0.16x,
// 0.24x, 0.50x, and 0.88x via pure compositor translate3d — 120fps butter!).
// ---------------------------------------------------------------------------
interface BgInstance {
  visible: boolean;
  waveEl: HTMLDivElement | null;
  farEl: HTMLDivElement | null;
  midEl: HTMLDivElement | null;
  nearEl: HTMLDivElement | null;
}

const activeInstances = new Set<BgInstance>();
let tickerAttached = false;
let listenersBound = false;
let reducedMotion = false;
let lastScrollY = Number.NaN;

const wrapWaveX = gsap.utils.wrap(-WAVE_TILE_W, 0);
const wrapWaveY = gsap.utils.wrap(-WAVE_TILE_H, 0);
const wrapShapeY = gsap.utils.wrap(-SHAPE_TILE_H, 0);

function applyTransforms(inst: BgInstance, scrollY: number) {
  if (!inst.visible) return;
  if (inst.waveEl) {
    const wx = wrapWaveX(scrollY * 0.2);
    const wy = wrapWaveY(-scrollY * 0.12);
    inst.waveEl.style.transform = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0)`;
  }
  if (inst.farEl) {
    const fy = wrapShapeY(-scrollY * 0.24);
    inst.farEl.style.transform = `translate3d(0, ${fy.toFixed(1)}px, 0)`;
  }
  if (inst.midEl) {
    const my = wrapShapeY(-scrollY * 0.52);
    inst.midEl.style.transform = `translate3d(0, ${my.toFixed(1)}px, 0)`;
  }
  if (inst.nearEl) {
    const ny = wrapShapeY(-scrollY * 0.92);
    inst.nearEl.style.transform = `translate3d(0, ${ny.toFixed(1)}px, 0)`;
  }
}

function wakeTicker() {
  if (tickerAttached || activeInstances.size === 0 || reducedMotion) return;
  tickerAttached = true;
  gsap.ticker.add(tickBgFields);
}

function sleepTicker() {
  if (!tickerAttached) return;
  tickerAttached = false;
  gsap.ticker.remove(tickBgFields);
}

function tickBgFields() {
  if (document.hidden || activeInstances.size === 0) {
    sleepTicker();
    return;
  }
  const scrollY = scrollState.y;
  if (scrollY !== lastScrollY) {
    lastScrollY = scrollY;
    for (const inst of activeInstances) {
      applyTransforms(inst, scrollY);
    }
  } else {
    sleepTicker();
  }
}

function onWakeScroll() {
  if (!reducedMotion) {
    scrollState.y = window.scrollY || 0;
    wakeTicker();
  }
}

function bindGlobalListeners() {
  if (listenersBound) return;
  listenersBound = true;
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.addEventListener("scroll", onWakeScroll, { passive: true });
}

function unbindGlobalListenersIfIdle() {
  if (activeInstances.size > 0) return;
  sleepTicker();
  if (!listenersBound) return;
  listenersBound = false;
  window.removeEventListener("scroll", onWakeScroll);
}

export function wakeBgFields() {
  wakeTicker();
}

export function BgField({
  theme = "light",
  local = false,
  pinned = false,
  className = "",
}: {
  theme?: Theme;
  local?: boolean;
  pinned?: boolean;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tiles = getThemeTiles(theme);
    const waveEl = waveRef.current;
    const farEl = farRef.current;
    const midEl = midRef.current;
    const nearEl = nearRef.current;

    if (waveEl) {
      waveEl.style.backgroundImage = `url(${tiles.waveUrl})`;
      waveEl.style.backgroundSize = `${WAVE_TILE_W}px ${WAVE_TILE_H}px`;
    }
    if (farEl) {
      farEl.style.backgroundImage = `url(${tiles.farUrl})`;
      farEl.style.backgroundSize = `${SHAPE_TILE_W}px ${SHAPE_TILE_H}px`;
    }
    if (midEl) {
      midEl.style.backgroundImage = `url(${tiles.midUrl})`;
      midEl.style.backgroundSize = `${SHAPE_TILE_W}px ${SHAPE_TILE_H}px`;
    }
    if (nearEl) {
      nearEl.style.backgroundImage = `url(${tiles.nearUrl})`;
      nearEl.style.backgroundSize = `${SHAPE_TILE_W}px ${SHAPE_TILE_H}px`;
    }

    const inst: BgInstance = {
      visible: !local,
      waveEl,
      farEl,
      midEl,
      nearEl,
    };

    const setDisplay = (vis: boolean) => {
      const disp = vis ? "block" : "none";
      if (waveEl) waveEl.style.display = disp;
      if (farEl) farEl.style.display = disp;
      if (midEl) midEl.style.display = disp;
      if (nearEl) nearEl.style.display = disp;
    };

    activeInstances.add(inst);
    bindGlobalListeners();
    setDisplay(inst.visible);
    if (inst.visible) {
      applyTransforms(inst, reducedMotion ? 0 : scrollState.y);
    }

    let obs: IntersectionObserver | null = null;
    if (local && hostRef.current) {
      obs = new IntersectionObserver(
        (entries) => {
          const nextVisible = entries[0]?.isIntersecting ?? false;
          if (nextVisible !== inst.visible) {
            inst.visible = nextVisible;
            setDisplay(nextVisible);
            if (nextVisible) {
              applyTransforms(inst, reducedMotion ? 0 : scrollState.y);
            }
          }
        },
        { rootMargin: "900px 0px" },
      );
      obs.observe(hostRef.current);
    }

    return () => {
      obs?.disconnect();
      activeInstances.delete(inst);
      unbindGlobalListenersIfIdle();
    };
  }, [theme, local, pinned]);

  const tileLayers = (
    <div className="relative size-full overflow-clip">
      <div
        ref={waveRef}
        className="absolute bg-repeat will-change-transform"
        style={{
          top: 0,
          left: 0,
          width: `calc(100% + ${WAVE_TILE_W}px)`,
          height: `calc(100% + ${WAVE_TILE_H}px)`,
        }}
      />
      <div
        ref={farRef}
        className="absolute bg-repeat will-change-transform"
        style={{
          top: 0,
          left: 0,
          width: "100%",
          height: `calc(100% + ${SHAPE_TILE_H}px)`,
        }}
      />
      <div
        ref={midRef}
        className="absolute bg-repeat will-change-transform"
        style={{
          top: 0,
          left: 0,
          width: "100%",
          height: `calc(100% + ${SHAPE_TILE_H}px)`,
        }}
      />
      <div
        ref={nearRef}
        className="absolute bg-repeat will-change-transform"
        style={{
          top: 0,
          left: 0,
          width: "100%",
          height: `calc(100% + ${SHAPE_TILE_H}px)`,
        }}
      />
    </div>
  );

  if (local) {
    return (
      <div
        ref={hostRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-clip z-0 rounded-[inherit] ${className}`}
      >
        {pinned ? tileLayers : <div className="sticky top-0 h-[100lvh] w-full">{tileLayers}</div>}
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
      {tileLayers}
    </div>
  );
}
