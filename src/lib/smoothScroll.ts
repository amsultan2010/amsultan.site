import Lenis from "lenis";
import { paintBgFieldsSync } from "@/components/BgField";
import { gsap, scrollState } from "@/lib/motion";

let activeLenis: Lenis | null = null;
let wakeLenisLoop: (() => void) | null = null;

/**
 * Single-frame, auto-sleeping Lenis smooth scroll driven by prioritized gsap.ticker:
 * - Zero `document.documentElement` class mutations (never triggers Glisse's global <html> MutationObserver!)
 * - Single unified rAF frame: Lenis -> BgField sprites -> GSAP ScrollTrigger (0 duplicate rAF loops, 0 ghosting)
 * - Slightly slowed, weighted 120Hz butter feel (`lerp: 0.08`, `wheelMultiplier: 0.78`)
 * - Removes itself from gsap.ticker once settled -> 0% idle CPU / battery drain
 */
export function initSmoothScroll(): () => void {
  if (typeof window === "undefined") return () => {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarseOnly =
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(pointer: fine)").matches;
  if (reduced || coarseOnly) return () => {};

  gsap.ticker.lagSmoothing(0);

  const lenis = new Lenis({
    lerp: 0.14,
    wheelMultiplier: 0.82,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
  });

  activeLenis = lenis;

  let attached = false;
  let idleFrames = 0;

  lenis.on("scroll", ({ scroll, velocity }: { scroll: number; velocity: number }) => {
    scrollState.y = scroll;
    scrollState.velocity = velocity;
    scrollState.isScrolling = Math.abs(velocity) > 0.08;
    paintBgFieldsSync(scroll);
  });

  const tick = (time: number) => {
    lenis.raf(time * 1000);
    const delta = Math.abs(lenis.targetScroll - lenis.animatedScroll);
    const vel = Math.abs(lenis.velocity);
    if (delta < 0.08 && vel < 0.02) {
      idleFrames += 1;
    } else {
      idleFrames = 0;
    }

    if (idleFrames >= 8) {
      attached = false;
      scrollState.velocity = 0;
      scrollState.isScrolling = false;
      gsap.ticker.remove(tick);
    }
  };

  const wake = () => {
    idleFrames = 0;
    if (!attached) {
      attached = true;
      gsap.ticker.add(tick, false, true);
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

  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("keydown", onKey, { passive: true });

  paintBgFieldsSync(window.scrollY || 0);

  return () => {
    if (attached) gsap.ticker.remove(tick);
    scrollState.isScrolling = false;
    scrollState.velocity = 0;
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("keydown", onKey);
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
