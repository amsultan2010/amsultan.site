/**
 * Restrained monochrome architectural hairline contour field for the hero backdrop.
 * Zero radial glow or neon haze; pauses automatically off-screen or when tab is hidden,
 * and draws one crisp static frame when prefers-reduced-motion: reduce is active.
 */
export function initHeroCanvas(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = 0;
  let visible = true;
  let time = 0;

  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: 0, tActive: 0 };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduced) drawFrame(0);
  };

  const drawFrame = (t) => {
    ctx.clearRect(0, 0, width, height);

    const lines = width < 640 ? 9 : 13;
    const steps = width < 640 ? 32 : 56;
    const px = pointer.x * width;
    const py = pointer.y * height;

    for (let i = 0; i < lines; i++) {
      const progress = i / (lines - 1);
      const baseY = height * (0.16 + progress * 0.68);

      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = u * width;

        const waveA = Math.sin(u * 3.4 + t * 0.35 + progress * 2.6) * (12 + progress * 10);
        const waveB = Math.cos(u * 2.0 - t * 0.24 + progress * 4.2) * 8;

        let pull = 0;
        if (pointer.active > 0.01) {
          const dx = x - px;
          const dy = baseY - py;
          const dist = Math.hypot(dx, dy);
          const falloff = Math.max(0, 1 - dist / (width * 0.28));
          pull = falloff * falloff * (py - baseY) * 0.16 * pointer.active;
        }

        const y = baseY + waveA + waveB + pull;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      const alpha = 0.028 + Math.sin(progress * Math.PI) * 0.042;
      ctx.strokeStyle = `rgba(243, 242, 238, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  };

  const loop = () => {
    if (!visible || document.hidden) {
      rafId = 0;
      return;
    }
    time += 0.01;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    pointer.active += (pointer.tActive - pointer.active) * 0.05;
    drawFrame(time);
    rafId = requestAnimationFrame(loop);
  };

  const start = () => {
    if (reduced || rafId || !visible || document.hidden) return;
    rafId = requestAnimationFrame(loop);
  };

  const onMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.tx = (event.clientX - rect.left) / rect.width;
    pointer.ty = (event.clientY - rect.top) / rect.height;
    pointer.tActive = 1;
  };

  const onLeave = () => {
    pointer.tActive = 0;
  };

  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      start();
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      visible = Boolean(entries[0]?.isIntersecting);
      if (visible) start();
      else {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    { threshold: 0.01 },
  );

  resize();
  observer.observe(canvas);
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", onVisibility);

  if (finePointer && !reduced) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
  }

  if (!reduced) start();

  return () => {
    cancelAnimationFrame(rafId);
    observer.disconnect();
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerleave", onLeave);
  };
}
