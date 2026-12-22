import { useEffect, useRef } from "react";
import type * as ThreeTypes from "three";
import { scrollState } from "@/lib/motion";

export type SceneTheme = "light" | "dark" | "violet";

interface SceneController {
  setTheme: (theme: SceneTheme) => void;
  wake: () => void;
}

let activeController: SceneController | null = null;

export function setScene3DTheme(theme: SceneTheme) {
  activeController?.setTheme(theme);
}

export function wakeScene3D() {
  activeController?.wake();
}

const THEME_PALETTES: Record<
  SceneTheme,
  {
    face: number;
    edge: number;
    shadow: number;
    wave: number;
    key: number;
    rim: number;
    waveOpacity: number;
    edgeOpacity: number;
    faceOpacity: number;
  }
> = {
  light: {
    face: 0xf4f0e6,
    edge: 0x0f0f0e,
    shadow: 0x161614,
    wave: 0x1a1a18,
    key: 0xffffff,
    rim: 0x444340,
    waveOpacity: 0.14,
    edgeOpacity: 0.56,
    faceOpacity: 0.82,
  },
  dark: {
    face: 0x16161c,
    edge: 0xefece4,
    shadow: 0xefece4,
    wave: 0xefece4,
    key: 0xffffff,
    rim: 0x908c84,
    waveOpacity: 0.16,
    edgeOpacity: 0.48,
    faceOpacity: 0.78,
  },
  violet: {
    face: 0xf0ebff,
    edge: 0x5e0fea,
    shadow: 0x3b079e,
    wave: 0x5e0fea,
    key: 0xffffff,
    rim: 0x5e0fea,
    waveOpacity: 0.22,
    edgeOpacity: 0.64,
    faceOpacity: 0.84,
  },
};

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * True 3D sculpted evolution of the original floating shapes & sine waves:
 * - Sculpted 3D extruded rings, pills, triangles, rounded squares, crosses, and spheres
 *   with crisp graphic cel/studio shading and bold architectural edge outlines
 * - Flowing 3D sinusoidal wave ribbons curving across depth planes
 * - Multi-layer Z-depth scroll flythrough + 3D pointer magnetic repulsion
 * - Smoothly morphs Starlight, Obsidian, and Z Combinator Violet themes
 * - DPR capped at 1.5, async Three.js chunk, auto-sleeps when idle (0% idle GPU)
 */
