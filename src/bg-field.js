/**
 * Ultra-lightweight viewport-sized 2D canvas rendering:
 * 1) Parallel monochrome sine waves drifting smoothly in one direction.
 * 2) Scattered geometric shapes with hard offset shadows gliding at 3 parallax speeds.
 * Tuned for locked 60-120fps: capped DPR (1.5x), viewport-clamped height,
 * IntersectionObserver culling, and coarser wave tessellation (imperceptible visually).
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

export function initBgField(canvas, options = {}) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};

  const isDark = options.theme === "dark";
  const isLocal = Boolean(options.local);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let vw = 0;
  let vh = 0;
  let dpr = 1;
  let rafId = 0;
  let phase = isDark ? 180 : 0;
  let pointerX = 0;
  let targetPointerX = 0;

  const rand = mulberry32(isDark ? 20261208 : 20261129);
  const shapeCount = isLocal ? 42 : 78;
  const WORLD_HEIGHT = isLocal ? 2000 : 5400;
  const cols = 6;
  const rows = Math.ceil(shapeCount / cols);

  const shapes = Array.from({ length: shapeCount }, (_, i) => {
    const type = SHAPE_TYPES[i % SHAPE_TYPES.length];
    const col = i % cols;
    const row = Math.floor(i / cols);
    // Stratified jittered scatter across full viewport width & height (corners, top, center, sides evenly)
    const xNorm = Math.min(0.97, Math.max(0.03, (col + 0.12 + rand() * 0.76) / cols));
    const yWorld = ((row + 0.1 + rand() * 0.8) / rows) * WORLD_HEIGHT;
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
    const rawDpr = window.devicePixelRatio || 1;
    dpr = window.innerWidth >= 1440 ? 1 : Math.min(rawDpr, 1.25);
    if (isLocal && canvas.parentElement) {
      const rect = canvas.parentElement.getBoundingClientRect();
      vw = Math.max(1, Math.round(rect.width));
      vh = Math.max(1, Math.min(window.innerHeight, Math.round(rect.height)));
    } else {
      vw = window.innerWidth;
      vh = window.innerHeight;
    }
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduced) draw();
  };

  function drawParallelWaves(scrollY) {
    const spacing = Math.max(112, Math.min(156, vh / 5.5));
    const waveCount = Math.ceil(vh / spacing) + 2;
    const wavelength = Math.max(640, vw * 0.68);
    const amplitude = 30;
    const step = 52;
    const baseScrollShift = (scrollY * 0.14) % spacing;

    const styles = isDark
      ? [
          { stroke: "rgba(239, 236, 228, 0.17)", width: 1.35 },
          { stroke: "rgba(239, 236, 228, 0.12)", width: 1.15 },
          { stroke: "rgba(239, 236, 228, 0.08)", width: 1 },
        ]
      : [
          { stroke: "rgba(15, 15, 14, 0.16)", width: 1.35 },
          { stroke: "rgba(68, 67, 64, 0.12)", width: 1.15 },
          { stroke: "rgba(90, 88, 83, 0.09)", width: 1 },
        ];

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Batch all waves of the same tier into 3 stroke() calls instead of 12+
    for (let tier = 0; tier < 3; tier++) {
      ctx.beginPath();
      for (let i = -1; i <= waveCount; i++) {
        if (((i % 3) + 3) % 3 !== tier) continue;
        const yBase = i * spacing - baseScrollShift + 60;
        const xOffset = i * 48;
        const tilt = (tier - 1) * 0.012;
        for (let x = -40; x <= vw + 40; x += step) {
          const theta = ((x - phase + xOffset) / wavelength) * Math.PI * 2;
          const y = yBase + Math.sin(theta) * amplitude + (x - vw * 0.5) * tilt;
          if (x === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = styles[tier].stroke;
      ctx.lineWidth = styles[tier].width;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawShape(s, x, y, alpha) {
    const stroke = isDark
      ? s.darkStroke
        ? "#efece4"
        : "#b7b2a6"
      : s.darkStroke
        ? "#0f0f0e"
        : "#444340";
    const fill = isDark ? "#0a0a0c" : "#efece4";
    const off = 3.5;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(s.angle);
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.65;

    if (s.type === "ring" || s.type === "dot") {
      const r = s.size * 0.5;
      ctx.beginPath();
      ctx.arc(off, off, r, 0, Math.PI * 2);
      ctx.fillStyle = stroke;
      ctx.fill();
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
      ctx.beginPath();
      ctx.moveTo(off, off - r);
      ctx.lineTo(off + r * 0.88, off + r * 0.68);
      ctx.lineTo(off - r * 0.88, off + r * 0.68);
      ctx.closePath();
      ctx.fillStyle = stroke;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.88, r * 0.68);
      ctx.lineTo(-r * 0.88, r * 0.68);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else if (s.type === "pill") {
      const w = s.size;
      const h = Math.max(14, s.size * 0.28);
      const r = h / 2;
      ctx.beginPath();
      ctx.roundRect(-w / 2 + off, -h / 2 + off, w, h, r);
      ctx.fillStyle = stroke;
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, r);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.stroke();
    } else if (s.type === "line") {
      const half = s.size * 0.5;
      ctx.beginPath();
      ctx.moveTo(-half + off * 0.7, off * 0.7);
      ctx.lineTo(half + off * 0.7, off * 0.7);
      ctx.strokeStyle = isDark ? "rgba(239, 236, 228, 0.35)" : "rgba(68, 67, 64, 0.55)";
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

    const span = WORLD_HEIGHT;
    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i];
      const rawY = s.yWorld - scrollY * (isLocal ? 0.18 + s.depth * 0.25 : 0.45 + s.depth * 0.55);
      const y = (((rawY % span) + span) % span) - 90;
      if (y > vh + 90) continue;
      const x = s.xNorm * vw + pointerX * s.depth * 24;
      const alpha = isDark ? 0.24 + s.depth * 0.22 : 0.28 + s.depth * 0.24;
      drawShape(s, x, y, alpha);
    }
  }

  let isVisible = !isLocal;
  let io = null;
  if (isLocal && typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible && !reduced && !rafId && !document.hidden) start();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(canvas);
  }

  const obsidianChapters = !isLocal ? Array.from(document.querySelectorAll(".obsidian-chapter")) : [];
  const isOccludedByDark = () => {
    for (let i = 0; i < obsidianChapters.length; i++) {
      const r = obsidianChapters[i].getBoundingClientRect();
      if (r.top <= -2 && r.bottom >= vh + 2) return true;
    }
    return false;
  };

  let lastPaint = 0;
  let lastScrollY = -1;
  const loop = (now) => {
    if (document.hidden || !isVisible) {
      rafId = 0;
      return;
    }
    const currentScrollY = window.scrollY || 0;
    const scrolling = Math.abs(currentScrollY - lastScrollY) > 0.25;
    // Smooth 60fps while scrolling so parallax tracks scroll 1:1; calm 28fps when idle
    // so full-screen canvas repaints don't constantly invalidate Chromium backdrop-filters.
    const interval = scrolling ? 16 : 34;
    if (now - lastPaint >= interval) {
      const dtScale = Math.min(2.5, (now - lastPaint) / 16.67 || 1);
      lastPaint = now;
      lastScrollY = currentScrollY;
      if (!isOccludedByDark()) {
        phase += 0.45 * dtScale;
        pointerX += (targetPointerX - pointerX) * Math.min(1, 0.06 * dtScale);
        draw();
      }
    }
    rafId = requestAnimationFrame(loop);
  };

  const start = () => {
    if (reduced || rafId || document.hidden || !isVisible) return;
    rafId = requestAnimationFrame(loop);
  };

  const onMove = (e) => {
    targetPointerX = e.clientX / Math.max(1, window.innerWidth) - 0.5;
  };

  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      start();
    }
  };

  let resizeTimer = 0;
  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 120);
  };

  resize();
  window.addEventListener("resize", onResize, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);

  if (finePointer && !reduced) {
    window.addEventListener("pointermove", onMove, { passive: true });
  }
  if (!reduced && isVisible) {
    start();
  }

  return () => {
    cancelAnimationFrame(rafId);
    window.clearTimeout(resizeTimer);
    io?.disconnect();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pointermove", onMove);
  };
}
