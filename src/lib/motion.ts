import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

let initialized = false;

/**
 * Registers only the GSAP plugins actually used on the site (CustomEase, DrawSVG, SplitText)
 * and enables aggressive autoSleep so idle CPU / GPU / ProMotion wakeups drop to 0 Hz.
 */
export function ensureGsap() {
  if (initialized) return;
  initialized = true;

  gsap.registerPlugin(CustomEase, DrawSVGPlugin, SplitText, useGSAP);
  gsap.config({ autoSleep: 60, force3D: "auto" });

  // Emil-grade strong ease-out with ultra-clean settle
  CustomEase.create("editorial", "M0,0 C0.19,1 0.22,1 1,1");
  // Asymmetric spring-like snap without cartoon overshoot
  CustomEase.create("inkDraw", "M0,0 C0.12,0.82 0.24,1 1,1");
  // Weighted in-out for on-screen depth glides
  CustomEase.create("cinema", "M0,0 C0.65,0 0.35,1 1,1");
}

ensureGsap();

/**
 * Shared scroll state updated once per coalesced rAF while actively scrolling.
 * Zero rAF callbacks run when idle.
 */
export const scrollState = {
  y: typeof window !== "undefined" ? window.scrollY || 0 : 0,
  velocity: 0,
  isScrolling: false,
};

type ScrollListener = (y: number, velocity: number) => void;
const scrollListeners = new Set<ScrollListener>();
let scrollRaf = 0;
let scrollIdleTimer = 0;
let scrollBound = false;
let lastScrollY = typeof window !== "undefined" ? window.scrollY || 0 : 0;
let externalDriverActive = false;

function flushScrollFrame() {
  scrollRaf = 0;
  if (document.hidden) return;
  const y = window.scrollY || 0;
  const vel = y - lastScrollY;
  lastScrollY = y;
  scrollState.y = y;
  scrollState.velocity = vel;
  scrollState.isScrolling = true;

  for (const fn of scrollListeners) {
    fn(y, vel);
  }

  window.clearTimeout(scrollIdleTimer);
  scrollIdleTimer = window.setTimeout(() => {
    scrollState.isScrolling = false;
    scrollState.velocity = 0;
  }, 140);
}

function onPassiveScroll() {
  if (externalDriverActive || scrollRaf || document.hidden) return;
  scrollRaf = requestAnimationFrame(flushScrollFrame);
}

export function setExternalScrollDriver(active: boolean) {
  externalDriverActive = active;
}

export function notifyScrollNow(y?: number, velocity?: number) {
  if (typeof window === "undefined") return;
  externalDriverActive = velocity !== undefined;
  const nextY = y ?? (window.scrollY || 0);
  const vel = velocity ?? (nextY - lastScrollY);
  lastScrollY = nextY;
  scrollState.y = nextY;
  scrollState.velocity = vel;
  for (const fn of scrollListeners) {
    fn(nextY, vel);
  }
}

export function subscribeScroll(fn: ScrollListener): () => void {
  if (typeof window === "undefined") return () => {};
  scrollListeners.add(fn);
  if (!scrollBound) {
    scrollBound = true;
    lastScrollY = window.scrollY || 0;
    scrollState.y = lastScrollY;
    window.addEventListener("scroll", onPassiveScroll, { passive: true });
  }
  return () => {
    scrollListeners.delete(fn);
    if (scrollListeners.size === 0 && scrollBound) {
      scrollBound = false;
      if (scrollRaf) {
        cancelAnimationFrame(scrollRaf);
        scrollRaf = 0;
      }
      window.clearTimeout(scrollIdleTimer);
      window.removeEventListener("scroll", onPassiveScroll);
    }
  };
}

/**
 * Lightweight one-shot viewport reveal backed by IntersectionObserver.
 * Replaces GSAP ScrollTrigger's infinite `_rafBugFix` loop and per-pixel scroll polling.
 */
export function onEnterOnce(
  el: Element | null | undefined,
  callback: () => void,
  rootMargin = "0px 0px -8% 0px",
): () => void {
  if (!el || typeof IntersectionObserver === "undefined") {
    callback();
    return () => {};
  }

  let fired = false;
  const obs = new IntersectionObserver(
    (entries) => {
      if (fired) return;
      if (entries[0]?.isIntersecting) {
        fired = true;
        obs.disconnect();
        callback();
      }
    },
    { rootMargin, threshold: 0 },
  );
  obs.observe(el);
  return () => {
    fired = true;
    obs.disconnect();
  };
}

/**
 * Lightweight visibility gate so scrubbed sections only compute transforms while on screen.
 */
export function observeInView(
  el: Element | null | undefined,
  onChange: (visible: boolean) => void,
  rootMargin = "140px 0px",
): () => void {
  if (!el || typeof IntersectionObserver === "undefined") {
    onChange(true);
    return () => {};
  }
  const obs = new IntersectionObserver(
    (entries) => {
      onChange(entries[0]?.isIntersecting ?? false);
    },
    { rootMargin, threshold: 0 },
  );
  obs.observe(el);
  return () => obs.disconnect();
}

/**
 * Zero-dependency character scramble for short accent taglines (replaces ScrambleTextPlugin).
 */
export function scrambleTextOnce(
  el: HTMLElement | null,
  finalText: string,
  opts: { chars?: string; duration?: number; delay?: number } = {},
): () => void {
  if (!el) return () => {};
  const chars = opts.chars ?? "mlai01x";
  const duration = (opts.duration ?? 0.62) * 1000;
  const delay = (opts.delay ?? 0.24) * 1000;
  let rafId = 0;
  let startTime = 0;
  let cancelled = false;
  let lastWritten = "";

  const timerId = window.setTimeout(() => {
    if (cancelled) return;
    startTime = performance.now();
    const tick = (now: number) => {
      if (cancelled) return;
      const t = Math.min(1, (now - startTime) / duration);
      if (t >= 1) {
        if (lastWritten !== finalText) el.textContent = finalText;
        rafId = 0;
        return;
      }
      const revealCount = Math.floor(t * finalText.length);
      let out = finalText.slice(0, revealCount);
      for (let i = revealCount; i < finalText.length; i++) {
        const ch = finalText[i];
        out += ch === " " ? " " : chars[(i + Math.floor(now / 36)) % chars.length];
      }
      if (out !== lastWritten) {
        lastWritten = out;
        el.textContent = out;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }, delay);

  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
    cancelAnimationFrame(rafId);
    el.textContent = finalText;
  };
}

export { gsap, CustomEase, DrawSVGPlugin, SplitText, useGSAP };