export function SpaceTunnel3D({ initialTheme = "light" }: { initialTheme?: SceneTheme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let cleanupFn: (() => void) | null = null;

    import("three").then((THREE) => {
      if (disposed || !canvas) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let renderer: ThreeTypes.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
          preserveDrawingBuffer: false,
        });
      } catch {
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(dpr);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.setClearColor(0x000000, 0);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        44,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        120,
      );
      camera.position.set(0, 0, 14);

      const ambient = new THREE.AmbientLight(0xffffff, 0.85);
      scene.add(ambient);

      const pal = THEME_PALETTES[initialTheme];
      const keyLight = new THREE.DirectionalLight(pal.key, 1.35);
      keyLight.position.set(10, 14, 18);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(pal.rim, 1.1);
      rimLight.position.set(-12, -8, 10);
      scene.add(rimLight);

      const faceMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(pal.face),
        roughness: 0.34,
        metalness: 0.12,
        transparent: true,
        opacity: pal.faceOpacity,
      });

      const shadowMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(pal.shadow),
        transparent: true,
        opacity: 0.88,
      });

      const edgeMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(pal.edge),
        transparent: true,
        opacity: pal.edgeOpacity,
      });

      const waveMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(pal.wave),
        transparent: true,
        opacity: pal.waveOpacity,
      });

      const disposeList: ThreeTypes.BufferGeometry[] = [];
      const trackGeo = <T extends ThreeTypes.BufferGeometry>(g: T): T => {
        disposeList.push(g);
        return g;
      };

      // Build authentic 3D beveled geometries matching the original graphic shapes:
      // 1. Ring (thick beveled torus)
      const ringGeo = trackGeo(new THREE.TorusGeometry(0.82, 0.24, 14, 32));

      // 2. Pill / Capsule
      const pillGeo = trackGeo(new THREE.CapsuleGeometry(0.32, 1.05, 8, 18));
      pillGeo.rotateZ(Math.PI / 2);

      // 3. Beveled Rounded Square
      const sqShape = new THREE.Shape();
      const s = 0.72;
      const r = 0.18;
      sqShape.moveTo(-s + r, -s);
      sqShape.lineTo(s - r, -s);
      sqShape.quadraticCurveTo(s, -s, s, -s + r);
      sqShape.lineTo(s, s - r);
      sqShape.quadraticCurveTo(s, s, s - r, s);
      sqShape.lineTo(-s + r, s);
      sqShape.quadraticCurveTo(-s, s, -s, s - r);
      sqShape.lineTo(-s, -s + r);
      sqShape.quadraticCurveTo(-s, -s, -s + r, -s);
      const squareGeo = trackGeo(
        new THREE.ExtrudeGeometry(sqShape, {
          depth: 0.36,
          bevelEnabled: true,
          bevelThickness: 0.08,
          bevelSize: 0.06,
          bevelSegments: 3,
        }),
      );
      squareGeo.center();

      // 4. Beveled Triangle
      const triShape = new THREE.Shape();
      triShape.moveTo(0, 0.92);
      triShape.lineTo(0.84, -0.64);
      triShape.lineTo(-0.84, -0.64);
      triShape.closePath();
      const triGeo = trackGeo(
        new THREE.ExtrudeGeometry(triShape, {
          depth: 0.34,
          bevelEnabled: true,
          bevelThickness: 0.08,
          bevelSize: 0.06,
          bevelSegments: 3,
        }),
      );
      triGeo.center();

      // 5. Sculpted 3D Plus Cross
      const crossShape = new THREE.Shape();
      const a = 0.26;
      const b = 0.84;
      crossShape.moveTo(-a, b);
      crossShape.lineTo(a, b);
      crossShape.lineTo(a, a);
      crossShape.lineTo(b, a);
      crossShape.lineTo(b, -a);
      crossShape.lineTo(a, -a);
      crossShape.lineTo(a, -b);
      crossShape.lineTo(-a, -b);
      crossShape.lineTo(-a, -a);
      crossShape.lineTo(-b, -a);
      crossShape.lineTo(-b, a);
      crossShape.lineTo(-a, a);
      crossShape.closePath();
      const crossGeo = trackGeo(
        new THREE.ExtrudeGeometry(crossShape, {
          depth: 0.34,
          bevelEnabled: true,
          bevelThickness: 0.07,
          bevelSize: 0.05,
          bevelSegments: 2,
        }),
      );
      crossGeo.center();

      // 6. Sculpted Sphere / Dot
      const dotGeo = trackGeo(new THREE.SphereGeometry(0.56, 20, 16));

      const shapeGeos = [ringGeo, pillGeo, squareGeo, triGeo, crossGeo, dotGeo];

      // Flowing 3D sinusoidal wave ribbons spanning deep Z planes (upgraded from original sine waves)
      const waveGroup = new THREE.Group();
      scene.add(waveGroup);
      interface WaveRibbon {
        line: ThreeTypes.Line;
        baseY: number;
        baseZ: number;
        speed: number;
      }
      const waves: WaveRibbon[] = [];
      for (let w = 0; w < 6; w++) {
        const pts: ThreeTypes.Vector3[] = [];
        const segs = 72;
        const span = 44;
        const amp = 0.85 + (w % 3) * 0.35;
        const freq = 0.22 + (w % 2) * 0.07;
        for (let i = 0; i <= segs; i++) {
          const x = -span / 2 + (i / segs) * span;
          const y = Math.sin(x * freq + w * 1.15) * amp;
          const z = Math.cos(x * freq * 0.7 + w) * 0.9;
          pts.push(new THREE.Vector3(x, y, z));
        }
        const geo = trackGeo(new THREE.BufferGeometry().setFromPoints(pts));
        const line = new THREE.Line(geo, waveMat);
        const baseY = -10 + w * 4.2;
        const baseZ = -4 - w * 2.4;
        line.position.set(0, baseY, baseZ);
        waveGroup.add(line);
        waves.push({ line, baseY, baseZ, speed: 0.14 + w * 0.03 });
      }

      // Sculpted 3D floating shapes across far / mid / near depth planes
      const rand = seededRandom(20261222);
      const shapesGroup = new THREE.Group();
      scene.add(shapesGroup);

      interface SculptedShape {
        group: ThreeTypes.Group;
        baseX: number;
        baseY: number;
        baseZ: number;
        scrollSpeed: number;
        spinX: number;
        spinY: number;
        spinZ: number;
        phase: number;
        rx: number;
        ry: number;
        rz: number;
        vx: number;
        vy: number;
      }

      const shapes: SculptedShape[] = [];
      const CYCLE_Y = 34;
      const SHAPE_COUNT = 22;

      for (let i = 0; i < SHAPE_COUNT; i++) {
        const geo = shapeGeos[i % shapeGeos.length];
        const holder = new THREE.Group();

        // Graphic offset extrusion shadow behind each shape (homage to original neo-brutalist offset!)
        const backPlate = new THREE.Mesh(geo, shadowMat);
        backPlate.position.set(0.11, -0.11, -0.16);
        holder.add(backPlate);

        const mainMesh = new THREE.Mesh(geo, faceMat);
        holder.add(mainMesh);

        const edges = trackGeo(new THREE.EdgesGeometry(geo, 28));
        const wire = new THREE.LineSegments(edges, edgeMat);
        wire.scale.setScalar(1.01);
        holder.add(wire);

        // Tiered Z-depth: far, mid, near — framed cleanly in outer spatial margins so foreground typography stays unobstructed
        const tier = i % 3; // 0 far, 1 mid, 2 near
        const side = i % 2 === 0 ? -1 : 1;
        const baseZ = tier === 0 ? -15 - rand() * 6 : tier === 1 ? -7 - rand() * 4 : -1 - rand() * 2;
        const gutterMin = tier === 2 ? 8.2 : tier === 1 ? 8.6 : 6.4;
        const gutterSpread = tier === 2 ? 2.4 : 4.2;
        const baseX = side * (gutterMin + rand() * gutterSpread);
        const baseY = -CYCLE_Y / 2 + (i / SHAPE_COUNT) * CYCLE_Y + (rand() - 0.5) * 2.0;
        const scale = tier === 0 ? 0.52 + rand() * 0.24 : tier === 1 ? 0.68 + rand() * 0.28 : 0.74 + rand() * 0.26;
        const scrollSpeed = tier === 0 ? 0.0042 : tier === 1 ? 0.0085 : 0.0135;

        holder.position.set(baseX, baseY, baseZ);
        holder.scale.setScalar(scale);
        holder.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
        shapesGroup.add(holder);

        shapes.push({
          group: holder,
          baseX,
          baseY,
          baseZ,
          scrollSpeed,
          spinX: (rand() - 0.5) * 0.45,
          spinY: (rand() - 0.5) * 0.55,
          spinZ: (rand() - 0.5) * 0.35,
          phase: rand() * Math.PI * 2,
          rx: 0,
          ry: 0,
          rz: 0,
          vx: 0,
          vy: 0,
        });
      }

      let targetTheme: SceneTheme = initialTheme;
      const targetFace = new THREE.Color(pal.face);
      const targetEdge = new THREE.Color(pal.edge);
      const targetShadow = new THREE.Color(pal.shadow);
      const targetWave = new THREE.Color(pal.wave);
      const targetKey = new THREE.Color(pal.key);
      const targetRim = new THREE.Color(pal.rim);

      let pointerNdcX = -99;
      let pointerNdcY = -99;
      let camTargetX = 0;
      let camTargetY = 0;
      let smoothCamX = 0;
      let smoothCamY = 0;
      let smoothScroll = scrollState.y;
      let smoothVel = 0;
      let activeUntil = performance.now() + 1500;
      let rafId = 0;
      let lastTime = performance.now();

      const applyThemeTargets = (theme: SceneTheme) => {
        targetTheme = theme;
        const next = THEME_PALETTES[theme];
        targetFace.setHex(next.face);
        targetEdge.setHex(next.edge);
        targetShadow.setHex(next.shadow);
        targetWave.setHex(next.wave);
        targetKey.setHex(next.key);
        targetRim.setHex(next.rim);
        wake();
      };

      const wrapRange = (v: number, span: number) => {
        const half = span / 2;
        return ((((v + half) % span) + span) % span) - half;
      };

      const renderFrame = (now: number) => {
        const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const isMobile = window.innerWidth < 640;
        const opacityMul = isMobile ? 0.45 : 1;
        const lerpAlpha = Math.min(1, dt * 6.8);
        const nextPal = THEME_PALETTES[targetTheme];

        faceMat.color.lerp(targetFace, lerpAlpha);
        edgeMat.color.lerp(targetEdge, lerpAlpha);
        shadowMat.color.lerp(targetShadow, lerpAlpha);
        waveMat.color.lerp(targetWave, lerpAlpha);
        keyLight.color.lerp(targetKey, lerpAlpha);
        rimLight.color.lerp(targetRim, lerpAlpha);
        faceMat.opacity += (nextPal.faceOpacity * opacityMul - faceMat.opacity) * lerpAlpha;
        edgeMat.opacity += (nextPal.edgeOpacity * opacityMul - edgeMat.opacity) * lerpAlpha;
        shadowMat.opacity += (0.85 * opacityMul - shadowMat.opacity) * lerpAlpha;
        waveMat.opacity += (nextPal.waveOpacity * opacityMul - waveMat.opacity) * lerpAlpha;

        smoothCamX += (camTargetX - smoothCamX) * Math.min(1, dt * 5.2);
        smoothCamY += (camTargetY - smoothCamY) * Math.min(1, dt * 5.2);

        const curScroll = scrollState.y;
        const scrollDiff = curScroll - smoothScroll;
        smoothScroll += scrollDiff * Math.min(1, dt * 10);
        const targetVel = Math.max(-1, Math.min(1, scrollDiff * 0.014));
        smoothVel += (targetVel - smoothVel) * Math.min(1, dt * 7);

        // Volumetric 3D camera parallax & subtle scroll pitch
        camera.position.x = smoothCamX * 1.3;
        camera.position.y = -smoothCamY * 0.9;
        camera.lookAt(smoothCamX * 0.25, -smoothCamY * 0.2, -10);

        const targetFov = 44 + Math.min(6, Math.abs(smoothVel) * 9);
        if (Math.abs(camera.fov - targetFov) > 0.02) {
          camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 8);
          camera.updateProjectionMatrix();
        }

        // Scroll flowing 3D wave ribbons smoothly in depth
        for (let w = 0; w < waves.length; w++) {
          const wb = waves[w];
          wb.line.position.x = wrapRange(smoothScroll * wb.speed * 0.04, 14);
          wb.line.position.y = wrapRange(wb.baseY + smoothScroll * wb.speed * 0.012, 24);
          wb.line.rotation.x = smoothVel * 0.08 + Math.sin(now * 0.0004 + w) * 0.04;
        }

        // Approximate world pointer plane for magnetic 3D repulsion
        const worldPtrX = pointerNdcX * 10.5;
        const worldPtrY = pointerNdcY * 6.5;

        let springBusy = false;
        for (let i = 0; i < shapes.length; i++) {
          const sh = shapes[i];
          const wy = wrapRange(sh.baseY + smoothScroll * sh.scrollSpeed, CYCLE_Y);
          const wx = sh.baseX;

          // 3D magnetic cursor deflection (physical spring push away from cursor)
          let targetRx = 0;
          let targetRy = 0;
          if (!isMobile && Math.abs(pointerNdcX) <= 1.2) {
            const dx = wx + sh.rx - worldPtrX;
            const dy = wy + sh.ry - worldPtrY;
            const dist = Math.hypot(dx, dy);
            const radius = 4.2;
            if (dist < radius && dist > 0.05) {
              const force = (1 - dist / radius) ** 2;
              targetRx = (dx / dist) * force * 2.4;
              targetRy = (dy / dist) * force * 2.4;
            }
          }

          const k = 110;
          const damp = 13;
          sh.vx += ((targetRx - sh.rx) * k - sh.vx * damp) * dt;
          sh.vy += ((targetRy - sh.ry) * k - sh.vy * damp) * dt;
          sh.rx += sh.vx * dt;
          sh.ry += sh.vy * dt;

          if (
            Math.abs(targetRx - sh.rx) > 0.01 ||
            Math.abs(targetRy - sh.ry) > 0.01 ||
            Math.abs(sh.vx) > 0.02 ||
            Math.abs(sh.vy) > 0.02
          ) {
            springBusy = true;
          } else {
            sh.rx = targetRx;
            sh.ry = targetRy;
            sh.vx = 0;
            sh.vy = 0;
          }

          const scrollRad = smoothScroll * sh.scrollSpeed * 0.42;
          sh.group.position.set(wx + sh.rx, wy + sh.ry, sh.baseZ + Math.hypot(sh.rx, sh.ry) * 0.55);
          sh.group.rotation.set(
            sh.phase + scrollRad * sh.spinX + smoothVel * 0.25 + sh.ry * 0.35,
            sh.phase + scrollRad * sh.spinY + smoothCamX * 0.28 - sh.rx * 0.35,
            sh.phase + scrollRad * sh.spinZ,
          );
        }

        renderer.render(scene, camera);
        return springBusy;
      };

      const tick = (now: number) => {
        if (document.hidden) {
          rafId = 0;
          return;
        }
        const springBusy = renderFrame(now);
        const stillSettling =
          springBusy ||
          now < activeUntil ||
          Math.abs(scrollState.y - smoothScroll) > 0.35 ||
          Math.abs(camTargetX - smoothCamX) > 0.004 ||
          Math.abs(camTargetY - smoothCamY) > 0.004 ||
          Math.abs(smoothVel) > 0.004;

        if (!reduced && stillSettling) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };

      const wake = () => {
        activeUntil = performance.now() + 1200;
        if (reduced) {
          renderFrame(performance.now());
          return;
        }
        if (!rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      };

      activeController = {
        setTheme: applyThemeTargets,
        wake,
      };

      const onResize = () => {
        const w = window.innerWidth;
        const h = Math.max(1, window.innerHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(w, h, false);
        wake();
      };

      const onPointerMove = (e: PointerEvent) => {
        const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        const ny = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        pointerNdcX = nx;
        pointerNdcY = ny;
        camTargetX = nx;
        camTargetY = -ny;
        wake();
      };

      const onPointerLeave = () => {
        pointerNdcX = -99;
        pointerNdcY = -99;
        camTargetX = 0;
        camTargetY = 0;
        wake();
      };

      const onScroll = () => {
        scrollState.y = window.scrollY || 0;
        wake();
      };

      window.addEventListener("resize", onResize, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);

      renderFrame(performance.now());
      if (!reduced) wake();

      cleanupFn = () => {
        if (activeController?.wake === wake) activeController = null;
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", onPointerLeave);
        disposeList.forEach((g) => g.dispose());
        faceMat.dispose();
        shadowMat.dispose();
        edgeMat.dispose();
        waveMat.dispose();
        renderer.dispose();
      };
    });

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, [initialTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="scene-3d-canvas"
    />
  );
}
