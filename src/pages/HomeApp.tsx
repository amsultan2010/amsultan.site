import { useCallback, useEffect, useRef, useState } from "react";
import { inject } from "@vercel/analytics";
import Lenis from "lenis";
import { BgField } from "@/components/BgField";
import { CalBookingModal } from "@/components/CalBookingModal";
import { FloatingGlassDock, type ChapterId } from "@/components/FloatingGlassDock";
import { ForegroundShapes } from "@/components/ForegroundShapes";
import { KineticRibbon } from "@/components/KineticRibbon";
import { LiquidCursor } from "@/components/LiquidCursor";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import { HeroSection } from "@/sections/HeroSection";
import { StorySection } from "@/sections/StorySection";
import { WorkCinemaSection } from "@/sections/WorkCinemaSection";
import { LeadershipSection } from "@/sections/LeadershipSection";
import { RecordSection } from "@/sections/RecordSection";
import { LifeSection } from "@/sections/LifeSection";
import { FinaleSection } from "@/sections/FinaleSection";

const SMOOTH_EASE = (t: number) => 1 - Math.pow(1 - t, 4);

export function HomeApp() {
  const mainRef = useRef<HTMLElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const dockSetterRef = useRef<((id: ChapterId) => void) | null>(null);
  const dockThemeSetterRef = useRef<((dark: boolean) => void) | null>(null);
  const [calOpen, setCalOpen] = useState(false);

  const openCalModal = useCallback(() => setCalOpen(true), []);

  useEffect(() => {
    if (calOpen) {
      lenisRef.current?.stop();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      lenisRef.current?.start();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [calOpen]);

  useEffect(() => {
    inject({ mode: import.meta.env.DEV ? "development" : "production" });

    // Pre-decode below-the-fold images while idle so Chromium never stalls mid-scroll decoding JPEGs/PNGs
    const predecode = () => {
      document.querySelectorAll<HTMLImageElement>("main img").forEach((img) => {
        if (img.complete && typeof img.decode === "function") {
          img.decode().catch(() => {});
        }
      });
    };
    const ric = window.requestIdleCallback as ((cb: IdleRequestCallback, opts?: IdleRequestOptions) => number) | undefined;
    const cic = window.cancelIdleCallback as ((id: number) => void) | undefined;
    const idleId = ric ? ric(predecode, { timeout: 1500 }) : window.setTimeout(predecode, 400);
    return () => {
      if (cic) cic(idleId);
      else window.clearTimeout(idleId);
    };
  }, []);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let smooth: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    if (!reduced) {
      // Calibrated damped wheel inertia: slower, calmer editorial pace without touching documentElement classes
      smooth = new Lenis({
        lerp: 0.075,
        wheelMultiplier: 0.68,
        touchMultiplier: 0.9,
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = smooth;
      smooth.on("scroll", ScrollTrigger.update);

      tick = (time: number) => smooth?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Track active chapter without re-rendering HomeApp or any of its 7 sections
    const chapterIds: ChapterId[] = ["top", "about", "work", "leadership", "record", "life", "contact"];
    const triggers = chapterIds
      .map((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        return ScrollTrigger.create({
          trigger: el,
          start: "top 48%",
          end: "bottom 48%",
          onEnter: () => dockSetterRef.current?.(id),
          onEnterBack: () => dockSetterRef.current?.(id),
        });
      })
      .filter((t): t is ScrollTrigger => t !== null);

    // Track exact dark/light surface directly beneath the bottom floating dock (~94% viewport)
    const darkIds: ChapterId[] = ["work", "record", "contact"];
    const activeDark = new Set<ChapterId>();
    const syncDockTheme = () => dockThemeSetterRef.current?.(activeDark.size > 0);
    const themeTriggers = darkIds
      .map((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        return ScrollTrigger.create({
          trigger: el,
          start: "top 94%",
          end: "bottom 94%",
          onEnter: () => {
            activeDark.add(id);
            syncDockTheme();
          },
          onEnterBack: () => {
            activeDark.add(id);
            syncDockTheme();
          },
          onLeave: () => {
            activeDark.delete(id);
            syncDockTheme();
          },
          onLeaveBack: () => {
            activeDark.delete(id);
            syncDockTheme();
          },
        });
      })
      .filter((t): t is ScrollTrigger => t !== null);

    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(refresh);
    }
    window.addEventListener("load", refresh, { once: true });

    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        window.setTimeout(() => {
          if (smooth) smooth.scrollTo(targetEl, { offset: targetId === "work" ? 0 : -12, duration: 1.0, easing: SMOOTH_EASE });
          else targetEl.scrollIntoView({ behavior: "auto" });
        }, 120);
      }
    }

    return () => {
      window.removeEventListener("load", refresh);
      triggers.forEach((t) => t.kill());
      themeTriggers.forEach((t) => t.kill());
      if (tick) gsap.ticker.remove(tick);
      smooth?.destroy();
      lenisRef.current = null;
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          ok: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 768px)",
        },
        (context) => {
          const { ok, desktop } = context.conditions ?? {};
          if (!ok) return;

          // Apple-keynote sheet-stack transitions:
          // As each Obsidian chapter rises, it expands edge-to-edge while the
          // preceding Starlight chapter recedes smoothly into depth behind it.
          const pairs: Array<{
            prevId: string;
            nextId: string;
            useClipExpand?: boolean;
          }> = [
            { prevId: "about", nextId: "work", useClipExpand: true },
            { prevId: "leadership", nextId: "record" },
            { prevId: "life", nextId: "contact" },
          ];

          pairs.forEach(({ prevId, nextId, useClipExpand }) => {
            const prevEl = document.getElementById(prevId);
            const nextEl = document.getElementById(nextId);
            if (!nextEl) return;

            if (useClipExpand) {
              // Clip-path expansion preserves `position: sticky` inside #work
              const insetX = desktop ? "4.2%" : "2.5%";
              gsap.fromTo(
                nextEl,
                { clipPath: `inset(0% ${insetX} 0% ${insetX} round 42px 42px 0px 0px)` },
                {
                  clipPath: "inset(0% 0% 0% 0% round 26px 26px 0px 0px)",
                  ease: "none",
                  scrollTrigger: {
                    trigger: nextEl,
                    start: "top 95%",
                    end: "top 16%",
                    scrub: 0.4,
                  },
                },
              );
            } else {
              gsap.fromTo(
                nextEl,
                {
                  scale: desktop ? 0.935 : 0.96,
                  y: desktop ? 34 : 18,
                  transformOrigin: "center top",
                },
                {
                  scale: 1,
                  y: 0,
                  ease: "none",
                  force3D: true,
                  scrollTrigger: {
                    trigger: nextEl,
                    start: "top 96%",
                    end: "top 24%",
                    scrub: 0.45,
                  },
                },
              );
            }

            if (prevEl && desktop) {
              gsap.fromTo(
                prevEl,
                { scale: 1, opacity: 1, y: 0, transformOrigin: "center bottom" },
                {
                  scale: 0.962,
                  opacity: 0.56,
                  y: 22,
                  ease: "none",
                  force3D: true,
                  scrollTrigger: {
                    trigger: nextEl,
                    start: "top 96%",
                    end: "top 18%",
                    scrub: 0.45,
                  },
                },
              );
            }
          });
        },
      );
    },
    { scope: mainRef },
  );

  const scrollToChapter = useCallback((id: ChapterId) => {
    const el = document.getElementById(id);
    if (!el) return;
    dockSetterRef.current?.(id);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(id === "top" ? 0 : el, {
        offset: id === "top" || id === "work" ? 0 : -12,
        duration: 1.15,
        easing: SMOOTH_EASE,
      });
    } else {
      el.scrollIntoView({ behavior: "auto", block: "start" });
    }
    window.history.replaceState(null, "", id === "top" ? "/" : `#${id}`);
  }, []);

  return (
    <>
      <a className="skip-link" href="#content">
        skip to content
      </a>

      <BgField />
      <ForegroundShapes />
      <LiquidCursor />

      <main ref={mainRef} id="content" className="relative z-10">
        <HeroSection onScrollToStory={() => scrollToChapter("about")} />
        <StorySection />
        <KineticRibbon />
        <WorkCinemaSection />
        <LeadershipSection />
        <RecordSection />
        <LifeSection />
        <FinaleSection onBackToTop={() => scrollToChapter("top")} onOpenCal={openCalModal} />
      </main>

      <FloatingGlassDock
        registerSetter={(fn) => {
          dockSetterRef.current = fn;
        }}
        registerThemeSetter={(fn) => {
          dockThemeSetterRef.current = fn;
        }}
        onNavigate={scrollToChapter}
      />

      <CalBookingModal open={calOpen} onOpenChange={setCalOpen} />
    </>
  );
}
