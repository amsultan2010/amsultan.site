import { useCallback, useEffect, useRef, useState } from "react";
import { inject } from "@vercel/analytics";
import { BgField } from "@/components/BgField";
import { CalBookingModal } from "@/components/CalBookingModal";
import { FloatingGlassDock, type ChapterId } from "@/components/FloatingGlassDock";
import { LiquidCursor } from "@/components/LiquidCursor";
import { ScrollTrigger } from "@/lib/motion";
import { startMediaPrewarm } from "@/lib/prewarm";
import { initSmoothScroll, setSmoothScrollPaused, smoothScrollTo } from "@/lib/smoothScroll";
import { HeroSection } from "@/sections/HeroSection";
import { StorySection } from "@/sections/StorySection";
import { WorkCinemaSection } from "@/sections/WorkCinemaSection";
import { LeadershipSection } from "@/sections/LeadershipSection";
import { RecordSection } from "@/sections/RecordSection";
import { LifeSection } from "@/sections/LifeSection";
import { FinaleSection } from "@/sections/FinaleSection";

export function HomeApp() {
  const mainRef = useRef<HTMLElement>(null);
  const dockSetterRef = useRef<((id: ChapterId) => void) | null>(null);
  const dockThemeSetterRef = useRef<((dark: boolean) => void) | null>(null);
  const [calOpen, setCalOpen] = useState(false);

  const openCalModal = useCallback(() => setCalOpen(true), []);

  useEffect(() => {
    document.body.style.overflow = calOpen ? "hidden" : "";
    setSmoothScrollPaused(calOpen);
    return () => {
      document.body.style.overflow = "";
      setSmoothScrollPaused(false);
    };
  }, [calOpen]);

  useEffect(() => {
    inject({ mode: import.meta.env.DEV ? "development" : "production" });
    const stopPrewarm = startMediaPrewarm();
    const stopSmooth = initSmoothScroll();
    return () => {
      stopPrewarm();
      stopSmooth();
    };
  }, []);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });

    const chapterIds: ChapterId[] = ["top", "about", "work", "leadership", "record", "life", "contact"];
    let dockDebounceTimer = 0;
    let pendingChapter: ChapterId = "top";
    const scheduleDockChapter = (id: ChapterId) => {
      pendingChapter = id;
      window.clearTimeout(dockDebounceTimer);
      // Debounce dock React/Glisse lens update so rapid scrolling never triggers mid-scroll TabBar re-renders!
      dockDebounceTimer = window.setTimeout(() => {
        dockSetterRef.current?.(pendingChapter);
      }, 110);
    };
    const triggers = chapterIds
      .map((id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        return ScrollTrigger.create({
          trigger: el,
          start: "top 48%",
          end: "bottom 48%",
          onEnter: () => scheduleDockChapter(id),
          onEnterBack: () => scheduleDockChapter(id),
        });
      })
      .filter((t): t is ScrollTrigger => t !== null);

    // Track dark/saturated surfaces beneath the bottom floating dock (~94% viewport)
    const darkSelectors = ["#work", "#record", "#contact"];
    const activeDark = new Set<string>();
    const syncDockTheme = () => dockThemeSetterRef.current?.(activeDark.size > 0);
    const themeTriggers = darkSelectors
      .map((sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        return ScrollTrigger.create({
          trigger: el,
          start: "top 94%",
          end: "bottom 94%",
          onEnter: () => {
            activeDark.add(sel);
            syncDockTheme();
          },
          onEnterBack: () => {
            activeDark.add(sel);
            syncDockTheme();
          },
          onLeave: () => {
            activeDark.delete(sel);
            syncDockTheme();
          },
          onLeaveBack: () => {
            activeDark.delete(sel);
            syncDockTheme();
          },
        });
      })
      .filter((t): t is ScrollTrigger => t !== null);

    let refreshTimer = 0;
    let refreshedOnce = false;
    const scheduleRefresh = () => {
      if (refreshedOnce) return;
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        refreshedOnce = true;
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }, 120);
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleRefresh);
    } else {
      window.addEventListener("load", scheduleRefresh, { once: true });
    }

    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        window.setTimeout(() => {
          smoothScrollTo(targetEl, targetId === "work" ? 0 : -12);
        }, 120);
      }
    }

    return () => {
      window.clearTimeout(refreshTimer);
      window.clearTimeout(dockDebounceTimer);
      window.removeEventListener("load", scheduleRefresh);
      triggers.forEach((t) => t.kill());
      themeTriggers.forEach((t) => t.kill());
    };
  }, []);

  const scrollToChapter = useCallback((id: ChapterId) => {
    const el = document.getElementById(id);
    if (!el) return;
    dockSetterRef.current?.(id);
    if (id === "top") {
      smoothScrollTo(0, 0);
    } else {
      smoothScrollTo(el, id === "work" ? 0 : -12);
    }
    window.history.replaceState(null, "", id === "top" ? "/" : `#${id}`);
  }, []);

  return (
    <>
      <a className="skip-link" href="#content">
        skip to content
      </a>

      {/* Global multi-speed 3-layer GPU parallax floating shapes strictly behind all content at z-0 */}
      <BgField theme="light" />
      <LiquidCursor />

      <main ref={mainRef} id="content" className="relative z-10">
        <HeroSection onScrollToStory={() => scrollToChapter("about")} />
        <StorySection />
        <WorkCinemaSection />
        <LeadershipSection />
        <RecordSection />
        <LifeSection />
        <FinaleSection onOpenCal={openCalModal} />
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
