import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Draggable } from "gsap/Draggable";
import { Flip } from "gsap/Flip";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

let initialized = false;

/**
 * Registers all GSAP plugins and bespoke editorial CustomEase curves once.
 * Safe to call from any module or section.
 */
export function ensureGsap() {
  if (initialized) return;
  initialized = true;

  gsap.registerPlugin(
    CustomEase,
    DrawSVGPlugin,
    Draggable,
    Flip,
    InertiaPlugin,
    ScrambleTextPlugin,
    ScrollToPlugin,
    ScrollTrigger,
    SplitText,
    useGSAP,
  );

  gsap.config({ force3D: "auto" });

  // Emil-grade strong ease-out with ultra-clean settle
  CustomEase.create("editorial", "M0,0 C0.19,1 0.22,1 1,1");
  // Asymmetric spring-like snap without cartoon overshoot
  CustomEase.create("inkDraw", "M0,0 C0.12,0.82 0.24,1 1,1");
  // Weighted in-out for on-screen depth glides
  CustomEase.create("cinema", "M0,0 C0.65,0 0.35,1 1,1");
}

ensureGsap();

/**
 * Shared scroll position updated by Lenis (or native scroll) at the very start
 * of each GSAP ticker frame so BgField and ForegroundShapes stay 100% phase-locked
 * with zero per-frame `window.scrollY` DOM reads.
 */
export const scrollState = {
  y: typeof window !== "undefined" ? window.scrollY || 0 : 0,
  velocity: 0,
  isScrolling: false,
};

export {
  gsap,
  CustomEase,
  DrawSVGPlugin,
  Draggable,
  Flip,
  InertiaPlugin,
  ScrambleTextPlugin,
  ScrollToPlugin,
  ScrollTrigger,
  SplitText,
  useGSAP,
};
