import { useEffect, useRef } from "react";
import { gsap, scrollState } from "@/lib/motion";

interface FgShapeDef {
  id: string;
  kind: "ring" | "square" | "triangle" | "pill" | "cross" | "diamond";
  /** Horizontal anchor in viewport percentage — strictly in outer desktop gutters */
  side: "left" | "right";
  edgePx: number;
  /** Initial world Y position inside repeating vertical cycle */
  yWorld: number;
  /** Foreground scroll multiplier (> 1.0 so shapes glide FASTER than page content) */
  speed: number;
  size: number;
  baseRotate: number;
  spinPerScroll: number;
}

const CYCLE_H = 2600;

const FG_SHAPES: readonly FgShapeDef[] = [
  { id: "fg-ring-1", kind: "ring", side: "right", edgePx: 26, yWorld: 190, speed: 1.32, size: 68, baseRotate: -12, spinPerScroll: 0.045 },
  { id: "fg-tri-1", kind: "triangle", side: "left", edgePx: 22, yWorld: 540, speed: 1.42, size: 62, baseRotate: 16, spinPerScroll: -0.06 },
  { id: "fg-sq-1", kind: "square", side: "right", edgePx: 30, yWorld: 980, speed: 1.28, size: 54, baseRotate: 22, spinPerScroll: 0.055 },
  { id: "fg-pill-1", kind: "pill", side: "left", edgePx: 18, yWorld: 1380, speed: 1.38, size: 84, baseRotate: -26, spinPerScroll: -0.04 },
  { id: "fg-cross-1", kind: "cross", side: "right", edgePx: 24, yWorld: 1820, speed: 1.36, size: 52, baseRotate: 14, spinPerScroll: 0.07 },
  { id: "fg-dia-1", kind: "diamond", side: "left", edgePx: 28, yWorld: 2260, speed: 1.3, size: 58, baseRotate: 8, spinPerScroll: -0.05 },
] as const;

