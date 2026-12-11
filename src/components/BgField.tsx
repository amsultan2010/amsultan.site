import { useEffect, useRef, useState } from "react";
import { gsap, scrollState } from "@/lib/motion";

const SHAPE_W = 1440;
const SHAPE_H = 960;
const WAVE_W = 720;
const WAVE_H = 390;

type Theme = "light" | "dark";
type DepthTier = "far" | "mid" | "near";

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
  { tier: "far", speed: 0.16, pointerX: 8, pointerY: 5 },
  { tier: "mid", speed: 0.52, pointerX: 20, pointerY: 12 },
  { tier: "near", speed: 0.94, pointerX: 36, pointerY: 20 },
] as const;

const WAVE_SPEED = 0.12;
const WAVE_DRIFT_PX_PER_SEC = 34;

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

function buildWaveSvg(isDark: boolean): string {
  const spacing = 130;
  const amp = 28;
  const strokes = isDark
    ? [
        { color: "rgba(239,236,228,0.24)", width: 1.4 },
        { color: "rgba(239,236,228,0.16)", width: 1.2 },
        { color: "rgba(239,236,228,0.10)", width: 1.0 },
      ]
    : [
        { color: "rgba(15,15,14,0.18)", width: 1.35 },
        { color: "rgba(68,67,64,0.13)", width: 1.15 },
        { color: "rgba(90,88,83,0.09)", width: 1.0 },
      ];

  const paths = strokes.map((st, i) => {
    const yBase = i * spacing + 65;
    const xOff = i * 64;
    let d = "";
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const x = (s / steps) * WAVE_W;
      const theta = ((x + xOff) / WAVE_W) * Math.PI * 2;
      const y = yBase + Math.sin(theta) * amp;
      d += `${s === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    }
    return `<path d='${d}' fill='none' stroke='${st.color}' stroke-width='${st.width}' stroke-linecap='round' stroke-linejoin='round'/>`;
  });

  return `<svg xmlns='http://www.w3.org/2000/svg' width='${WAVE_W}' height='${WAVE_H}' viewBox='0 0 ${WAVE_W} ${WAVE_H}'>${paths.join("")}</svg>`;
}

function buildDepthShapeSvg(isDark: boolean, tier: DepthTier): string {
  const seedBase = isDark ? 20261208 : 20261129;
  const tierOffset = tier === "far" ? 101 : tier === "mid" ? 307 : 619;
  const rand = mulberry32(seedBase + tierOffset);
  const types = ["ring", "square", "rect", "triangle", "line", "pill", "dot", "cross"] as const;
  const fill = isDark ? "#0a0a0c" : "#efece4";

  // Distinct scale, shadow depth, opacity, and density per parallax plane (~26 shapes/tile)
  const config =
    tier === "far"
      ? { cols: 4, rows: 3, scale: 0.72, off: 2.2, strokeW: 1.4, alphaMin: 0.22, alphaMax: 0.34, gutterBias: 0.18 }
      : tier === "mid"
        ? { cols: 4, rows: 2, scale: 1.12, off: 4.0, strokeW: 1.85, alphaMin: 0.42, alphaMax: 0.58, gutterBias: 0.38 }
        : { cols: 3, rows: 2, scale: 1.56, off: 6.2, strokeW: 2.25, alphaMin: 0.58, alphaMax: 0.78, gutterBias: 0.68 };

  const nodes: string[] = [];
  const total = config.cols * config.rows;

  for (let idx = 0; idx < total; idx++) {
    const type = types[(idx + (tier === "mid" ? 2 : tier === "near" ? 5 : 0)) % types.length];
    const col = idx % config.cols;
    const row = Math.floor(idx / config.cols);

    // Near shapes bias gently toward outer gutters so center prose stays razor-legible
    let xNorm = (col + 0.16 + rand() * 0.68) / config.cols;
    if (rand() < config.gutterBias) {
      xNorm = rand() < 0.5 ? 0.03 + rand() * 0.16 : 0.81 + rand() * 0.16;
    }
    const x = xNorm * SHAPE_W;
    const y = ((row + 0.16 + rand() * 0.68) / config.rows) * SHAPE_H;
    const deg = ((rand() - 0.5) * 58).toFixed(1);
    const darkStroke = tier === "near" ? rand() > 0.22 : rand() > 0.42;
    const stroke = isDark
      ? darkStroke
        ? "#efece4"
        : "#b7b2a6"
      : darkStroke
        ? "#0f0f0e"
        : "#444340";

    const alpha = (
      config.alphaMin +
      rand() * (config.alphaMax - config.alphaMin) +
      (isDark ? 0.04 : 0)
    ).toFixed(2);

    const baseSize =
      type === "dot"
        ? 11 + rand() * 7
        : type === "cross"
          ? 24 + rand() * 20
          : type === "line"
            ? 46 + rand() * 44
            : type === "pill"
              ? 46 + rand() * 38
              : type === "rect"
                ? 36 + rand() * 40
                : type === "triangle"
                  ? 28 + rand() * 30
                  : 28 + rand() * 42;

    const size = baseSize * config.scale;
    const off = config.off;
    const sw = config.strokeW;

    let inner = "";
    if (type === "ring" || type === "dot") {
      const r = (size * 0.5).toFixed(1);
      inner = `<circle cx='${off}' cy='${off}' r='${r}' fill='${stroke}'/><circle cx='0' cy='0' r='${r}' fill='${fill}' stroke='${stroke}' stroke-width='${sw}'/>`;
    } else if (type === "square") {
      const h = (-size * 0.5).toFixed(1);
      const s = size.toFixed(1);
      const ho = (-size * 0.5 + off).toFixed(1);
      inner = `<rect x='${ho}' y='${ho}' width='${s}' height='${s}' fill='${stroke}'/><rect x='${h}' y='${h}' width='${s}' height='${s}' fill='${fill}' stroke='${stroke}' stroke-width='${sw}'/>`;
    } else if (type === "rect") {
      const rw = size * 1.45;
      const rh = size * 0.65;
      inner = `<rect x='${(-rw / 2 + off).toFixed(1)}' y='${(-rh / 2 + off).toFixed(1)}' width='${rw.toFixed(1)}' height='${rh.toFixed(1)}' fill='${stroke}'/><rect x='${(-rw / 2).toFixed(1)}' y='${(-rh / 2).toFixed(1)}' width='${rw.toFixed(1)}' height='${rh.toFixed(1)}' fill='${fill}' stroke='${stroke}' stroke-width='${sw}'/>`;
    } else if (type === "triangle") {
      const r = size * 0.58;
      const p1 = `${off.toFixed(1)},${(off - r).toFixed(1)} ${(off + r * 0.88).toFixed(1)},${(off + r * 0.68).toFixed(1)} ${(off - r * 0.88).toFixed(1)},${(off + r * 0.68).toFixed(1)}`;
      const p2 = `0,${(-r).toFixed(1)} ${(r * 0.88).toFixed(1)},${(r * 0.68).toFixed(1)} ${(-r * 0.88).toFixed(1)},${(r * 0.68).toFixed(1)}`;
      inner = `<polygon points='${p1}' fill='${stroke}'/><polygon points='${p2}' fill='${fill}' stroke='${stroke}' stroke-width='${sw}'/>`;
    } else if (type === "pill") {
      const pw = size;
      const ph = Math.max(14, size * 0.28);
      const pr = (ph / 2).toFixed(1);
      inner = `<rect x='${(-pw / 2 + off).toFixed(1)}' y='${(-ph / 2 + off).toFixed(1)}' width='${pw.toFixed(1)}' height='${ph.toFixed(1)}' rx='${pr}' fill='${stroke}'/><rect x='${(-pw / 2).toFixed(1)}' y='${(-ph / 2).toFixed(1)}' width='${pw.toFixed(1)}' height='${ph.toFixed(1)}' rx='${pr}' fill='${fill}' stroke='${stroke}' stroke-width='${sw}'/>`;
    } else if (type === "cross") {
      const arm = (size * 0.45).toFixed(1);
      const shadowStroke = isDark ? "rgba(239,236,228,0.34)" : "rgba(68,67,64,0.48)";
      const o = (off * 0.65).toFixed(1);
      inner = `<path d='M${(-Number(arm) + Number(o)).toFixed(1)},${o} L${(Number(arm) + Number(o)).toFixed(1)},${o} M${o},${(-Number(arm) + Number(o)).toFixed(1)} L${o},${(Number(arm) + Number(o)).toFixed(1)}' stroke='${shadowStroke}' stroke-width='${(sw + 0.9).toFixed(1)}' stroke-linecap='round'/><path d='M-${arm},0 L${arm},0 M0,-${arm} L0,${arm}' stroke='${stroke}' stroke-width='${(sw + 0.9).toFixed(1)}' stroke-linecap='round'/>`;
    } else if (type === "line") {
      const half = (size * 0.5).toFixed(1);
      const shadowStroke = isDark ? "rgba(239,236,228,0.35)" : "rgba(68,67,64,0.55)";
      inner = `<line x1='${(-size * 0.5 + off * 0.7).toFixed(1)}' y1='${(off * 0.7).toFixed(1)}' x2='${(size * 0.5 + off * 0.7).toFixed(1)}' y2='${(off * 0.7).toFixed(1)}' stroke='${shadowStroke}' stroke-width='3' stroke-linecap='round'/><line x1='-${half}' y1='0' x2='${half}' y2='0' stroke='${stroke}' stroke-width='3' stroke-linecap='round'/>`;
    }

    nodes.push(`<g transform='translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg})' opacity='${alpha}'>${inner}</g>`);
  }

  return `<svg xmlns='http://www.w3.org/2000/svg' width='${SHAPE_W}' height='${SHAPE_H}' viewBox='0 0 ${SHAPE_W} ${SHAPE_H}'>${nodes.join("")}</svg>`;
}

interface ThemeTileSet {
  waves: string;
  far: string;
  mid: string;
  near: string;
}

const SVG_CACHE: Record<Theme, ThemeTileSet> = {
  light: {
    waves: buildWaveSvg(false),
    far: buildDepthShapeSvg(false, "far"),
    mid: buildDepthShapeSvg(false, "mid"),
    near: buildDepthShapeSvg(false, "near"),
  },
  dark: {
    waves: buildWaveSvg(true),
    far: buildDepthShapeSvg(true, "far"),
    mid: buildDepthShapeSvg(true, "mid"),
    near: buildDepthShapeSvg(true, "near"),
  },
};

function toCssUri(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const INITIAL_TILES: Record<Theme, ThemeTileSet> = {
  light: {
    waves: toCssUri(SVG_CACHE.light.waves),
    far: toCssUri(SVG_CACHE.light.far),
    mid: toCssUri(SVG_CACHE.light.mid),
    near: toCssUri(SVG_CACHE.light.near),
  },
  dark: {
    waves: toCssUri(SVG_CACHE.dark.waves),
    far: toCssUri(SVG_CACHE.dark.far),
    mid: toCssUri(SVG_CACHE.dark.mid),
    near: toCssUri(SVG_CACHE.dark.near),
  },
};

const RASTER_PROMISES: Partial<Record<Theme, Promise<ThemeTileSet>>> = {};
const RASTER_READY: Partial<Record<Theme, ThemeTileSet>> = {};
const BLOB_IMG_KEEPALIVE: HTMLImageElement[] = [];

function rasterizeSvg(svg: string, width: number, height: number, scale: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("no 2d ctx"));
        return;
      }
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("no blob"));
            return;
          }
          const objectUrl = URL.createObjectURL(blob);
          // Pre-decode the generated PNG blob off-thread BEFORE handing it to CSS
          // so the first scroll into dark chapters never stalls decoding tiles mid-scroll.
          const decoded = new Image();
          decoded.decoding = "async";
          decoded.src = objectUrl;
          const finish = () => {
            BLOB_IMG_KEEPALIVE.push(decoded);
            resolve(`url("${objectUrl}")`);
          };
          if (typeof decoded.decode === "function") {
            decoded.decode().then(finish, finish);
          } else {
            finish();
          }
        },
        "image/png",
      );
    };
    img.onerror = reject;
    img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  });
}

export function prewarmBgTiles() {
  void getRasterizedTiles("light");
  void getRasterizedTiles("dark");
}

function getRasterizedTiles(theme: Theme): Promise<ThemeTileSet> {
  if (RASTER_READY[theme]) return Promise.resolve(RASTER_READY[theme]!);
  if (RASTER_PROMISES[theme]) return RASTER_PROMISES[theme]!;
  const dpr = window.devicePixelRatio || 1;
  const softScale = Math.min(1.25, dpr);
  const crispScale = Math.min(1.5, dpr);
  const src = SVG_CACHE[theme];
  const promise = Promise.all([
    rasterizeSvg(src.waves, WAVE_W, WAVE_H, softScale),
    rasterizeSvg(src.far, SHAPE_W, SHAPE_H, softScale),
    rasterizeSvg(src.mid, SHAPE_W, SHAPE_H, crispScale),
    rasterizeSvg(src.near, SHAPE_W, SHAPE_H, crispScale),
  ])
    .then(([waves, far, mid, near]) => {
      const set: ThemeTileSet = { waves, far, mid, near };
      RASTER_READY[theme] = set;
      return set;
    })
    .catch(() => INITIAL_TILES[theme]);

  RASTER_PROMISES[theme] = promise;
  return promise;
}

// ---------------------------------------------------------------------------
// Single shared GSAP ticker coordinator across all mounted BgField instances.
// Drives 3-depth scroll parallax + drifting waves + subtle pointer depth +
// scroll-velocity micro-tilt using pure GPU translate3d / skewY transforms.
// ---------------------------------------------------------------------------
interface BgInstance {
  counterDocument: boolean;
  visible: boolean;
  waveEl: HTMLDivElement | null;
  layerEls: (HTMLDivElement | null)[];
}

const activeInstances = new Set<BgInstance>();
let tickerAttached = false;
let wavePhase = 0;
let lastScrollY = 0;
let smoothVel = 0;
let pointerNormX = 0;
let pointerNormY = 0;
let targetPointerX = 0;
let targetPointerY = 0;
let finePointerBound = false;
let cachedVw = typeof window !== "undefined" ? Math.max(1, window.innerWidth) : 1440;
let cachedVh = typeof window !== "undefined" ? Math.max(1, window.innerHeight) : 900;

const wrapShapeY = gsap.utils.wrap(-SHAPE_H, 0);
const wrapWaveX = gsap.utils.wrap(-WAVE_W, 0);
const wrapWaveY = gsap.utils.wrap(-WAVE_H, 0);
const clampVel = gsap.utils.clamp(-1, 1);

function onViewportResize() {
  cachedVw = Math.max(1, window.innerWidth);
  cachedVh = Math.max(1, window.innerHeight);
}

function onPointerMove(e: PointerEvent) {
  targetPointerX = (e.clientX / cachedVw - 0.5) * 2;
  targetPointerY = (e.clientY / cachedVh - 0.5) * 2;
}

function tickBgFields(_time: number, deltaTime: number) {
  if (document.hidden || activeInstances.size === 0) return;

  const dt = Math.min(0.05, deltaTime / 1000);
  const scrollY = scrollState.y;
  const scrollDelta = scrollY - lastScrollY;
  lastScrollY = scrollY;

  // Normalized scroll velocity (-1..1) with smooth spring-like decay
  const targetVel = clampVel(scrollDelta / 48);
  smoothVel += (targetVel - smoothVel) * Math.min(1, dt * 10);

  // Damped pointer parallax
  const pLerp = Math.min(1, dt * 5.5);
  pointerNormX += (targetPointerX - pointerNormX) * pLerp;
  pointerNormY += (targetPointerY - pointerNormY) * pLerp;

  // Continuous rightward wave drift (gently accelerates with scroll momentum)
  wavePhase += (WAVE_DRIFT_PX_PER_SEC + Math.abs(smoothVel) * 26) * dt;

  for (const inst of activeInstances) {
    if (!inst.visible) continue;

    // 1. Drifting parallel sine waves
    if (inst.waveEl) {
      const wx = wrapWaveX(wavePhase);
      const wyRaw = inst.counterDocument ? scrollY * (1 - WAVE_SPEED) : -scrollY * WAVE_SPEED;
      const wy = wrapWaveY(wyRaw);
      inst.waveEl.style.transform = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0)`;
    }

    // 2. Three distinct geometric parallax depth planes (pure GPU translate3d — zero resampling jitter)
    for (let i = 0; i < DEPTH_LAYERS.length; i++) {
      const el = inst.layerEls[i];
      if (!el) continue;
      const spec = DEPTH_LAYERS[i];
      const yRaw = inst.counterDocument ? scrollY * (1 - spec.speed) : -scrollY * spec.speed;
      const y = wrapShapeY(yRaw) + pointerNormY * spec.pointerY;
      const x = pointerNormX * spec.pointerX;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
  }
}

function attachSharedTicker() {
  if (tickerAttached) return;
  tickerAttached = true;
  lastScrollY = scrollState.y;
  onViewportResize();
  window.addEventListener("resize", onViewportResize, { passive: true });
  gsap.ticker.add(tickBgFields);

  if (!finePointerBound && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    finePointerBound = true;
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }
}

function detachSharedTickerIfIdle() {
  if (!tickerAttached || activeInstances.size > 0) return;
  tickerAttached = false;
  gsap.ticker.remove(tickBgFields);
  window.removeEventListener("resize", onViewportResize);
  if (finePointerBound) {
    finePointerBound = false;
    window.removeEventListener("pointermove", onPointerMove);
  }
}

/**
 * Multi-layer GPU-composited parallax backdrop:
 * - Continuously drifting parallel sine waves
 * - 3 distinct depth planes (far / mid / near) of deterministic geometric shapes
 *   with hard offset ink shadows, moving at calibrated scroll speeds + subtle pointer depth.
 * Rasterized once to PNG blobs and phase-locked to Lenis via shared scrollState.
 */
export function BgField({
  theme = "light",
  local = false,
  pinned = false,
  className = "",
}: {
  theme?: Theme;
  local?: boolean;
  /** Set true when mounted inside a viewport-pinned sticky stage (e.g. Work Cinema) */
  pinned?: boolean;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);

  const [tiles, setTiles] = useState<ThemeTileSet>(() => RASTER_READY[theme] ?? INITIAL_TILES[theme]);

  useEffect(() => {
    let active = true;
    getRasterizedTiles(theme).then((resolved) => {
      if (active) setTiles(resolved);
    });
    return () => {
      active = false;
    };
  }, [theme]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const inst: BgInstance = {
      counterDocument: local && !pinned,
      visible: !local,
      waveEl: waveRef.current,
      layerEls: [farRef.current, midRef.current, nearRef.current],
    };

    activeInstances.add(inst);
    attachSharedTicker();

    let obs: IntersectionObserver | null = null;
    if (local && hostRef.current) {
      obs = new IntersectionObserver(
        (entries) => {
          inst.visible = entries[0]?.isIntersecting ?? false;
        },
        { rootMargin: "480px 0px" },
      );
      obs.observe(hostRef.current);
    }

    return () => {
      obs?.disconnect();
      activeInstances.delete(inst);
      detachSharedTickerIfIdle();
    };
  }, [local, pinned]);

  const layerRefs = [farRef, midRef, nearRef] as const;

  const layersMarkup = (
    <>
      <div
        ref={waveRef}
        className="bg-parallax-layer"
        style={{
          top: 0,
          left: 0,
          right: -WAVE_W,
          bottom: -WAVE_H,
          backgroundImage: tiles.waves,
          backgroundSize: `${WAVE_W}px ${WAVE_H}px`,
        }}
      />
      {DEPTH_LAYERS.map((spec, idx) => (
        <div
          key={spec.tier}
          ref={layerRefs[idx]}
          className="bg-parallax-layer"
          style={{
            top: -24,
            left: -40,
            right: -40,
            bottom: -(SHAPE_H + 24),
            backgroundImage: tiles[spec.tier],
            backgroundSize: `${SHAPE_W}px ${SHAPE_H}px`,
          }}
        />
      ))}
    </>
  );

  if (local) {
    return (
      <div
        ref={hostRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden z-0 rounded-[inherit] ${className}`}
        style={{ contain: "strict" }}
      >
        {layersMarkup}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      id="bg-field"
      aria-hidden="true"
      className={`bg-field overflow-hidden ${className}`}
      style={{ contain: "strict" }}
    >
      {layersMarkup}
    </div>
  );
}
