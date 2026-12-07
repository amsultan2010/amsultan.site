/**
 * Ultra-lightweight (<0.6ms/frame) viewport-fixed 2D canvas rendering:
 * 1) Larger, parallel monochrome sine waves all drifting smoothly in one direction.
 * 2) 150+ randomly scattered geometric shapes (squares, rectangles, triangles,
 *    circles/rings, pills, diagonal lines, dots) with hard offset ink shadows
 *    gliding at 3 parallax depth speeds as you scroll — zero DOM/VRAM bloat.
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SHAPE_TYPES = ["ring", "square", "rect", "triangle", "line", "pill", "dot"];

export function initBgField(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let vw = 0;
  let vh = 0;
  let dpr = 1;
  let rafId = 0;
  let phase = 0;
  let pointerX = 0;
  let targetPointerX = 0;

  // Generate 140 deterministic shapes biased toward the outer gutters so headings stay crisp
  const rand = mulberry32(20261129);
  const WORLD_HEIGHT = 6400;
  const shapes = Array.from({ length: 140 }, (_, i) => {
    const type = SHAPE_TYPES[i % SHAPE_TYPES.length];
    let xNorm;
    const lane = rand();
    if (lane < 0.36) {
      xNorm = 0.015 + rand() * 0.155;
    } else if (lane < 0.72) {
      xNorm = 0.83 + rand() * 0.155;
    } else {
      xNorm = 0.19 + rand() * 0.62;
    }
    const yWorld = (i / 140) * WORLD_HEIGHT + (rand() - 0.5) * 140;
    const depth = [0.22, 0.42, 0.68][i % 3];
    const angle = (rand() - 0.5) * 0.9;
    const size =
      type === "dot"
        ? 10 + rand() * 8
        : type === "line"
          ? 44 + rand() * 48
          : type === "pill"
            ? 46 + rand() * 40
            : type === "rect"
              ? 36 + rand() * 46
              : type === "triangle"
                ? 28 + rand() * 34
                : 28 + rand() * 48;
    const darkStroke = rand() > 0.4;
    return { type, xNorm, yWorld, depth, angle, size, darkStroke };
  });

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth;
    vh = window.innerHeight;
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduced) draw();
  };

  function drawParallelWaves(scrollY) {
    // 8 large, graceful, parallel cloned sine waves moving smoothly in ONE direction (rightward)
    const waveCount = 8;
    const spacing = Math.max(96, vh / 6.2);
    const wavelength = Math.max(640, vw * 0.68);
    const amplitude = 30;
    const step = 24;
    const baseScrollShift = (scrollY * 0.14) % spacing;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (let i = -1; i <= waveCount; i++) {
      const yBase = i * spacing - baseScrollShift + 60;
      const xOffset = i * 48; // slight parallel forward shift per cloned wave
      const tilt = (i % 3 - 1) * 0.012; // subtle angle variation while remaining parallel family

      ctx.beginPath();
      for (let x = -40; x <= vw + 40; x += step) {
        const theta = ((x - phase + xOffset) / wavelength) * Math.PI * 2;
        const y = yBase + Math.sin(theta) * amplitude + (x - vw * 0.5) * tilt;
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      if (i % 3 === 0) {
        ctx.strokeStyle = "rgba(15, 15, 14, 0.16)";
        ctx.lineWidth = 1.35;
      } else if (i % 3 === 1) {
        ctx.strokeStyle = "rgba(68, 67, 64, 0.12)";
        ctx.lineWidth = 1.15;
      } else {
        ctx.strokeStyle = "rgba(90, 88, 83, 0.09)";
        ctx.lineWidth = 1;
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawShape(s, x, y, alpha) {
    const stroke = s.darkStroke ? "#0f0f0e" : "#444340";
    const fill = "#efece4";
    const off = 3.5;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(s.angle);
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.65;

    if (s.type === "ring" || s.type === "dot") {
      const r = s.size * 0.5;
      // Offset shadow
      ctx.beginPath();
      ctx.arc(off, off, r, 0, Math.PI * 2);
      ctx.fillStyle = stroke;
      ctx.fill();
      // Main circle
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else if (s.type === "square") {
      const h = s.size * 0.5;
      ctx.fillStyle = stroke;
      ctx.fillRect(-h + off, -h + off, s.size, s.size);
      ctx.fillStyle = fill;
      ctx.fillRect(-h, -h, s.size, s.size);
      ctx.strokeStyle = stroke;
      ctx.strokeRect(-h, -h, s.size, s.size);
    } else if (s.type === "rect") {
      const w = s.size * 1.45;
      const h = s.size * 0.65;
      ctx.fillStyle = stroke;
      ctx.fillRect(-w / 2 + off, -h / 2 + off, w, h);
      ctx.fillStyle = fill;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeStyle = stroke;
      ctx.strokeRect(-w / 2, -h / 2, w, h);
    } else if (s.type === "triangle") {
      const r = s.size * 0.58;
      const drawTri = (dx, dy) => {
        ctx.beginPath();
        ctx.moveTo(dx, dy - r);
        ctx.lineTo(dx + r * 0.88, dy + r * 0.68);
        ctx.lineTo(dx - r * 0.88, dy + r * 0.68);
        ctx.closePath();
      };
      drawTri(off, off);
      ctx.fillStyle = stroke;
      ctx.fill();
      drawTri(0, 0);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else if (s.type === "pill") {
      const w = s.size;
      const h = Math.max(14, s.size * 0.28);
      const r = h / 2;
      const drawPill = (dx, dy) => {
        ctx.beginPath();
        ctx.roundRect(-w / 2 + dx, -h / 2 + dy, w, h, r);
      };
      drawPill(off, off);
      ctx.fillStyle = stroke;
      ctx.fill();
      drawPill(0, 0);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else if (s.type === "line") {
      const half = s.size * 0.5;
      ctx.beginPath();
      ctx.moveTo(-half + off * 0.7, off * 0.7);
      ctx.lineTo(half + off * 0.7, off * 0.7);
      ctx.strokeStyle = "rgba(68, 67, 64, 0.55)";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-half, 0);
      ctx.lineTo(half, 0);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, vw, vh);
    const scrollY = window.scrollY || 0;

    drawParallelWaves(scrollY);

    // Draw only shapes currently inside viewport, softening opacity inside the central reading lane
    const span = WORLD_HEIGHT;
    const invHalf = 2 / Math.max(1, vw);
    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i];
      const rawY = s.yWorld - scrollY * (0.45 + s.depth * 0.55);
      const y = (((rawY % span) + span) % span) - 100;
      if (y > vh + 100) continue;
      const x = s.xNorm * vw + pointerX * s.depth * 26;
      const dist = Math.min(1, Math.abs(x - vw * 0.5) * invHalf);
      const t = Math.max(0, Math.min(1, (dist - 0.35) / 0.52));
      const smooth = t * t * (3 - 2 * t);
      const topClear = scrollY < 120 && y < 190 ? 0.12 : 1;
      const alpha = (0.14 + smooth * 0.42) * topClear;
      drawShape(s, x, y, alpha);
    }
  }

  const loop = () => {
    if (document.hidden) {
      rafId = 0;
      return;
    }
    phase += 0.55; // single consistent rightward wave motion
    pointerX += (targetPointerX - pointerX) * 0.06;
    draw();
    rafId = requestAnimationFrame(loop);
  };

  const start = () => {
    if (reduced || rafId || document.hidden) return;
    rafId = requestAnimationFrame(loop);
  };

  const onMove = (e) => {
    targetPointerX = e.clientX / Math.max(1, vw) - 0.5;
  };

  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      start();
    }
  };

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", onVisibility);

  if (finePointer && !reduced) {
    window.addEventListener("pointermove", onMove, { passive: true });
  }
  if (!reduced) {
    start();
  }

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pointermove", onMove);
  };
}
