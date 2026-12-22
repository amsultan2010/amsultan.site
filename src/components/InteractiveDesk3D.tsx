import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { DESK_OBJECTS } from "@/data/portfolio";

interface ObjPhys {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotY: number;
  vRotY: number;
  liftZ: number;
  targetLiftZ: number;
  dragging: boolean;
}

/**
 * Tactile 3D Floating Object Stage:
 * - Real cutout objects from Abdullah's desk & interests floating at distinct Z depths
 * - Drag any object across 3D space with momentum throw and boundary bounce
 * - Click/tap or press Enter/Space to 360-spin an object and inspect its label
 * - Pointer tilt shifts the entire constellation in perspective parallax
 */
export function InteractiveDesk3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [moved, setMoved] = useState(false);

  const physRef = useRef<ObjPhys[]>(
    DESK_OBJECTS.map(() => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rotY: 0,
      vRotY: 0,
      liftZ: 0,
      targetLiftZ: 0,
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

  const stageTilt = useRef({ rx: 0, ry: 0, trx: 0, try: 0 });
  const rafRef = useRef(0);
  const lastFrameRef = useRef(0);

  const ensureLoop = useCallback(() => {
    if (rafRef.current) return;
    lastFrameRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      let active = false;

      // Smoothly tilt entire 3D constellation plane toward pointer
      const tilt = stageTilt.current;
      const drx = tilt.trx - tilt.rx;
      const dry = tilt.try - tilt.ry;
      if (Math.abs(drx) > 0.02 || Math.abs(dry) > 0.02) {
        tilt.rx += drx * Math.min(1, dt * 8);
        tilt.ry += dry * Math.min(1, dt * 8);
        active = true;
      } else {
        tilt.rx = tilt.trx;
        tilt.ry = tilt.try;
      }
      if (planeRef.current) {
        planeRef.current.style.transform = `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`;
      }

      const stageRect = stageRef.current?.getBoundingClientRect();
      const maxX = stageRect ? stageRect.width * 0.42 : 240;
      const maxY = stageRect ? stageRect.height * 0.38 : 140;

      const list = physRef.current;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const spec = DESK_OBJECTS[i];
        const el = itemRefs.current[i];
        if (!el) continue;

        if (!p.dragging) {
          // Inertial coast + friction
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const damp = Math.exp(-5.5 * dt);
          p.vx *= damp;
          p.vy *= damp;

          // Soft elastic walls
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

        // 3D spin momentum decay
        if (Math.abs(p.vRotY) > 0.2 || Math.abs(p.rotY) > 0.2) {
          p.rotY += p.vRotY * dt;
          p.vRotY *= Math.exp(-4.2 * dt);
          // Spring settle to nearest 360 multiple
          const nearest = Math.round(p.rotY / 360) * 360;
          p.vRotY += (nearest - p.rotY) * 18 * dt;
          if (Math.abs(nearest - p.rotY) < 0.4 && Math.abs(p.vRotY) < 1.5) {
            p.rotY = 0;
            p.vRotY = 0;
          } else {
            active = true;
          }
        }

        // Z-elevation spring
        const dz = p.targetLiftZ - p.liftZ;
        if (Math.abs(dz) > 0.2) {
          p.liftZ += dz * Math.min(1, dt * 12);
          active = true;
        } else {
          p.liftZ = p.targetLiftZ;
        }

        if (p.dragging || Math.abs(p.vx) > 0.5 || Math.abs(p.vy) > 0.5) {
          active = true;
        }

        const totalZ = spec.zDepth + p.liftZ;
        const scale = spec.scale * (p.dragging ? 1.14 : 1);
        el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, ${totalZ.toFixed(1)}px) rotateZ(${spec.rotate}deg) rotateY(${p.rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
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
    // Initial 3D placement
    const list = physRef.current;
    for (let i = 0; i < list.length; i++) {
      const el = itemRefs.current[i];
      const spec = DESK_OBJECTS[i];
      if (el) {
        el.style.transform = `translate3d(0px, 0px, ${spec.zDepth}px) rotateZ(${spec.rotate}deg) scale(${spec.scale})`;
      }
    }
    return () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, []);

  const onStageMove = (e: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    stageTilt.current.trx = -ny * 14;
    stageTilt.current.try = nx * 16;
    ensureLoop();
  };

  const onStageLeave = () => {
    stageTilt.current.trx = 0;
    stageTilt.current.try = 0;
    ensureLoop();
  };

  const onObjDown = (idx: number, e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = physRef.current[idx];
    p.dragging = true;
    p.vx = 0;
    p.vy = 0;
    p.targetLiftZ = 75;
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
    setActiveId(DESK_OBJECTS[idx].id);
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
    p.vx = Math.max(-900, Math.min(900, (e.clientX - dm.lastX) / dt));
    p.vy = Math.max(-900, Math.min(900, (e.clientY - dm.lastY) / dt));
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
    if (dm.movedDist < 8) {
      // Tap/click triggers a 360-degree 3D spin
      p.vRotY += 1080;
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
      p.vRotY = (idx % 2 === 0 ? 1 : -1) * 720;
      p.targetLiftZ = 0;
      p.dragging = false;
    });
    setMoved(false);
    setActiveId(null);
    ensureLoop();
  };

  const activeObj = DESK_OBJECTS.find((o) => o.id === activeId);

  return (
    <div className="flex flex-col gap-3.5 sm:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 data-life-sub className="font-sans-display font-semibold type-sub tracking-[-0.025em] text-[#0f0f0e]">
          things on my desk
        </h3>
        <div className="flex items-center gap-3">
          <span className="font-sans-display type-sm text-[#4a4843]">
            {activeObj ? activeObj.label : "drag or click any object"}
          </span>
          {moved && (
            <button
              type="button"
              onClick={resetAll}
              className="press-tactile cursor-pointer rounded-full bg-[#0f0f0e] text-[#efece4] px-3.5 py-1 font-sans-display font-medium type-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efece4]"
            >
              reset
            </button>
          )}
        </div>
      </div>

      <div
        ref={stageRef}
        onPointerMove={onStageMove}
        onPointerLeave={onStageLeave}
        className="desk-stage relative w-full h-[22rem] sm:h-[26rem] lg:h-[29rem] rounded-[26px] overflow-hidden"
      >
        <div
          ref={planeRef}
          className="plane-3d relative size-full"
        >
          {DESK_OBJECTS.map((obj, idx) => (
            <button
              key={obj.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              aria-label={`interact with ${obj.label}`}
              onPointerDown={(e) => onObjDown(idx, e)}
              onPointerMove={(e) => onObjMove(idx, e)}
              onPointerUp={(e) => onObjUp(idx, e)}
              onPointerCancel={(e) => onObjUp(idx, e)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  physRef.current[idx].vRotY += 1080;
                  setActiveId(obj.id);
                  ensureLoop();
                }
              }}
              onFocus={() => setActiveId(obj.id)}
              style={{
                left: `${obj.xPct}%`,
                top: `${obj.yPct}%`,
                marginLeft: "-3.6rem",
                marginTop: "-3.6rem",
              }}
              className="desk-object-btn absolute size-[7.2rem] sm:size-[8.8rem] lg:size-[9.6rem] flex items-center justify-center rounded-2xl bg-transparent border-0 p-1 outline-none focus-visible:ring-2 focus-visible:ring-[#0f0f0e]"
            >
              <img
                src={obj.image}
                alt={obj.label}
                width={160}
                height={160}
                draggable={false}
                loading="lazy"
                decoding="async"
                className="pointer-events-none max-w-full max-h-full object-contain drop-shadow-[0_18px_22px_rgba(15,15,14,0.28)]"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
