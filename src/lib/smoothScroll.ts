import Lenis from "lenis";
import { paintBgFieldsSync } from "@/components/BgField";
import { scrollState, ScrollTrigger } from "@/lib/motion";

let activeLenis: Lenis | null = null;
let wakeLenisLoop: (() => void) | null = null;

/**
 * Auto-sleeping, phase-locked Lenis smooth scroll:
 * - Slightly slowed, weighted 120Hz butter inertia (`lerp: 0.075`, `wheelMultiplier: 0.78`)
 * - Updates BgField sprites + GSAP ScrollTrigger synchronously in the EXACT same frame as page scroll
 *   to eliminate 1-frame parallax phase-lag / ghosting
 * - Sleeps the rAF loop completely once scrolling settles -> 0% idle CPU / battery drain
 */
export function initSmoothScroll(): () => void {
  if (typeof window === "undefined") return () => {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarseOnly = window.matchMedia("(pointer: coarse)").matches && !window.matchMedia("(pointer: fine)").matches;
  if (reduced || coarseOnly) return () => {};

  const lenis = new Lenis({
    lerp: 0.078,
    wheelMultiplier: 0.76,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
  });

  activeLenis = lenis;

  let rafId = 0;
  let idleFrames = 0;
  let scrollingClassTimer = 0;

  const markScrolling = () => {
    document.documentElement.classList.add("is-scrolling");
    window.clearTimeout(scrollingClassTimer);
    scrollingClassTimer = window.setTimeout(() => {
      document.documentElement.classList.remove("is-scrolling");
    }, 160);
  };

  lenis.on("scroll", ({ scroll, velocity }: { scroll: number; velocity: number }) => {
    scrollState.y = scroll;
    scrollState.velocity = velocity;
    paintBgFieldsSync(scroll);
    ScrollTrigger.update();
    if (Math.abs(velocity) > 0.08) {
      markScrolling();
    }
  });

  const tick = (now: number) => {
    lenis.raf(now);
    const delta = Math.abs(lenis.targetScroll - lenis.animatedScroll);
    const vel = Math.abs(lenis.velocity);
    if (delta < 0.08 && vel < 0.02) {
      idleFrames += 1;
    } else {
      idleFrames = 0;
    }

    if (idleFrames >= 12) {
      rafId = 0;
      scrollState.velocity = 0;
      document.documentElement.classList.remove("is-scrolling");
      return;
    }
    rafId = requestAnimationFrame(tick);
  };

  const wake = () => {
    idleFrames = 0;
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  };
  wakeLenisLoop = wake;

  const onWheel = () => wake();
  const onKey = (e: KeyboardEvent) => {
    if (
      e.key === "ArrowDown" ||
      e.key === "ArrowUp" ||
      e.key === "PageDown" ||
      e.key === "PageUp" ||
      e.key === "Home" ||
      e.key === "End" ||
      e.key === " "
    ) {
      wake();
    }
  };
  const onNativeScroll = () => wake();

  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("keydown", onKey, { passive: true });
  window.addEventListener("scroll", onNativeScroll, { passive: true });

  // Sync initial position once
  paintBgFieldsSync(window.scrollY || 0);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.clearTimeout(scrollingClassTimer);
    document.documentElement.classList.remove("is-scrolling");
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("scroll", onNativeScroll);
    lenis.destroy();
    if (activeLenis === lenis) {
      activeLenis = null;
      wakeLenisLoop = null;
    }
  };
}

export function setSmoothScrollPaused(paused: boolean) {
  if (!activeLenis) return;
  if (paused) activeLenis.stop();
  else activeLenis.start();
}

export function smoothScrollTo(target: number | HTMLElement, offset = 0) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (activeLenis && !reduced) {
    wakeLenisLoop?.();
    activeLenis.scrollTo(target, {
      offset,
      duration: 1.05,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }

  if (typeof target === "number") {
    window.scrollTo({ top: target + offset, behavior: reduced ? "auto" : "smooth" });
  } else {
    const top = window.scrollY + target.getBoundingClientRect().top + offset;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }
}

export function hasActiveSmoothScroll(): boolean {
  return activeLenis !== null;
}
