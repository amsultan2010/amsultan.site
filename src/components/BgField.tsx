import { useEffect, useMemo, useRef, useState } from "react";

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

/**
 * Generates a seamlessly tileable vector SVG data-URI of parallel monochrome sine waves
 * (exact 1-wavelength period = 720px wide, 390px tall = 3 wave tiers).
 */
function buildWaveTileUri(isDark: boolean): string {
  const W = 720;
  const H = 390;
  const spacing = 130;
  const amp = 28;
  const strokes = isDark
    ? [
        { color: "rgba(239,236,228,0.17)", width: 1.35 },
        { color: "rgba(239,236,228,0.12)", width: 1.15 },
        { color: "rgba(239,236,228,0.08)", width: 1.0 },
      ]
    : [
        { color: "rgba(15,15,14,0.16)", width: 1.35 },
        { color: "rgba(68,67,64,0.12)", width: 1.15 },
        { color: "rgba(90,88,83,0.09)", width: 1.0 },
      ];

  const paths = strokes.map((st, i) => {
    const yBase = i * spacing + 65;
    const xOff = i * 64;
    let d = "";
    const steps = 24;
    for (let s = 0; s <= steps; s++) {
      const x = (s / steps) * W;
      const theta = ((x + xOff) / W) * Math.PI * 2;
      const y = yBase + Math.sin(theta) * amp;
      d += `${s === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    }
    return `<path d='${d}' fill='none' stroke='${st.color}' stroke-width='${st.width}' stroke-linecap='round' stroke-linejoin='round'/>`;
  });

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'>${paths.join("")}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/**
 * Generates a crisp, evenly scattered 6-column vector SVG tile of monochrome geometric
 * shapes with hard offset shadows — zero 2D canvas redraws, zero GPU texture uploads,
 * native Retina vector sharpness across corners, top, center, and sides.
 */
function buildShapeTileUri(isDark: boolean): string {
  const W = 1440;
  const H = 960;
  const cols = 6;
  const rows = 4;
  const rand = mulberry32(isDark ? 20261208 : 20261129);
  const types = ["ring", "square", "rect", "triangle", "line", "pill", "dot"] as const;
  const fill = isDark ? "#0a0a0c" : "#efece4";
  const off = 3.5;

  const nodes: string[] = [];
  for (let idx = 0; idx < cols * rows; idx++) {
    const type = types[idx % types.length];
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = ((col + 0.14 + rand() * 0.72) / cols) * W;
    const y = ((row + 0.14 + rand() * 0.72) / rows) * H;
    const depth = [0.22, 0.42, 0.68][idx % 3];
    const deg = ((rand() - 0.5) * 52).toFixed(1);
    const darkStroke = rand() > 0.4;
    const stroke = isDark
      ? darkStroke
        ? "#efece4"
        : "#b7b2a6"
      : darkStroke
        ? "#0f0f0e"
        : "#444340";
    const alpha = (isDark ? 0.24 + depth * 0.2 : 0.26 + depth * 0.22).toFixed(2);
    const size =
      type === "dot"
        ? 11 + rand() * 7
        : type === "line"
          ? 44 + rand() * 44
          : type === "pill"
            ? 46 + rand() * 38
            : type === "rect"
              ? 36 + rand() * 42
              : type === "triangle"
                ? 28 + rand() * 32
                : 28 + rand() * 44;

    let inner = "";
    if (type === "ring" || type === "dot") {
      const r = (size * 0.5).toFixed(1);
      inner = `<circle cx='${off}' cy='${off}' r='${r}' fill='${stroke}'/><circle cx='0' cy='0' r='${r}' fill='${fill}' stroke='${stroke}' stroke-width='1.65'/>`;
    } else if (type === "square") {
      const h = (-size * 0.5).toFixed(1);
      const s = size.toFixed(1);
      const ho = (-size * 0.5 + off).toFixed(1);
      inner = `<rect x='${ho}' y='${ho}' width='${s}' height='${s}' fill='${stroke}'/><rect x='${h}' y='${h}' width='${s}' height='${s}' fill='${fill}' stroke='${stroke}' stroke-width='1.65'/>`;
    } else if (type === "rect") {
      const rw = size * 1.45;
      const rh = size * 0.65;
      inner = `<rect x='${(-rw / 2 + off).toFixed(1)}' y='${(-rh / 2 + off).toFixed(1)}' width='${rw.toFixed(1)}' height='${rh.toFixed(1)}' fill='${stroke}'/><rect x='${(-rw / 2).toFixed(1)}' y='${(-rh / 2).toFixed(1)}' width='${rw.toFixed(1)}' height='${rh.toFixed(1)}' fill='${fill}' stroke='${stroke}' stroke-width='1.65'/>`;
    } else if (type === "triangle") {
      const r = size * 0.58;
      const p1 = `${off.toFixed(1)},${(off - r).toFixed(1)} ${(off + r * 0.88).toFixed(1)},${(off + r * 0.68).toFixed(1)} ${(off - r * 0.88).toFixed(1)},${(off + r * 0.68).toFixed(1)}`;
      const p2 = `0,${(-r).toFixed(1)} ${(r * 0.88).toFixed(1)},${(r * 0.68).toFixed(1)} ${(-r * 0.88).toFixed(1)},${(r * 0.68).toFixed(1)}`;
      inner = `<polygon points='${p1}' fill='${stroke}'/><polygon points='${p2}' fill='${fill}' stroke='${stroke}' stroke-width='1.65'/>`;
    } else if (type === "pill") {
      const pw = size;
      const ph = Math.max(14, size * 0.28);
      const pr = (ph / 2).toFixed(1);
      inner = `<rect x='${(-pw / 2 + off).toFixed(1)}' y='${(-ph / 2 + off).toFixed(1)}' width='${pw.toFixed(1)}' height='${ph.toFixed(1)}' rx='${pr}' fill='${stroke}'/><rect x='${(-pw / 2).toFixed(1)}' y='${(-ph / 2).toFixed(1)}' width='${pw.toFixed(1)}' height='${ph.toFixed(1)}' rx='${pr}' fill='${fill}' stroke='${stroke}' stroke-width='1.65'/>`;
    } else if (type === "line") {
      const half = (size * 0.5).toFixed(1);
      const shadowStroke = isDark ? "rgba(239,236,228,0.35)" : "rgba(68,67,64,0.55)";
      inner = `<line x1='${(-size * 0.5 + off * 0.7).toFixed(1)}' y1='${(off * 0.7).toFixed(1)}' x2='${(size * 0.5 + off * 0.7).toFixed(1)}' y2='${(off * 0.7).toFixed(1)}' stroke='${shadowStroke}' stroke-width='3' stroke-linecap='round'/><line x1='-${half}' y1='0' x2='${half}' y2='0' stroke='${stroke}' stroke-width='3' stroke-linecap='round'/>`;
    }

    nodes.push(`<g transform='translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg})' opacity='${alpha}'>${inner}</g>`);
  }

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'>${nodes.join("")}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const LIGHT_WAVES = buildWaveTileUri(false);
const DARK_WAVES = buildWaveTileUri(true);
const LIGHT_SHAPES = buildShapeTileUri(false);
const DARK_SHAPES = buildShapeTileUri(true);

/**
 * Pure GPU-composited vector wave & scattered geometric shape backdrop.
 * Zero 2D canvas redraws, zero rAF loops, zero GPU texture uploads, native Retina crispness.
 */
export function BgField({
  theme = "light",
  local = false,
  className = "",
}: {
  theme?: "light" | "dark";
  local?: boolean;
  className?: string;
}) {
  const isDark = theme === "dark";
  const waveBg = useMemo(() => (isDark ? DARK_WAVES : LIGHT_WAVES), [isDark]);
  const shapeBg = useMemo(() => (isDark ? DARK_SHAPES : LIGHT_SHAPES), [isDark]);
  const hostRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(!local);

  useEffect(() => {
    if (!local || !hostRef.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setActive(entries[0]?.isIntersecting ?? false);
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(hostRef.current);
    return () => io.disconnect();
  }, [local]);

  if (local) {
    return (
      <div
        ref={hostRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${className}`}
        style={{ contain: "layout paint" }}
      >
        {active && (
          <div
            className="sticky top-0 w-full h-[100vh] overflow-hidden"
            style={{ contain: "strict" }}
          >
            <div
              className="bg-waves-layer"
              style={{ backgroundImage: waveBg }}
            />
            <div
              className="absolute inset-0"
              style={{ backgroundImage: shapeBg, backgroundSize: "1440px 960px", backgroundRepeat: "repeat" }}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      id="bg-field"
      aria-hidden="true"
      className={`bg-field overflow-hidden ${className}`}
      style={{ contain: "strict" }}
    >
      <div
        className="bg-waves-layer"
        style={{ backgroundImage: waveBg }}
      />
      <div
        className="absolute inset-0"
        style={{ backgroundImage: shapeBg, backgroundSize: "1440px 960px", backgroundRepeat: "repeat" }}
      />
    </div>
  );
}
