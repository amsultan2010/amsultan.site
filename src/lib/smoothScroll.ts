import Lenis from "lenis";
import { notifyScrollNow, scrollState } from "@/lib/motion";

let activeLenis: Lenis | null = null;
let wakeLenisLoop: (() => void) | null = null;

/**
 * 0-frame-phase-lag, auto-sleeping Lenis smooth scroll:
 * - Drives `window.scrollTo` AND `notifyScrollNow(scroll)` synchronously in the EXACT SAME rAF frame
 *   so BgField, HeroSection, WorkCinemaSection, LeadershipSection, and RecordSection stay 100% locked
 *   to page scroll with ZERO 1-frame rubbery lag or judder.
 * - Uses its own standalone rAF loop (zero ScrollTrigger / gsap.ticker dependency) and shuts down
 *   completely after 6 settled frames -> 0 rAF/sec, 0% idle CPU/GPU/battery drain!
 */
export function initSmoothScroll(): () => void {
  if (typeof window === "undefined") return () => {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarseOnly =
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(pointer: fine)").matches;
  if (reduced || coarseOnly) return () => {};

  const lenis = new Lenis({
    lerp: 0.12,
    wheelMultiplier: 0.92,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
  });

  activeLenis = lenis;

  let rafId = 0;
  let idleFrames = 0;

  lenis.on("scroll", ({ scroll, velocity }: { scroll: number; velocity: number }) => {
    scrollState.isScrolling = Math.abs(velocity) > 0.08;
    notifyScrollNow(scroll, velocity);
  });

  const tick = (now: number) => {
    if (document.hidden) {
      rafId = 0;
      scrollState.isScrolling = false;
      scrollState.velocity = 0;
      return;
    }

    lenis.raf(now);

    const delta = Math.abs(lenis.targetScroll - lenis.animatedScroll);
    const vel = Math.abs(lenis.velocity);
    if (delta < 0.08 && vel < 0.02) {
      idleFrames += 1;
    } else {
      idleFrames = 0;
    }

    if (idleFrames >= 6) {
      rafId = 0;
      scrollState.velocity = 0;
      scrollState.isScrolling = false;
      return;
    }

    rafId = requestAnimationFrame(tick);
  };

  const wake = () => {
    idleFrames = 0;
    if (!rafId && !document.hidden) {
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
  // Also wake if user drags the native scrollbar thumb
  const onNativeScroll = () => {
    if (!rafId) {
      notifyScrollNow(window.scrollY || 0, 0);
    }
  };

  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("keydown", onKey, { passive: true });
  window.addEventListener("scroll", onNativeScroll, { passive: true });

  notifyScrollNow(window.scrollY || 0, 0);

  return () => {
    cancelAnimationFrame(rafId);
    rafId = 0;
    scrollState.isScrolling = false;
    scrollState.velocity = 0;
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
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (activeLenis && !reduced) {
    wakeLenisLoop?.();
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