function renderShapeSvg(shape: FgShapeDef) {
  const s = shape.size;
  const pad = 12;
  const vb = s + pad * 2;
  const c = vb / 2;
  const off = 5.5;
  const fill = "var(--fg-shape-fill, #efece4)";
  const stroke = "var(--fg-shape-stroke, #0f0f0e)";

  if (shape.kind === "ring") {
    const r = s * 0.44;
    return (
      <svg width={vb} height={vb} viewBox={`0 0 ${vb} ${vb}`} aria-hidden="true">
        <circle cx={c + off} cy={c + off} r={r} fill={stroke} />
        <circle cx={c} cy={c} r={r} fill={fill} stroke={stroke} strokeWidth="2.2" />
        <circle cx={c} cy={c} r={r * 0.44} fill="none" stroke={stroke} strokeWidth="1.6" strokeDasharray="4 4" />
      </svg>
    );
  }
  if (shape.kind === "square") {
    const half = s * 0.44;
    return (
      <svg width={vb} height={vb} viewBox={`0 0 ${vb} ${vb}`} aria-hidden="true">
        <rect x={c - half + off} y={c - half + off} width={half * 2} height={half * 2} rx="6" fill={stroke} />
        <rect x={c - half} y={c - half} width={half * 2} height={half * 2} rx="6" fill={fill} stroke={stroke} strokeWidth="2.2" />
      </svg>
    );
  }
  if (shape.kind === "triangle") {
    const r = s * 0.48;
    const pts = (dx: number, dy: number) =>
      `${c + dx},${c + dy - r} ${c + dx + r * 0.88},${c + dy + r * 0.68} ${c + dx - r * 0.88},${c + dy + r * 0.68}`;
    return (
      <svg width={vb} height={vb} viewBox={`0 0 ${vb} ${vb}`} aria-hidden="true">
        <polygon points={pts(off, off)} fill={stroke} />
        <polygon points={pts(0, 0)} fill={fill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (shape.kind === "pill") {
    const w = s * 0.92;
    const h = s * 0.34;
    return (
      <svg width={vb} height={vb} viewBox={`0 0 ${vb} ${vb}`} aria-hidden="true">
        <rect x={c - w / 2 + off} y={c - h / 2 + off} width={w} height={h} rx={h / 2} fill={stroke} />
        <rect x={c - w / 2} y={c - h / 2} width={w} height={h} rx={h / 2} fill={fill} stroke={stroke} strokeWidth="2.2" />
      </svg>
    );
  }
  if (shape.kind === "cross") {
    const arm = s * 0.42;
    return (
      <svg width={vb} height={vb} viewBox={`0 0 ${vb} ${vb}`} aria-hidden="true">
        <path
          d={`M${c - arm + off * 0.7},${c + off * 0.7} L${c + arm + off * 0.7},${c + off * 0.7} M${c + off * 0.7},${c - arm + off * 0.7} L${c + off * 0.7},${c + arm + off * 0.7}`}
          stroke="rgba(68,67,64,0.45)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d={`M${c - arm},${c} L${c + arm},${c} M${c},${c - arm} L${c},${c + arm}`}
          stroke={stroke}
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  // diamond
  const r = s * 0.48;
  const dPts = (dx: number, dy: number) =>
    `${c + dx},${c + dy - r} ${c + dx + r * 0.78},${c + dy} ${c + dx},${c + dy + r} ${c + dx - r * 0.78},${c + dy}`;
  return (
    <svg width={vb} height={vb} viewBox={`0 0 ${vb} ${vb}`} aria-hidden="true">
      <polygon points={dPts(off, off)} fill={stroke} />
      <polygon points={dPts(0, 0)} fill={fill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Foreground depth plane (1.28x–1.42x scroll speed) placed strictly in wide desktop
 * outer gutters (xl+). Shapes glide faster than page content, rotate with scroll,
 * and physically deflect with spring physics when the cursor approaches.
 * Auto-inverts ink/fill over Obsidian dark chapters via `mix-blend` or theme state.
 */
export function ForegroundShapes() {
  const hostRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wideDesktop = window.matchMedia("(min-width: 1280px) and (hover: hover) and (pointer: fine)");
    if (reduced || !wideDesktop.matches) return;

    const wrapY = gsap.utils.wrap(-160, CYCLE_H - 160);
    const clampVel = gsap.utils.clamp(-14, 14);

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let pointerX = -9999;
    let pointerY = -9999;
    let lastScrollY = scrollState.y;
    let smoothVel = 0;

    // Per-shape spring state for magnetic cursor repulsion
    const state = FG_SHAPES.map(() => ({
      rx: 0,
      ry: 0,
      vx: 0,
      vy: 0,
      rotBoost: 0,
      vRot: 0,
      shown: false,
    }));

    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
    };
    const onMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };
    const onLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    const tick = (_time: number, deltaTime: number) => {
      if (document.hidden) return;
      const dt = Math.min(0.033, deltaTime / 1000);
      const scrollY = scrollState.y;
      const scrollDelta = scrollY - lastScrollY;
      lastScrollY = scrollY;
      smoothVel += (clampVel(scrollDelta * 0.25) - smoothVel) * Math.min(1, dt * 9);

      for (let i = 0; i < FG_SHAPES.length; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const spec = FG_SHAPES[i];
        const st = state[i];

        const baseY = wrapY(spec.yWorld - scrollY * spec.speed);
        const visible = baseY > -150 && baseY < vh + 150;
        if (!visible) {
          if (st.shown) {
            st.shown = false;
            el.style.visibility = "hidden";
          }
          continue;
        }
        if (!st.shown) {
          st.shown = true;
          el.style.visibility = "visible";
        }

        const baseX = spec.side === "left" ? spec.edgePx + spec.size * 0.5 : vw - spec.edgePx - spec.size * 0.5;
        const dx = baseX + st.rx - pointerX;
        const dy = baseY + st.ry - pointerY;
        const dist = Math.hypot(dx, dy);

        let targetRx = 0;
        let targetRy = 0;
        let targetRot = 0;
        const radius = 210;
        if (dist < radius && dist > 1) {
          const force = (1 - dist / radius) ** 2;
          targetRx = (dx / dist) * force * 64;
          targetRy = (dy / dist) * force * 64;
          targetRot = (dx > 0 ? 1 : -1) * force * 28;
        }

        // Critically underdamped spring integration for tactile deflection
        const k = 150;
        const damp = 14;
        st.vx += ((targetRx - st.rx) * k - st.vx * damp) * dt;
        st.vy += ((targetRy - st.ry) * k - st.vy * damp) * dt;
        st.vRot += ((targetRot - st.rotBoost) * k - st.vRot * damp) * dt;
        st.rx += st.vx * dt;
        st.ry += st.vy * dt;
        st.rotBoost += st.vRot * dt;

        const rot = spec.baseRotate + scrollY * spec.spinPerScroll + st.rotBoost + smoothVel * 0.9;
        const tx = st.rx;
        const ty = baseY + st.ry;

        el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      }
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="hidden xl:block pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      {FG_SHAPES.map((shape, idx) => (
        <div
          key={shape.id}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          className="absolute top-0 will-change-transform"
          style={{
            [shape.side]: `${shape.edgePx}px`,
            visibility: "hidden",
            opacity: 0.92,
          }}
        >
          {renderShapeSvg(shape)}
        </div>
      ))}
    </div>
  );
}
