import { useEffect, useMemo, useRef } from "react";
import { scrollState } from "@/lib/motion";
import { hasActiveSmoothScroll } from "@/lib/smoothScroll";

type Theme = "light" | "dark";
type DepthTier = "far" | "mid" | "near";
type ShapeKind = "ring" | "square" | "rect" | "triangle" | "line" | "pill" | "dot" | "cross";

interface SpriteSlot {
  id: string;
  kind: ShapeKind;
  tier: DepthTier;
  xPct: number;
  yBasePct: number;
  width: number;
  height: number;
  deg: number;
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

const spriteUrlCache = new Map<string, string>();

/**
 * Renders each tiny 128x128 3D double-rim outline sprite ONCE per (theme, kind, primary).
 * Total decoded RAM for ALL shapes across both light & dark themes: < 1.8 MB (vs 330+ MB giant layers).
 */
function getShapeSpriteUrl(theme: Theme, kind: ShapeKind, primary: boolean): string {
  const key = `${theme}:${kind}:${primary ? 1 : 0}`;
  const cached = spriteUrlCache.get(key);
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

  const url = c.toDataURL("image/png");
  c.width = 0;
  c.height = 0;
  spriteUrlCache.set(key, url);
  return url;
}

function buildSpriteSlots(theme: Theme): SpriteSlot[] {
  const isDark = theme === "dark";
  const rand = mulberry32(isDark ? 20261208 : 20261129);
  const kinds: readonly ShapeKind[] = ["ring", "pill", "triangle", "square", "cross", "rect", "line", "dot"];

  // 13 evenly scattered shapes across 3 parallax speed tiers (far 0.22x, mid 0.48x, near 0.84x)
  const specs: { tier: DepthTier; count: number; speed: number; minSz: number; maxSz: number; aMin: number; aMax: number }[] = [
    { tier: "far", count: 5, speed: 0.22, minSz: 44, maxSz: 64, aMin: isDark ? 0.36 : 0.24, aMax: isDark ? 0.5 : 0.36 },
    { tier: "mid", count: 5, speed: 0.48, minSz: 68, maxSz: 94, aMin: isDark ? 0.54 : 0.42, aMax: isDark ? 0.72 : 0.58 },
    { tier: "near", count: 3, speed: 0.84, minSz: 96, maxSz: 122, aMin: isDark ? 0.74 : 0.6, aMax: isDark ? 0.9 : 0.78 },
  ];

  const slots: SpriteSlot[] = [];
  let seq = 0;

  for (const s of specs) {
    for (let i = 0; i < s.count; i++) {
      const xPct = ((i + 0.16 + rand() * 0.68) / s.count) * 100;
      const yBasePct = ((i * 0.618 + rand() * 0.32) % 1) * 100;
      const sz = Math.round(s.minSz + rand() * (s.maxSz - s.minSz));
      slots.push({
        id: `${s.tier}-${i}`,
        kind: kinds[(seq * 3 + (isDark ? 2 : 0)) % kinds.length],
        tier: s.tier,
        xPct,
        yBasePct,
        width: sz,
        height: sz,
        deg: Math.round((rand() - 0.5) * 56),
        speed: s.speed,
        alpha: Number((s.aMin + rand() * (s.aMax - s.aMin)).toFixed(2)),
        primary: s.tier === "near" ? true : rand() > 0.38,
      });
      seq += 1;
    }
  }
  return slots;
}

// ---------------------------------------------------------------------------
// Single shared ultra-lightweight rAF scroll coordinator across the whole app.
// Moves ONLY the 13 tiny 64-122px sprites of currently visible BgFields.
// Zero full-viewport GPU textures, zero idle wakeups, zero layout reads on scroll!
// ---------------------------------------------------------------------------
interface BgInstance {
  visible: boolean;
  slots: SpriteSlot[];
  els: (HTMLImageElement | null)[];
  waveEl: SVGSVGElement | null;
}

const activeInstances = new Set<BgInstance>();
let rafId = 0;
let listenersBound = false;
let reducedMotion = false;
let cachedVh = typeof window !== "undefined" ? window.innerHeight || 900 : 900;
let lastY = Number.NaN;

function wrapRange(val: number, min: number, span: number) {
  return ((((val - min) % span) + span) % span) + min;
}

function paintInstance(inst: BgInstance, scrollY: number) {
  if (!inst.visible) return;
  const pad = 140;
  const span = cachedVh + pad * 2;

  for (let i = 0; i < inst.slots.length; i++) {
    const el = inst.els[i];
    if (!el) continue;
    const s = inst.slots[i];
    const baseY = (s.yBasePct / 100) * cachedVh;
    // Snap to half-CSS-px (exact physical Retina pixel) to prevent subpixel smearing/ghosting
    const y = Math.round(wrapRange(baseY - scrollY * s.speed, -pad, span) * 2) / 2;
    el.style.transform = `translate3d(-50%, ${y}px, 0) rotate(${s.deg}deg)`;
  }

  if (inst.waveEl) {
    const wy = Math.round(wrapRange(-scrollY * 0.14, -220, 440) * 2) / 2;
    inst.waveEl.style.transform = `translate3d(0, ${wy}px, 0)`;
  }
}

/**
 * Called synchronously inside Lenis's scroll tick so background parallax layers
 * stay 100% phase-locked to the exact same 120Hz frame as page scroll (zero 1-frame ghosting!).
 */
export function paintBgFieldsSync(scrollY: number) {
  if (reducedMotion || document.hidden || activeInstances.size === 0) return;
  if (scrollY === lastY) return;
  lastY = scrollY;
  for (const inst of activeInstances) {
    paintInstance(inst, scrollY);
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
  // When Lenis smooth scroll is active, it already calls paintBgFieldsSync()
  // synchronously on the exact same frame — never schedule a delayed fallback frame!
  if (reducedMotion || rafId || hasActiveSmoothScroll()) return;
  rafId = requestAnimationFrame(flushFrame);
}

function onWindowResize() {
  cachedVh = window.innerHeight || 900;
  lastY = Number.NaN;
  if (!rafId) rafId = requestAnimationFrame(flushFrame);
}

function bindListeners() {
  if (listenersBound) return;
  listenersBound = true;
  cachedVh = window.innerHeight || 900;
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

export function wakeBgFields() {
  if (!reducedMotion && !rafId) {
    rafId = requestAnimationFrame(flushFrame);
  }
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
  const stageRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<SVGSVGElement>(null);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);

  const slots = useMemo(() => buildSpriteSlots(theme), [theme]);

  useEffect(() => {
    // Hydrate tiny cached 128x128 sprite URLs on client mount
    for (let i = 0; i < slots.length; i++) {
      const img = imgRefs.current[i];
      if (!img) continue;
      const s = slots[i];
      img.src = getShapeSpriteUrl(theme, s.kind, s.primary);
    }

    const inst: BgInstance = {
      visible: !local,
      slots,
      els: imgRefs.current,
      waveEl: waveRef.current,
    };

    const setVisibility = (vis: boolean) => {
      if (stageRef.current) {
        // Use visibility (never display:none) so entering dark chapters causes 0 layout recalcs!
        stageRef.current.style.visibility = vis ? "visible" : "hidden";
      }
    };

    activeInstances.add(inst);
    bindListeners();
    setVisibility(inst.visible);
    if (inst.visible) {
      paintInstance(inst, reducedMotion ? 0 : window.scrollY || 0);
    }

    let obs: IntersectionObserver | null = null;
    if (local && hostRef.current) {
      obs = new IntersectionObserver(
        (entries) => {
          const nextVis = entries[0]?.isIntersecting ?? false;
          if (nextVis !== inst.visible) {
            inst.visible = nextVis;
            setVisibility(nextVis);
            if (nextVis) {
              paintInstance(inst, reducedMotion ? 0 : window.scrollY || 0);
            }
          }
        },
        { rootMargin: "160px 0px" },
      );
      obs.observe(hostRef.current);
    }

    return () => {
      obs?.disconnect();
      activeInstances.delete(inst);
      unbindListenersIfIdle();
    };
  }, [theme, local, pinned, slots]);

  const waveStroke1 = theme === "dark" ? "rgba(239,236,228,0.22)" : "rgba(15,15,14,0.13)";
  const waveStroke2 = theme === "dark" ? "rgba(239,236,228,0.13)" : "rgba(68,67,64,0.09)";

  const stage = (
    <div ref={stageRef} className="relative size-full overflow-clip" style={{ contain: "strict" }}>
      {/* Crisp vector wave ribbons (zero giant raster VRAM texture) */}
      <svg
        ref={waveRef}
        aria-hidden="true"
        viewBox="0 0 1440 1320"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -top-[220px] left-0 w-full h-[calc(100%+440px)]"
      >
        <g fill="none" strokeLinecap="round">
          <path d="M0,120 Q360,60 720,120 T1440,120" stroke={waveStroke1} strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
          <path d="M0,340 Q360,400 720,340 T1440,340" stroke={waveStroke2} strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
          <path d="M0,560 Q360,500 720,560 T1440,560" stroke={waveStroke1} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <path d="M0,780 Q360,840 720,780 T1440,780" stroke={waveStroke2} strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
          <path d="M0,1000 Q360,940 720,1000 T1440,1000" stroke={waveStroke1} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <path d="M0,1220 Q360,1280 720,1220 T1440,1220" stroke={waveStroke2} strokeWidth="1.05" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>

      {/* 13 tiny 128px 3D outline sprites across 3 depth parallax speeds (< 2.2 MB total Retina VRAM!) */}
      {slots.map((s, idx) => (
        <img
          key={s.id}
          ref={(el) => {
            imgRefs.current[idx] = el;
          }}
          alt=""
          aria-hidden="true"
          width={s.width}
          height={s.height}
          decoding="async"
          style={{
            left: `${s.xPct.toFixed(1)}%`,
            top: 0,
            width: s.width,
            height: s.height,
            opacity: s.alpha,
            transform: `translate3d(-50%, ${Math.round((s.yBasePct / 100) * 900)}px, 0) rotate(${s.deg}deg)`,
          }}
          className="bg-field-sprite pointer-events-none absolute select-none"
        />
      ))}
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
