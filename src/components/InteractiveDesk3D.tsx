import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { DESK_OBJECTS } from "@/data/portfolio";

interface ObjPhys {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tiltX: number;
  tiltY: number;
  targetTiltX: number;
  targetTiltY: number;
  spinY: number;
  vSpinY: number;
  liftZ: number;
  targetLiftZ: number;
  scaleBoost: number;
  targetScaleBoost: number;
  dragging: boolean;
}

/**
 * Interactive 3D Floating Desk:
 * - 12 real transparent cutout objects (Gemini, Antigravity, Mausbot, MacBook, Aston Martin F1, Steam Deck, iPad, etc.)
 * - Individual per-object 3D spring mouse tilt + hover elevation + floating name pill right under the hovered item
 * - Drag any object with momentum throw & wall bounce, or click/Enter to 360-spin
 * - Auto-sleeping single rAF loop (0% idle CPU/GPU)
 */
export function InteractiveDesk3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [moved, setMoved] = useState(false);

  const physRef = useRef<ObjPhys[]>(
    DESK_OBJECTS.map(() => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      tiltX: 0,
      tiltY: 0,
      targetTiltX: 0,
      targetTiltY: 0,
      spinY: 0,
      vSpinY: 0,
      liftZ: 0,
      targetLiftZ: 0,
      scaleBoost: 1,
      targetScaleBoost: 1,
      dragging: false,
    })),
  );

  const dragMeta = useRef({
    idx: -1,
    pointerId: -1,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    movedDist: 0,
  });

  const rafRef = useRef(0);
  const lastFrameRef = useRef(0);

  const ensureLoop = useCallback(() => {
    if (rafRef.current) return;
    lastFrameRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      let active = false;
      const stageRect = stageRef.current?.getBoundingClientRect();
      const maxX = stageRect ? stageRect.width * 0.42 : 260;
      const maxY = stageRect ? stageRect.height * 0.4 : 180;
      const lerp = Math.min(1, dt * 13);

      const list = physRef.current;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const spec = DESK_OBJECTS[i];
        const el = itemRefs.current[i];
        if (!el) continue;

        if (!p.dragging) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const damp = Math.exp(-5.8 * dt);
          p.vx *= damp;
          p.vy *= damp;

          if (p.x > maxX) {
            p.x = maxX;
            p.vx = -Math.abs(p.vx) * 0.45;
          } else if (p.x < -maxX) {
            p.x = -maxX;
            p.vx = Math.abs(p.vx) * 0.45;
          }
          if (p.y > maxY) {
            p.y = maxY;
            p.vy = -Math.abs(p.vy) * 0.45;
          } else if (p.y < -maxY) {
            p.y = -maxY;
            p.vy = Math.abs(p.vy) * 0.45;
          }

          if (Math.abs(p.vx) < 1) p.vx = 0;
          if (Math.abs(p.vy) < 1) p.vy = 0;
        }

        // Individual 3D pointer tilt interpolation
        const dtx = p.targetTiltX - p.tiltX;
        const dty = p.targetTiltY - p.tiltY;
        if (Math.abs(dtx) > 0.04 || Math.abs(dty) > 0.04) {
          p.tiltX += dtx * lerp;
          p.tiltY += dty * lerp;
          active = true;
        } else {
          p.tiltX = p.targetTiltX;
          p.tiltY = p.targetTiltY;
        }

        // 360-degree click spin momentum
        if (Math.abs(p.vSpinY) > 0.2 || Math.abs(p.spinY) > 0.2) {
          p.spinY += p.vSpinY * dt;
          p.vSpinY *= Math.exp(-4.4 * dt);
          const nearest = Math.round(p.spinY / 360) * 360;
          p.vSpinY += (nearest - p.spinY) * 18 * dt;
          if (Math.abs(nearest - p.spinY) < 0.4 && Math.abs(p.vSpinY) < 1.5) {
            p.spinY = 0;
            p.vSpinY = 0;
          } else {
            active = true;
          }
        }

        // Lift Z & scale boost
        const dz = p.targetLiftZ - p.liftZ;
        if (Math.abs(dz) > 0.2) {
          p.liftZ += dz * lerp;
          active = true;
        } else {
          p.liftZ = p.targetLiftZ;
        }

        const ds = p.targetScaleBoost - p.scaleBoost;
        if (Math.abs(ds) > 0.002) {
          p.scaleBoost += ds * lerp;
          active = true;
        } else {
          p.scaleBoost = p.targetScaleBoost;
        }

        if (p.dragging || Math.abs(p.vx) > 0.5 || Math.abs(p.vy) > 0.5) {
          active = true;
        }

        const totalZ = spec.zDepth + p.liftZ;
        const totalScale = spec.scale * p.scaleBoost;
        const totalRotY = p.tiltY + p.spinY;
        el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, ${totalZ.toFixed(1)}px) perspective(900px) rotateX(${p.tiltX.toFixed(1)}deg) rotateY(${totalRotY.toFixed(1)}deg) rotateZ(${spec.rotate}deg) scale(${totalScale.toFixed(3)})`;
      }

      if (active) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    for (let i = 0; i < DESK_OBJECTS.length; i++) {
      const el = itemRefs.current[i];
      const spec = DESK_OBJECTS[i];
      if (el) {
        el.style.transform = `translate3d(0px, 0px, ${spec.zDepth}px) perspective(900px) rotateZ(${spec.rotate}deg) scale(${spec.scale})`;
      }
    }
    return () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, []);

  // Per-object individual 3D mouse tilt across the entire desk field
  const onStageMove = (e: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const list = physRef.current;
    for (let i = 0; i < list.length; i++) {
      const el = itemRefs.current[i];
      const p = list[i];
      if (!el || p.dragging) continue;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const radius = 260;

      if (dist < radius) {
        const proximity = 1 - dist / radius;
        const nx = Math.max(-1, Math.min(1, dx / (r.width * 0.65)));
        const ny = Math.max(-1, Math.min(1, dy / (r.height * 0.65)));
        const isDirect = dist < Math.max(r.width, r.height) * 0.62;
        const maxAngle = isDirect ? 26 : 14 * proximity;
        p.targetTiltX = -ny * maxAngle;
        p.targetTiltY = nx * maxAngle;
        p.targetLiftZ = isDirect ? 78 : 24 * proximity;
        p.targetScaleBoost = isDirect ? 1.14 : 1 + 0.04 * proximity;
      } else {
        p.targetTiltX = 0;
        p.targetTiltY = 0;
        p.targetLiftZ = 0;
        p.targetScaleBoost = 1;
      }
    }
    ensureLoop();
  };

  const onStageLeave = () => {
    setHoveredIdx(null);
    physRef.current.forEach((p) => {
      if (!p.dragging) {
        p.targetTiltX = 0;
        p.targetTiltY = 0;
        p.targetLiftZ = 0;
        p.targetScaleBoost = 1;
      }
    });
    ensureLoop();
  };

  const onObjDown = (idx: number, e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = physRef.current[idx];
    p.dragging = true;
    p.vx = 0;
    p.vy = 0;
    p.targetLiftZ = 105;
    p.targetScaleBoost = 1.18;
    dragMeta.current = {
      idx,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: p.x,
      origY: p.y,
      lastX: e.clientX,
      lastY: e.clientY,
      lastT: e.timeStamp,
      movedDist: 0,
    };
    setHoveredIdx(idx);
    ensureLoop();
  };

  const onObjMove = (idx: number, e: PointerEvent<HTMLButtonElement>) => {
    const dm = dragMeta.current;
    if (dm.idx !== idx || dm.pointerId !== e.pointerId) return;
    const p = physRef.current[idx];
    const dx = e.clientX - dm.startX;
    const dy = e.clientY - dm.startY;
    dm.movedDist = Math.hypot(dx, dy);

    const dt = Math.max(8, e.timeStamp - dm.lastT) / 1000;
    p.vx = Math.max(-950, Math.min(950, (e.clientX - dm.lastX) / dt));
    p.vy = Math.max(-950, Math.min(950, (e.clientY - dm.lastY) / dt));
    p.targetTiltY = Math.max(-24, Math.min(24, p.vx * 0.035));
    p.targetTiltX = Math.max(-24, Math.min(24, -p.vy * 0.035));
    dm.lastX = e.clientX;
    dm.lastY = e.clientY;
    dm.lastT = e.timeStamp;

    p.x = dm.origX + dx;
    p.y = dm.origY + dy;
    if (dm.movedDist > 6) setMoved(true);
    ensureLoop();
  };

  const onObjUp = (idx: number, e: PointerEvent<HTMLButtonElement>) => {
    const dm = dragMeta.current;
    if (dm.idx !== idx || dm.pointerId !== e.pointerId) return;
    const p = physRef.current[idx];
    p.dragging = false;
    p.targetLiftZ = 0;
    p.targetScaleBoost = 1;
    p.targetTiltX = 0;
    p.targetTiltY = 0;
    if (dm.movedDist < 8) {
      p.vSpinY += 1080;
    }
    dm.idx = -1;
    dm.pointerId = -1;
    ensureLoop();
  };

  const resetAll = () => {
    physRef.current.forEach((p, idx) => {
      p.x = 0;
      p.y = 0;
      p.vx = 0;
      p.vy = 0;
      p.vSpinY = (idx % 2 === 0 ? 1 : -1) * 720;
      p.targetLiftZ = 0;
      p.targetScaleBoost = 1;
      p.targetTiltX = 0;
      p.targetTiltY = 0;
      p.dragging = false;
    });
    setMoved(false);
    setHoveredIdx(null);
    ensureLoop();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
          things on my desk
        </h3>
        <div className="flex items-center gap-3">
          {moved && (
            <button
              type="button"
              onClick={resetAll}
              className="press-tactile cursor-pointer rounded-full bg-[#0f0f0e] text-[#efece4] px-4 py-1.5 font-sans-display font-medium type-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efece4]"
            >
              reset layout
            </button>
          )}
        </div>
      </div>

      <div
        ref={stageRef}
        onPointerMove={onStageMove}
        onPointerLeave={onStageLeave}
        className="desk-stage relative w-full h-[23rem] sm:h-[27rem] lg:h-[29rem] overflow-hidden"
      >
        <div className="relative size-full">
          {DESK_OBJECTS.map((obj, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <button
                key={obj.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                type="button"
                aria-label={obj.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx((curr) => (curr === idx ? null : curr))}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx((curr) => (curr === idx ? null : curr))}
                onPointerDown={(e) => onObjDown(idx, e)}
                onPointerMove={(e) => onObjMove(idx, e)}
                onPointerUp={(e) => onObjUp(idx, e)}
                onPointerCancel={(e) => onObjUp(idx, e)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    physRef.current[idx].vSpinY += 1080;
                    setHoveredIdx(idx);
                    ensureLoop();
                  }
                }}
                style={
                  {
                    left: `${obj.xPct}%`,
                    top: `${obj.yPct}%`,
                    "--obj-w": `${obj.w}px`,
                    "--obj-h": `${obj.h}px`,
                    zIndex: isHovered ? 30 : 10,
                  } as React.CSSProperties
                }
                className="desk-object-btn group absolute flex flex-col items-center justify-center rounded-2xl bg-transparent border-0 p-1 outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e]"
              >
                <img
                  src={obj.image}
                  alt={obj.label}
                  width={obj.w}
                  height={obj.h}
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none size-full object-contain drop-shadow-[0_10px_14px_rgba(15,15,14,0.22)]"
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0f0f0e] text-[#efece4] px-3 py-0.5 font-sans-display font-medium type-sm shadow-[0_6px_16px_rgba(15,15,14,0.26)] transition-[opacity,transform] duration-150 ${
                    isHovered ? "opacity-100 scale-100" : "opacity-0 scale-95"
                  }`}
                >
                  {obj.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
