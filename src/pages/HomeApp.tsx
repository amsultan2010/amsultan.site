import { useCallback, useEffect, useRef, useState } from "react";
import { inject } from "@vercel/analytics";
import { BgField, wakeBgFields } from "@/components/BgField";
import { CalBookingModal } from "@/components/CalBookingModal";
import { FloatingGlassDock, type ChapterId } from "@/components/FloatingGlassDock";
import { LiquidCursor } from "@/components/LiquidCursor";
import { gsap, scrollState, ScrollTrigger } from "@/lib/motion";
import { startMediaPrewarm } from "@/lib/prewarm";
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
    return () => {
      document.body.style.overflow = "";
    };
  }, [calOpen]);

  useEffect(() => {
    inject({ mode: import.meta.env.DEV ? "development" : "production" });
    const stopPrewarm = startMediaPrewarm();
    return () => {
      stopPrewarm();
    };
  }, []);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });

    let lastY = window.scrollY || 0;
    let velocityResetTimer = 0;

    const onNativeScroll = () => {
      const y = window.scrollY || 0;
      scrollState.velocity = y - lastY;
      scrollState.y = y;
      lastY = y;
      wakeBgFields();
      window.clearTimeout(velocityResetTimer);
      velocityResetTimer = window.setTimeout(() => {
        scrollState.velocity = 0;
      }, 120);
    };

    window.addEventListener("scroll", onNativeScroll, { passive: true });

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
    const scheduleRefresh = () => {
      window.clearTimeout(refreshTimer);
      if (Math.abs(scrollState.velocity) > 0.08) {
        refreshTimer = window.setTimeout(scheduleRefresh, 160);
        return;
      }
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(scheduleRefresh);
    }
    window.addEventListener("load", scheduleRefresh, { once: true });

    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        window.setTimeout(() => {
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (reduced) {
            targetEl.scrollIntoView({ behavior: "auto" });
          } else {
            gsap.to(window, {
              scrollTo: { y: targetEl, offsetY: targetId === "work" ? 0 : 12 },
              duration: 0.85,
              ease: "editorial",
              overwrite: "auto",
            });
          }
        }, 120);
      }
    }

    return () => {
      window.clearTimeout(refreshTimer);
      window.clearTimeout(velocityResetTimer);
      window.removeEventListener("load", scheduleRefresh);
      window.removeEventListener("scroll", onNativeScroll);
      triggers.forEach((t) => t.kill());
      themeTriggers.forEach((t) => t.kill());
    };
  }, []);

  const scrollToChapter = useCallback((id: ChapterId) => {
    const el = document.getElementById(id);
    if (!el) return;
    dockSetterRef.current?.(id);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (id === "top") window.scrollTo(0, 0);
      else el.scrollIntoView({ behavior: "auto", block: "start" });
    } else {
      gsap.to(window, {
        scrollTo: id === "top" ? 0 : { y: el, offsetY: id === "work" ? 0 : 12 },
        duration: 0.85,
        ease: "editorial",
        overwrite: "auto",
      });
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
