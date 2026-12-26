import Lenis from "lenis";
import { notifyScrollNow, scrollState, setExternalScrollDriver } from "@/lib/motion";

let activeLenis: Lenis | null = null;

/**
 * Continuous 0-frame-phase-lag Lenis smooth scroll:
 * - Drives `window.scrollTo` AND `notifyScrollNow(scroll)` synchronously in the exact same rAF frame
 *   so BgField, HeroSection, WorkCinemaSection, LeadershipSection, and RecordSection stay locked
 *   to page scroll with zero 1-frame lag or judder.
 * - Keeps `lenis.raf(now)` continuously active while visible (never auto-sleeping on idle) so
 *   `lenis.time` never goes stale between scroll bursts or anchor clicks.
 * - Resets `lenis.time = 0` across background tab switches (`visibilitychange`) to avoid stale-dt snaps.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === "undefined") return () => {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarseOnly =
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(pointer: fine)").matches;
  if (reduced || coarseOnly) return () => {};

  const lenis = new Lenis({
    autoRaf: false,
    lerp: 0.1,
    wheelMultiplier: 1,
    smoothWheel: true,
    syncTouch: false,
  });

  activeLenis = lenis;
  setExternalScrollDriver(true);

  let rafId = 0;

  lenis.on("scroll", ({ scroll, velocity }: { scroll: number; velocity: number }) => {
    scrollState.isScrolling = Math.abs(velocity) > 0.08;
    notifyScrollNow(scroll, velocity);
  });

  const tick = (now: number) => {
    lenis.raf(now);
    rafId = requestAnimationFrame(tick);
  };

  const startLoop = () => {
    if (rafId || document.hidden) return;
    lenis.time = 0;
    rafId = requestAnimationFrame(tick);
  };

  const stopLoop = () => {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
    lenis.time = 0;
    scrollState.isScrolling = false;
    scrollState.velocity = 0;
  };

  const onVisibilityChange = () => {
    if (document.hidden) stopLoop();
    else startLoop();
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  notifyScrollNow(window.scrollY || 0, 0);
  startLoop();

  return () => {
    stopLoop();
    document.removeEventListener("visibilitychange", onVisibilityChange);
    lenis.destroy();
    if (activeLenis === lenis) {
      activeLenis = null;
      setExternalScrollDriver(false);
    }
  };
}

export function setSmoothScrollPaused(paused: boolean) {
  if (!activeLenis) return;
  if (paused) activeLenis.stop();
  else activeLenis.start();
}

export function smoothScrollTo(target: number | HTMLElement, offset = 0) {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (activeLenis && !reduced) {
    activeLenis.scrollTo(target, {
      offset,
      duration: 1.0,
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
