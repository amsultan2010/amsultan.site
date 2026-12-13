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
    const x = xNorm * SHAPE_TILE_W;
    const y = ((row + 0.16 + rand() * 0.68) / config.rows) * SHAPE_TILE_H;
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

function drawShape(ctx: CanvasRenderingContext2D, n: ShapeNode, tx: number, ty: number) {
  ctx.save();
  ctx.globalAlpha = n.alpha;
  ctx.translate(tx, ty);
  ctx.rotate(n.rad);

  const { size, off, sw, kind, stroke, fill, shadowStroke } = n;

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

interface ThemeTiles {
  waveUrl: string;
  shapesUrl: string;
}

const tileCache = new Map<Theme, ThemeTiles>();

function getThemeTiles(theme: Theme): ThemeTiles {
  const existing = tileCache.get(theme);
  if (existing) return existing;

  // 1. Pre-render seamless sine-wave tile once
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

  // 2. Pre-render seamless geometric shapes tile once (far + mid + near combined)
  const shapeCanvas = document.createElement("canvas");
  shapeCanvas.width = SHAPE_TILE_W;
  shapeCanvas.height = SHAPE_TILE_H;
  const sCtx = shapeCanvas.getContext("2d");
  if (sCtx) {
    const isDark = theme === "dark";
    const allNodes = [
      ...buildDepthShapes(isDark, "far"),
      ...buildDepthShapes(isDark, "mid"),
      ...buildDepthShapes(isDark, "near"),
    ];
    for (const n of allNodes) {
      // Wrap shapes near tile edges so tiling is 100% seamless
      for (const ox of [-SHAPE_TILE_W, 0, SHAPE_TILE_W]) {
        for (const oy of [-SHAPE_TILE_H, 0, SHAPE_TILE_H]) {
          const px = n.x + ox;
          const py = n.y + oy;
          if (px < -120 || px > SHAPE_TILE_W + 120 || py < -120 || py > SHAPE_TILE_H + 120) continue;
          drawShape(sCtx, n, px, py);
        }
      }
    }
  }

  const tiles: ThemeTiles = {
    waveUrl: waveCanvas.toDataURL("image/png"),
    shapesUrl: shapeCanvas.toDataURL("image/png"),
  };
  // Immediately release temporary canvas backing stores
  waveCanvas.width = 0;
  waveCanvas.height = 0;
  shapeCanvas.width = 0;
  shapeCanvas.height = 0;

  tileCache.set(theme, tiles);
  return tiles;
}

// ---------------------------------------------------------------------------
// Single shared GPU-composited coordinator across all mounted BgField instances.
// Zero per-frame canvas redraws, zero CPU->GPU texture uploads: only updates
// two GPU `translate3d` transforms on visible instances when scrollY changes.
// ---------------------------------------------------------------------------
interface BgInstance {
  visible: boolean;
  waveEl: HTMLDivElement | null;
  shapesEl: HTMLDivElement | null;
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
    const wx = wrapWaveX(scrollY * 0.22);
    const wy = wrapWaveY(-scrollY * 0.12);
    inst.waveEl.style.transform = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0)`;
  }
  if (inst.shapesEl) {
    const sy = wrapShapeY(-scrollY * 0.36);
    inst.shapesEl.style.transform = `translate3d(0, ${sy.toFixed(1)}px, 0)`;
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

/**
 * Pure GPU-composited parallax backdrop:
 * - Pre-renders seamless wave & geometric shape tiles once per theme
 * - Moves layers via `translate3d` on the compositor (0ms canvas draw, 0 MB/s upload)
 * - Hides offscreen local layers immediately so only visible sections occupy GPU layers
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
  const waveRef = useRef<HTMLDivElement>(null);
  const shapesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tiles = getThemeTiles(theme);
    const waveEl = waveRef.current;
    const shapesEl = shapesRef.current;

    if (waveEl) {
      waveEl.style.backgroundImage = `url(${tiles.waveUrl})`;
      waveEl.style.backgroundSize = `${WAVE_TILE_W}px ${WAVE_TILE_H}px`;
    }
    if (shapesEl) {
      shapesEl.style.backgroundImage = `url(${tiles.shapesUrl})`;
      shapesEl.style.backgroundSize = `${SHAPE_TILE_W}px ${SHAPE_TILE_H}px`;
    }

    const inst: BgInstance = {
      visible: !local,
      waveEl,
      shapesEl,
    };

    const setDisplay = (vis: boolean) => {
      const disp = vis ? "block" : "none";
      if (waveEl) waveEl.style.display = disp;
      if (shapesEl) shapesEl.style.display = disp;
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
        { rootMargin: "200px 0px" },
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
        ref={shapesRef}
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
        {pinned ? (
          tileLayers
        ) : (
          <div className="sticky top-0 h-[100lvh] w-full">{tileLayers}</div>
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
      {tileLayers}
    </div>
  );
}
