import { useCallback, useEffect, useRef, useState } from "react";
import { inject } from "@vercel/analytics";
import { BgField } from "@/components/BgField";
import { CalBookingModal } from "@/components/CalBookingModal";
import { FloatingGlassDock, type ChapterId } from "@/components/FloatingGlassDock";
import { LiquidCursor } from "@/components/LiquidCursor";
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
    const stopSmooth = initSmoothScroll();
    return () => {
      stopSmooth();
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const chapterIds: ChapterId[] = ["top", "about", "work", "leadership", "record", "life", "contact"];
    let dockDebounceTimer = 0;
    let pendingChapter: ChapterId = "top";
    const scheduleDockChapter = (id: ChapterId) => {
      pendingChapter = id;
      window.clearTimeout(dockDebounceTimer);
      dockDebounceTimer = window.setTimeout(() => {
        dockSetterRef.current?.(pendingChapter);
      }, 120);
    };

    const chapterObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            scheduleDockChapter(entry.target.id as ChapterId);
          }
        }
      },
      { rootMargin: "-48% 0px -48% 0px", threshold: 0 },
    );

    for (const id of chapterIds) {
      const el = document.getElementById(id);
      if (el) chapterObs.observe(el);
    }

    // Track dark chapters crossing the bottom floating dock band (~94% viewport height)
    const darkIds = ["work", "record", "contact"];
    const activeDark = new Set<string>();
    const themeObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) activeDark.add(entry.target.id);
          else activeDark.delete(entry.target.id);
        }
        dockThemeSetterRef.current?.(activeDark.size > 0);
      },
      { rootMargin: "-93% 0px -4% 0px", threshold: 0 },
    );

    for (const id of darkIds) {
      const el = document.getElementById(id);
      if (el) themeObs.observe(el);
    }

    let hashTimer = 0;
    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        hashTimer = window.setTimeout(() => {
          smoothScrollTo(targetEl, targetId === "work" ? 0 : -12);
        }, 120);
      }
    }

    return () => {
      window.clearTimeout(dockDebounceTimer);
      window.clearTimeout(hashTimer);
      chapterObs.disconnect();
      themeObs.disconnect();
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

      {/* Global single-canvas 3-speed parallax floating shapes strictly behind all content at z-0 */}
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
