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
    solid: number;
    edge: number;
    ring: number;
    key: number;
    rim: number;
    edgeOpacity: number;
    ringOpacity: number;
    solidOpacity: number;
  }
> = {
  light: {
    solid: 0xe2dcd0,
    edge: 0x161614,
    ring: 0x161614,
    key: 0xffffff,
    rim: 0x5e0fea,
    edgeOpacity: 0.42,
    ringOpacity: 0.24,
    solidOpacity: 0.92,
  },
  dark: {
    solid: 0x17171d,
    edge: 0xefece4,
    ring: 0xefece4,
    key: 0xefece4,
    rim: 0x7c3aed,
    edgeOpacity: 0.36,
    ringOpacity: 0.22,
    solidOpacity: 0.92,
  },
  violet: {
    solid: 0xded5f8,
    edge: 0x5e0fea,
    ring: 0x5e0fea,
    key: 0xffffff,
    rim: 0x5e0fea,
    edgeOpacity: 0.52,
    ringOpacity: 0.3,
    solidOpacity: 0.9,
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
 * Persistent full-viewport Three.js 3D spatial tunnel & architectural sculpture field:
 * - Sculpted 3D tunnel rings & chamfered geometric monoliths fly past the camera on scroll
 * - Real pointer-driven 3D camera parallax & scroll-velocity FOV tunnel rush
 * - Smoothly morphs lighting & wireframe materials across Starlight, Obsidian, and Violet chapters
 * - Capped at DPR <= 1.5 and auto-sleeps 1.4s after scroll/pointer settle (0% idle GPU/CPU)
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
      48,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      140,
    );
    camera.position.set(0, 0, 8);

    // Sculptural three-point studio lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(THEME_PALETTES[initialTheme].key, 1.45);
    keyLight.position.set(8, 12, 14);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(THEME_PALETTES[initialTheme].rim, 1.25);
    rimLight.position.set(-10, -6, 6);
    scene.add(rimLight);

    const pal = THEME_PALETTES[initialTheme];
    const solidMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pal.solid),
      roughness: 0.42,
      metalness: 0.24,
      transparent: true,
      opacity: pal.solidOpacity,
      flatShading: true,
    });

    const edgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(pal.edge),
      transparent: true,
      opacity: pal.edgeOpacity,
    });

    const ringMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(pal.ring),
      transparent: true,
      opacity: pal.ringOpacity,
    });

    const rand = seededRandom(20261222);

    // 1. Sculptural 3D Camera-Tunnel Frames along the Z axis (seamless infinite loop)
    const TUNNEL_DEPTH = 96;
    const RING_COUNT = 12;
    const tunnelGroup = new THREE.Group();
    scene.add(tunnelGroup);

    interface TunnelRing {
      mesh: ThreeTypes.LineLoop;
      baseZ: number;
      baseRot: number;
      spin: number;
    }
    const rings: TunnelRing[] = [];

    for (let i = 0; i < RING_COUNT; i++) {
      const sides = i % 3 === 0 ? 4 : i % 3 === 1 ? 6 : 8;
      const radius = sides === 4 ? 10.6 : 11.4;
      const pts: ThreeTypes.Vector3[] = [];
      for (let s = 0; s < sides; s++) {
        const a = (s / sides) * Math.PI * 2 + Math.PI / sides;
        pts.push(new THREE.Vector3(Math.cos(a) * radius * 1.25, Math.sin(a) * radius * 0.78, 0));
      }
      const geom = new THREE.BufferGeometry().setFromPoints(pts);
      const loop = new THREE.LineLoop(geom, ringMat);
      const baseZ = -i * (TUNNEL_DEPTH / RING_COUNT);
      const baseRot = (i * 0.14) % (Math.PI * 2);
      loop.position.z = baseZ;
      loop.rotation.z = baseRot;
      tunnelGroup.add(loop);
      rings.push({
        mesh: loop,
        baseZ,
        baseRot,
        spin: (i % 2 === 0 ? 1 : -1) * (0.04 + rand() * 0.05),
      });
    }

    // 2. Sculpted 3D Architectural Monoliths & Polyhedra floating in left/right spatial gutters
    const geometries: ThreeTypes.BufferGeometry[] = [
      new THREE.IcosahedronGeometry(1.15, 0),
      new THREE.OctahedronGeometry(1.2, 0),
      new THREE.TorusGeometry(1.05, 0.24, 10, 24),
      new THREE.BoxGeometry(1.5, 1.5, 1.5),
      new THREE.DodecahedronGeometry(1.1, 0),
      new THREE.TorusKnotGeometry(0.82, 0.2, 48, 8, 2, 3),
    ];

    const solidsGroup = new THREE.Group();
    scene.add(solidsGroup);

    interface FloatingSolid {
      group: ThreeTypes.Group;
      baseX: number;
      baseY: number;
      baseZ: number;
      rotSpeedX: number;
      rotSpeedY: number;
      phase: number;
      bobAmp: number;
    }
    const solids: FloatingSolid[] = [];
    const SOLID_COUNT = 18;

    for (let i = 0; i < SOLID_COUNT; i++) {
      const geo = geometries[i % geometries.length];
      const holder = new THREE.Group();

      const mesh = new THREE.Mesh(geo, solidMat);
      holder.add(mesh);

      const edges = new THREE.EdgesGeometry(geo, 18);
      const wire = new THREE.LineSegments(edges, edgeMat);
      wire.scale.setScalar(1.015);
      holder.add(wire);

      const side = i % 2 === 0 ? -1 : 1;
      // Keep center lane clean so typography always reads effortlessly
      const baseX = side * (6.2 + rand() * 6.8);
      const baseY = (rand() - 0.5) * 10.5;
      const baseZ = -4 - (i / SOLID_COUNT) * TUNNEL_DEPTH;
      const scale = 0.65 + rand() * 0.95;

      holder.position.set(baseX, baseY, baseZ);
      holder.scale.setScalar(scale);
      holder.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      solidsGroup.add(holder);

      solids.push({
        group: holder,
        baseX,
        baseY,
        baseZ,
        rotSpeedX: (rand() - 0.5) * 0.7,
        rotSpeedY: (rand() - 0.5) * 0.85,
        phase: rand() * Math.PI * 2,
        bobAmp: 0.25 + rand() * 0.45,
      });
    }

    // Target theme state for smooth material interpolation
    let targetTheme: SceneTheme = initialTheme;
    const targetSolidColor = new THREE.Color(pal.solid);
    const targetEdgeColor = new THREE.Color(pal.edge);
    const targetRingColor = new THREE.Color(pal.ring);
    const targetKeyColor = new THREE.Color(pal.key);
    const targetRimColor = new THREE.Color(pal.rim);

    let pointerX = 0;
    let pointerY = 0;
    let smoothPx = 0;
    let smoothPy = 0;
    let smoothScroll = scrollState.y;
    let smoothVel = 0;
    let activeUntil = performance.now() + 1600;
    let rafId = 0;
    let lastTime = performance.now();

    const applyThemeTargets = (theme: SceneTheme) => {
      targetTheme = theme;
      const next = THEME_PALETTES[theme];
      targetSolidColor.setHex(next.solid);
      targetEdgeColor.setHex(next.edge);
      targetRingColor.setHex(next.ring);
      targetKeyColor.setHex(next.key);
      targetRimColor.setHex(next.rim);
      wake();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const lerpAlpha = Math.min(1, dt * 6.5);
      const nextPal = THEME_PALETTES[targetTheme];

      // Smoothly lerp 3D materials and lighting between Starlight, Obsidian, and Violet chapters
      solidMat.color.lerp(targetSolidColor, lerpAlpha);
      edgeMat.color.lerp(targetEdgeColor, lerpAlpha);
      ringMat.color.lerp(targetRingColor, lerpAlpha);
      keyLight.color.lerp(targetKeyColor, lerpAlpha);
      rimLight.color.lerp(targetRimColor, lerpAlpha);
      edgeMat.opacity += (nextPal.edgeOpacity - edgeMat.opacity) * lerpAlpha;
      ringMat.opacity += (nextPal.ringOpacity - ringMat.opacity) * lerpAlpha;
      solidMat.opacity += (nextPal.solidOpacity - solidMat.opacity) * lerpAlpha;

      // Smooth pointer parallax & scroll progress
      smoothPx += (pointerX - smoothPx) * Math.min(1, dt * 5.2);
      smoothPy += (pointerY - smoothPy) * Math.min(1, dt * 5.2);

      const currentScroll = scrollState.y;
      const scrollDiff = currentScroll - smoothScroll;
      smoothScroll += scrollDiff * Math.min(1, dt * 9.5);
      const targetVel = Math.max(-1, Math.min(1, scrollDiff * 0.015));
      smoothVel += (targetVel - smoothVel) * Math.min(1, dt * 7);

      // Camera 3D orbit + scroll-velocity FOV tunnel rush
      camera.position.x = smoothPx * 1.45;
      camera.position.y = -smoothPy * 1.05;
      camera.rotation.z = -smoothPx * 0.055 + smoothVel * 0.045;
      camera.lookAt(smoothPx * 0.4, -smoothPy * 0.3, -24);

      const targetFov = 48 + Math.min(9, Math.abs(smoothVel) * 14);
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 8);
        camera.updateProjectionMatrix();
      }

      const travelZ = smoothScroll * 0.024;
      const tSec = now * 0.0005;

      // Advance tunnel rings forward toward camera (infinite wrapping)
      for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        let z = ((r.baseZ + travelZ) % TUNNEL_DEPTH);
        if (z > 6) z -= TUNNEL_DEPTH;
        if (z < -TUNNEL_DEPTH + 6) z += TUNNEL_DEPTH;
        r.mesh.position.z = z;
        r.mesh.rotation.z = r.baseRot + travelZ * 0.035 * (i % 2 === 0 ? 1 : -1) + tSec * r.spin;
      }

      // Advance sculpted 3D solids along tunnel depth with real 3D rotation
      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        let z = ((s.baseZ + travelZ * 1.25) % TUNNEL_DEPTH);
        if (z > 6) z -= TUNNEL_DEPTH;
        if (z < -TUNNEL_DEPTH + 6) z += TUNNEL_DEPTH;
        s.group.position.z = z;
        s.group.position.x = s.baseX - smoothPx * (0.5 + (i % 3) * 0.35);
        s.group.position.y = s.baseY + Math.sin(tSec + s.phase) * s.bobAmp + smoothPy * 0.45;
        s.group.rotation.x = s.phase + travelZ * 0.065 + tSec * s.rotSpeedX;
        s.group.rotation.y = s.phase + travelZ * 0.08 + tSec * s.rotSpeedY;
      }

      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      renderFrame(now);
      const stillSettling =
        now < activeUntil ||
        Math.abs(scrollState.y - smoothScroll) > 0.4 ||
        Math.abs(pointerX - smoothPx) > 0.004 ||
        Math.abs(pointerY - smoothPy) > 0.004 ||
        Math.abs(smoothVel) > 0.005;

      if (!reduced && stillSettling) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      activeUntil = performance.now() + 1400;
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
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      wake();
    };

    const onScroll = () => {
      scrollState.y = window.scrollY || 0;
      wake();
    };

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Initial paint
    renderFrame(performance.now());
    if (!reduced) wake();

    cleanupFn = () => {
      if (activeController?.wake === wake) {
        activeController = null;
      }
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);

      geometries.forEach((g) => g.dispose());
      rings.forEach((r) => r.mesh.geometry.dispose());
      solids.forEach((s) => {
        s.group.children.forEach((child) => {
          if (child instanceof THREE.LineSegments) {
            child.geometry.dispose();
          }
        });
      });
      solidMat.dispose();
      edgeMat.dispose();
      ringMat.dispose();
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
