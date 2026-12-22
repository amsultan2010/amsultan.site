import { useEffect, useMemo, useRef } from "react";
import { scrollState } from "@/lib/motion";
import { hasActiveSmoothScroll } from "@/lib/smoothScroll";

type Theme = "light" | "dark";
type DepthTier = "far" | "mid" | "near";
type ShapeKind = "ring" | "square" | "rect" | "triangle" | "line" | "pill" | "dot" | "cross";

interface SpriteSlot {
  kind: ShapeKind;
  tier: DepthTier;
  xNorm: number;
  yBaseNorm: number;
  size: number;
  rad: number;
  speed: number;
  alpha: number;
  primary: boolean;
}

const SPRITE_SIZE = 128;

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

const spriteCanvasCache = new Map<string, HTMLCanvasElement>();

/**
 * Pre-renders each tiny 128x128 crisp 3D double-rim outline shape ONCE onto a small
 * offscreen canvas (~64 KB each). Drawn via GPU-accelerated 2D drawImage onto ONE single
 * canvas per visible BgField -> ZERO DOM mutations, ZERO UpdateLayoutTree, ZERO Layerize,
 * ZERO RasterTask on scroll, and ~5 MB VRAM (vs 330 MB tiled layers)!
 */
function getShapeSprite(theme: Theme, kind: ShapeKind, primary: boolean): HTMLCanvasElement {
  const key = `${theme}:${kind}:${primary ? 1 : 0}`;
  const cached = spriteCanvasCache.get(key);
  if (cached) return cached;

  const isDark = theme === "dark";
  const stroke = isDark ? (primary ? "#efece4" : "#c9c4b8") : primary ? "#0f0f0e" : "#444340";
  const fill = isDark ? "#0a0a0c" : "#efece4";
  const shadowStroke = isDark ? "rgba(239,236,228,0.52)" : "rgba(44,43,40,0.52)";

  const c = document.createElement("canvas");
  c.width = SPRITE_SIZE;
  c.height = SPRITE_SIZE;
  const ctx = c.getContext("2d");

  if (ctx) {
    ctx.translate(SPRITE_SIZE / 2, SPRITE_SIZE / 2);
    const size = 68;
    const off = 6.5;
    const midOff = off * 0.52;
    const sw = 2.6;

    if (kind === "ring" || kind === "dot") {
      const r = kind === "dot" ? 18 : 34;
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.arc(off, off, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = fill;
      ctx.strokeStyle = shadowStroke;
      ctx.lineWidth = sw * 0.75;
      ctx.beginPath();
      ctx.arc(midOff, midOff, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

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
        ctx.lineWidth = sw * 0.75;
        ctx.stroke();
      }
    } else if (kind === "square") {
      const half = size * 0.44;
      const rad = 10;
      ctx.fillStyle = stroke;
      drawRoundedRect(ctx, -half + off, -half + off, half * 2, half * 2, rad);
      ctx.fill();

      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = sw;
      drawRoundedRect(ctx, -half, -half, half * 2, half * 2, rad);
      ctx.fill();
      ctx.stroke();
    } else if (kind === "rect") {
      const rw = 88;
      const rh = 42;
      const rad = 8;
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
      const r = 38;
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
      const pw = 90;
      const ph = 28;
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
      const arm = 30;
      const o = off * 0.72;
      ctx.lineCap = "round";
      ctx.lineWidth = sw + 1.2;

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
      const half = 42;
      const o = off * 0.72;
      ctx.lineCap = "round";
      ctx.lineWidth = 3.4;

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
  }

  spriteCanvasCache.set(key, c);
  return c;
}

function buildSpriteSlots(theme: Theme): SpriteSlot[] {
  const isDark = theme === "dark";
  const rand = mulberry32(isDark ? 20261208 : 20261129);
  const kinds: readonly ShapeKind[] = ["ring", "pill", "triangle", "square", "cross", "rect", "line", "dot"];

  const specs: { tier: DepthTier; count: number; speed: number; minSz: number; maxSz: number; aMin: number; aMax: number }[] = [
    { tier: "far", count: 5, speed: 0.22, minSz: 44, maxSz: 64, aMin: isDark ? 0.36 : 0.24, aMax: isDark ? 0.5 : 0.36 },
    { tier: "mid", count: 5, speed: 0.48, minSz: 68, maxSz: 94, aMin: isDark ? 0.54 : 0.42, aMax: isDark ? 0.72 : 0.58 },
    { tier: "near", count: 3, speed: 0.84, minSz: 96, maxSz: 122, aMin: isDark ? 0.74 : 0.6, aMax: isDark ? 0.9 : 0.78 },
  ];

  const slots: SpriteSlot[] = [];
  let seq = 0;

  for (const s of specs) {
    for (let i = 0; i < s.count; i++) {
      slots.push({
        kind: kinds[(seq * 3 + (isDark ? 2 : 0)) % kinds.length],
        tier: s.tier,
        xNorm: (i + 0.16 + rand() * 0.68) / s.count,
        yBaseNorm: (i * 0.618 + rand() * 0.32) % 1,
        size: Math.round(s.minSz + rand() * (s.maxSz - s.minSz)),
        rad: (((rand() - 0.5) * 56) * Math.PI) / 180,
        speed: s.speed,
        alpha: Number((s.aMin + rand() * (s.aMax - s.aMin)).toFixed(2)),
        primary: s.tier === "near" ? true : rand() > 0.38,
      });
      seq += 1;
    }
  }
  return slots;
}

interface BgInstance {
  theme: Theme;
  visible: boolean;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  slots: SpriteSlot[];
  sprites: HTMLCanvasElement[];
  w: number;
  h: number;
  dpr: number;
}

const activeInstances = new Set<BgInstance>();
let rafId = 0;
let listenersBound = false;
let reducedMotion = false;
let lastY = Number.NaN;

function wrapRange(val: number, min: number, span: number) {
  return ((((val - min) % span) + span) % span) + min;
}

function sizeCanvas(inst: BgInstance) {
  if (!inst.visible) {
    // Release GPU backing texture completely while offscreen -> 0 MB VRAM!
    if (inst.canvas.width !== 0 || inst.canvas.height !== 0) {
      inst.canvas.width = 0;
      inst.canvas.height = 0;
      inst.w = 0;
      inst.h = 0;
    }
    return;
  }

  const cw = window.innerWidth || 1440;
  const ch = window.innerHeight || 900;
  // Cap DPR at 1.25 for background graphics: indistinguishable sharpness, 2.5x lower GPU fill-rate & VRAM!
  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  const pw = Math.round(cw * dpr);
  const ph = Math.round(ch * dpr);
  if (inst.canvas.width !== pw || inst.canvas.height !== ph) {
    inst.canvas.width = pw;
    inst.canvas.height = ph;
    inst.w = cw;
    inst.h = ch;
    inst.dpr = dpr;
  }
}

function drawInstance(inst: BgInstance, scrollY: number) {
  if (!inst.visible || !inst.ctx || inst.w === 0 || inst.h === 0) return;
  const ctx = inst.ctx;
  const { w, h, dpr, slots, sprites } = inst;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const pad = 130;
  const span = h + pad * 2;

  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    const x = s.xNorm * w;
    const y = wrapRange(s.yBaseNorm * h - scrollY * s.speed, -pad, span);
    const half = s.size * 0.5;

    ctx.save();
    ctx.globalAlpha = s.alpha;
    ctx.translate(x, y);
    ctx.rotate(s.rad);
    ctx.drawImage(sprites[i], -half, -half, s.size, s.size);
    ctx.restore();
  }
}

/**
 * Called synchronously inside Lenis's frame so all visible BgField canvases stay
 * 100% phase-locked with page scroll — ZERO DOM mutations, ZERO Layerize, ZERO RasterTasks!
 */
export function paintBgFieldsSync(scrollY: number) {
  if (reducedMotion || document.hidden || activeInstances.size === 0) return;
  if (scrollY === lastY) return;
  lastY = scrollY;
  for (const inst of activeInstances) {
    drawInstance(inst, scrollY);
  }
}

function flushFrame() {
  rafId = 0;
  if (document.hidden || activeInstances.size === 0) return;
  const y = window.scrollY || 0;
  scrollState.velocity = Number.isNaN(lastY) ? 0 : y - lastY;
  scrollState.y = y;
  paintBgFieldsSync(y);
}

function onWindowScroll() {
  if (reducedMotion || rafId || hasActiveSmoothScroll()) return;
  rafId = requestAnimationFrame(flushFrame);
}

function onWindowResize() {
  lastY = Number.NaN;
  const y = window.scrollY || 0;
  for (const inst of activeInstances) {
    sizeCanvas(inst);
    drawInstance(inst, reducedMotion ? 0 : y);
  }
}

function bindListeners() {
  if (listenersBound) return;
  listenersBound = true;
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.addEventListener("scroll", onWindowScroll, { passive: true });
  window.addEventListener("resize", onWindowResize, { passive: true });
}

function unbindListenersIfIdle() {
  if (activeInstances.size > 0) return;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  if (!listenersBound) return;
  listenersBound = false;
  window.removeEventListener("scroll", onWindowScroll);
  window.removeEventListener("resize", onWindowResize);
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slots = useMemo(() => buildSpriteSlots(theme), [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const sprites = slots.map((s) => getShapeSprite(theme, s.kind, s.primary));

    const inst: BgInstance = {
      theme,
      visible: !local,
      canvas,
      ctx: canvas.getContext("2d", { alpha: true, desynchronized: true }),
      slots,
      sprites,
      w: 0,
      h: 0,
      dpr: 1,
    };

    activeInstances.add(inst);
    bindListeners();
    sizeCanvas(inst);
    if (inst.visible) {
      drawInstance(inst, reducedMotion ? 0 : window.scrollY || 0);
    }

    let obs: IntersectionObserver | null = null;
    if (local && hostRef.current) {
      obs = new IntersectionObserver(
        (entries) => {
          const nextVis = entries[0]?.isIntersecting ?? false;
          if (nextVis !== inst.visible) {
            inst.visible = nextVis;
            sizeCanvas(inst);
            if (nextVis) {
              drawInstance(inst, reducedMotion ? 0 : window.scrollY || 0);
            }
          }
        },
        { rootMargin: "120px 0px" },
      );
      obs.observe(hostRef.current);
    }

    return () => {
      obs?.disconnect();
      inst.visible = false;
      sizeCanvas(inst);
      activeInstances.delete(inst);
      unbindListenersIfIdle();
    };
  }, [theme, local, pinned, slots]);

  const waveStroke1 = theme === "dark" ? "rgba(239,236,228,0.22)" : "rgba(15,15,14,0.13)";
  const waveStroke2 = theme === "dark" ? "rgba(239,236,228,0.13)" : "rgba(68,67,64,0.09)";

  const stage = (
    <div className="relative size-full overflow-clip" style={{ contain: "strict" }}>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <g fill="none" strokeLinecap="round">
          <path d="M0,140 Q360,84 720,140 T1440,140" stroke={waveStroke1} strokeWidth="1.25" />
          <path d="M0,370 Q360,426 720,370 T1440,370" stroke={waveStroke2} strokeWidth="1.1" />
          <path d="M0,600 Q360,544 720,600 T1440,600" stroke={waveStroke1} strokeWidth="1.2" />
          <path d="M0,820 Q360,876 720,820 T1440,820" stroke={waveStroke2} strokeWidth="1.1" />
        </g>
      </svg>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="bg-field-canvas pointer-events-none absolute inset-0 size-full block"
      />
    </div>
  );

  if (local) {
    return (
      <div
        ref={hostRef}
        data-bg-field={theme}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-clip z-0 rounded-[inherit] ${className}`}
      >
        {pinned ? stage : <div className="sticky top-0 h-[100lvh] w-full">{stage}</div>}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      id="bg-field"
      data-bg-field={theme}
      aria-hidden="true"
      className={`bg-field overflow-clip ${className}`}
      style={{ contain: "strict" }}
    >
      {stage}
    </div>
  );
}
