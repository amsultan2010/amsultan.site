import { useCallback, useEffect, useRef, useState } from "react";
import { inject } from "@vercel/analytics";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { BgField } from "@/components/BgField";
import { CalBookingModal } from "@/components/CalBookingModal";
import { FloatingGlassDock, type ChapterId } from "@/components/FloatingGlassDock";
import { LiquidCursor } from "@/components/LiquidCursor";
import { HeroSection } from "@/sections/HeroSection";
import { StorySection } from "@/sections/StorySection";
import { WorkCinemaSection } from "@/sections/WorkCinemaSection";
import { LeadershipSection } from "@/sections/LeadershipSection";
import { RecordSection } from "@/sections/RecordSection";
import { LifeSection } from "@/sections/LifeSection";
import { FinaleSection } from "@/sections/FinaleSection";

gsap.registerPlugin(ScrollTrigger);

export function HomeApp() {
  const lenisRef = useRef<Lenis | null>(null);
  const dockSetterRef = useRef<((id: ChapterId) => void) | null>(null);
  const dockThemeSetterRef = useRef<((dark: boolean) => void) | null>(null);
  const [calOpen, setCalOpen] = useState(false);

  const openCalModal = useCallback(() => setCalOpen(true), []);

  useEffect(() => {
    if (calOpen) lenisRef.current?.stop();
    else lenisRef.current?.start();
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
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let smooth: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    let scrollIdleTimer = 0;
    let isScrollingClass = false;
    const markScrolling = () => {
      if (!isScrollingClass) {
        isScrollingClass = true;
        document.documentElement.classList.add("is-scrolling");
      }
      window.clearTimeout(scrollIdleTimer);
      scrollIdleTimer = window.setTimeout(() => {
        isScrollingClass = false;
        document.documentElement.classList.remove("is-scrolling");
      }, 340);
    };

    // Preemptively enter scroll fast-path on wheel/touch before the first Lenis frame paints
    window.addEventListener("wheel", markScrolling, { passive: true });
    window.addEventListener("touchmove", markScrolling, { passive: true });

    if (!reduced) {
      ScrollTrigger.config({ ignoreMobileResize: true });
      smooth = new Lenis({
        lerp: 0.085,
        wheelMultiplier: 0.78,
        touchMultiplier: 0.9,
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = smooth;
      smooth.on("scroll", () => {
        markScrolling();
        ScrollTrigger.update();
      });

      tick = (time: number) => smooth?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(500, 33);
    } else {
      window.addEventListener("scroll", markScrolling, { passive: true });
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
    // so icon contrast switches the moment the dock actually glides onto a dark chapter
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
          if (smooth) smooth.scrollTo(targetEl, { offset: -12 });
          else targetEl.scrollIntoView({ behavior: "auto" });
        }, 120);
      }
    }

    return () => {
      window.removeEventListener("load", refresh);
      window.removeEventListener("scroll", markScrolling);
      window.removeEventListener("wheel", markScrolling);
      window.removeEventListener("touchmove", markScrolling);
      window.clearTimeout(scrollIdleTimer);
      document.documentElement.classList.remove("is-scrolling");
      triggers.forEach((t) => t.kill());
      themeTriggers.forEach((t) => t.kill());
      if (tick) gsap.ticker.remove(tick);
      smooth?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToChapter = useCallback((id: ChapterId) => {
    const el = document.getElementById(id);
    if (!el) return;
    dockSetterRef.current?.(id);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: id === "top" ? 0 : -12 });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.history.replaceState(null, "", id === "top" ? "/" : `#${id}`);
  }, []);

  return (
    <>
      <a className="skip-link" href="#content">
        skip to content
      </a>

      <BgField />
      <LiquidCursor />

      <main id="content" className="relative z-10">
        <HeroSection onScrollToStory={() => scrollToChapter("about")} onOpenCal={openCalModal} />
        <StorySection />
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
